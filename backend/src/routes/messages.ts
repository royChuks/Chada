import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'

const messages = new Hono()

// ─── Zod Schemas ───

const sendMessageSchema = z.object({
  body: z.string().min(1, 'Message body is required').max(5000, 'Message is too long'),
})

const readSchema = z.object({
  // No fields — the userId is the path param.
})

// ─── Helpers ───

type PartnerInfo = {
  id: string
  name: string
  avatarUrl: string | null
}

type ConversationItem = {
  partner: PartnerInfo
  lastMessage: {
    id: string
    body: string
    senderId: string
    createdAt: string
  } | null
  unreadCount: number
}

async function getConversationsForUser(userId: string): Promise<ConversationItem[]> {
  // All conversations this user participates in — either as sender or receiver.
  // We'll use a UNION query via $queryRaw to collapse (sender, receiver) pairs.
  // Using Prisma $queryRaw to keep this one round-trip.
  const rows = await prisma.$queryRaw<
    {
      partnerId: string
      lastMessageId: string | null
      lastMsgBody: string | null
      lastMsgSenderId: string | null
      lastMsgCreatedAt: Date | null
      unreadCount: bigint
    }[]
  >`
    WITH pairs AS (
      SELECT
        CASE WHEN "senderId" = ${userId} THEN "receiverId" ELSE "senderId" END AS partner_id,
        "id"       AS message_id,
        "body"     AS body,
        "senderId" AS sender_id,
        "createdAt" AS created_at,
        ("read" = false AND "receiverId" = ${userId}) AS is_unread
      FROM "Message"
      WHERE "senderId" = ${userId} OR "receiverId" = ${userId}
    ),
    latest AS (
      SELECT
        partner_id,
        MAX(created_at) AS max_created
      FROM pairs
      GROUP BY partner_id
    ),
    collapsed AS (
      SELECT
        p.partner_id,
        MAX(p.message_id) AS message_id
      FROM pairs p
      JOIN latest l ON p.partner_id = l.partner_id AND p.created_at = l.max_created
      GROUP BY p.partner_id, p.partner_id
    ),
    unread AS (
      SELECT
        partner_id,
        COUNT(*) AS unread_count
      FROM pairs
      WHERE is_unread = true
      GROUP BY partner_id
    )
    SELECT
      c.partner_id                                                                     AS "partnerId",
      c.message_id                                                                     AS "lastMessageId",
      p.body                                                                           AS "lastMsgBody",
      p.sender_id                                                                      AS "lastMsgSenderId",
      p.created_at                                                                     AS "lastMsgCreatedAt",
      COALESCE(u.unread_count, 0)                                                      AS "unreadCount"
    FROM collapsed c
    LEFT JOIN pairs p ON p.message_id = c.message_id
    LEFT JOIN unread u ON u.partner_id = c.partner_id
    ORDER BY p.created_at DESC
  `

  const partnerIds = rows.map((r) => r.partnerId)

  const users = partnerIds.length
    ? await prisma.user.findMany({
        where: { id: { in: partnerIds } },
        select: { id: true, name: true, avatarUrl: true },
      })
    : []

  const userMap = new Map(users.map((u) => [u.id, u]))

  return rows.map((r) => {
    const partner = userMap.get(r.partnerId)
    if (!partner) {
      return {
        partner: {
          id: r.partnerId,
          name: 'Unknown',
          avatarUrl: null,
        },
        lastMessage: r.lastMessageId
          ? {
              id: r.lastMessageId,
              body: r.lastMsgBody ?? '',
              senderId: r.lastMsgSenderId ?? r.partnerId,
              createdAt: r.lastMsgCreatedAt?.toISOString() ?? new Date().toISOString(),
            }
          : null,
        unreadCount: Number(r.unreadCount),
      }
    }
    return {
      partner: {
        id: partner.id,
        name: partner.name,
        avatarUrl: partner.avatarUrl,
      },
      lastMessage: r.lastMessageId
        ? {
            id: r.lastMessageId,
            body: r.lastMsgBody ?? '',
            senderId: r.lastMsgSenderId ?? r.partnerId,
            createdAt: r.lastMsgCreatedAt?.toISOString() ?? new Date().toISOString(),
          }
        : null,
      unreadCount: Number(r.unreadCount),
    }
  })
}

// ─── Routes ───

// GET /api/conversations
messages.get('/', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')
    const conversations = await getConversationsForUser(userId)
    return c.json({ conversations })
  } catch (err) {
    console.error('List conversations error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// GET /api/conversations/:userId/messages
messages.get('/:userId/messages', authMiddleware, async (c) => {
  try {
    const currentUserId = c.get('userId')
    const { userId: partnerId } = c.req.param()

    const parsed = z
      .object({
        cursor: z.string().optional(),
        limit: z.coerce.number().int().positive().max(100).default(50),
      })
      .parse({
        cursor: c.req.query('cursor'),
        limit: c.req.query('limit'),
      })

    const cursor = parsed.cursor ? { id: parsed.cursor } : undefined

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: partnerId },
          { senderId: partnerId, receiverId: currentUserId },
        ],
      },
      take: parsed.limit + 1,
      cursor,
      skip: cursor ? 1 : 0,
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        body: true,
        senderId: true,
        receiverId: true,
        read: true,
        createdAt: true,
        sender: {
          select: { id: true, name: true, avatarUrl: true },
        },
        receiver: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    })

    const hasMore = messages.length > parsed.limit
    const data = hasMore ? messages.slice(0, -1) : messages
    const nextCursor = hasMore ? data[data.length - 1]?.id : undefined

    return c.json({ messages: data, nextCursor })
  } catch (err) {
    console.error('List messages error:', err)
    if (err instanceof z.ZodError) {
      return c.json(
        { error: 'Validation failed', details: err.flatten().fieldErrors },
        400,
      )
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// POST /api/conversations/:userId/messages
messages.post('/:userId/messages', authMiddleware, async (c) => {
  try {
    const currentUserId = c.get('userId')
    const { userId: receiverId } = c.req.param()

    const raw = await c.req.json()
    const parsed = sendMessageSchema.safeParse(raw)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    if (receiverId === currentUserId) {
      return c.json({ error: 'Cannot message yourself' }, 400)
    }

    const message = await prisma.message.create({
      data: {
        body: parsed.data.body,
        senderId: currentUserId,
        receiverId,
      },
      select: {
        id: true,
        body: true,
        senderId: true,
        receiverId: true,
        read: true,
        createdAt: true,
        sender: {
          select: { id: true, name: true, avatarUrl: true },
        },
        receiver: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    })

    return c.json({ message }, 201)
  } catch (err) {
    console.error('Send message error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// PUT /api/conversations/:userId/read
messages.put('/:userId/read', authMiddleware, async (c) => {
  try {
    const currentUserId = c.get('userId')
    const { userId: senderId } = c.req.param()

    readSchema.parse({}) // path-only validation; keeps contract consistent.

    const result = await prisma.message.updateMany({
      where: {
        senderId,
        receiverId: currentUserId,
        read: false,
      },
      data: { read: true },
    })

    return c.json({ count: result.count })
  } catch (err) {
    console.error('Mark read error:', err)
    if (err instanceof z.ZodError) {
      return c.json(
        { error: 'Validation failed', details: err.flatten().fieldErrors },
        400,
      )
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { messages }
