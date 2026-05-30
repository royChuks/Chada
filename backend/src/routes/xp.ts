import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'

const xp = new Hono()

const cursorSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
})

// ─── GET /api/users/me/xp ───

xp.get('/me', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')
    const parsed = cursorSchema.parse({
      cursor: c.req.query('cursor'),
      limit: c.req.query('limit'),
    })

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { xp: true, level: true },
    })
    if (!user) return c.json({ error: 'User not found' }, 404)

    const cursor = parsed.cursor ? { id: parsed.cursor } : undefined

    const events = await prisma.xpEvent.findMany({
      where: { userId },
      take: parsed.limit + 1,
      cursor,
      skip: cursor ? 1 : 0,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        amount: true,
        reason: true,
        referenceId: true,
        createdAt: true,
      },
    })

    const hasMore = events.length > parsed.limit
    const data = hasMore ? events.slice(0, -1) : events
    const nextCursor = hasMore ? data[data.length - 1]?.id : undefined

    return c.json({
      xp: user.xp,
      level: user.level,
      events: data,
      nextCursor,
    })
  } catch (err) {
    console.error('Get XP history error:', err)
    if (err instanceof z.ZodError) {
      return c.json(
        { error: 'Validation failed', details: err.flatten().fieldErrors },
        400,
      )
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── GET /api/users/:id/xp ───

xp.get('/:id', async (c) => {
  try {
    const { id } = c.req.param()

    const user = await prisma.user.findUnique({
      where: { id },
      select: { xp: true, level: true },
    })
    if (!user) return c.json({ error: 'User not found' }, 404)

    return c.json({ xp: user.xp, level: user.level })
  } catch (err) {
    console.error('Get user XP summary error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { xp }
