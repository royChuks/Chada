import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'

const users = new Hono()

// ─── Schemas ───

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().max(500).optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
  tracks: z.array(z.string()).optional(),
})

// ─── GET /api/users ───

users.get('/', async (c) => {
  try {
    const query = c.req.query('q')?.toLowerCase()
    const track = c.req.query('track')

    const where: Record<string, unknown> = {}

    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { bio: { contains: query, mode: 'insensitive' } },
      ]
    }

    if (track) {
      where.tracks = { has: track }
    }

    const allUsers = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        bio: true,
        avatarUrl: true,
        level: true,
        xp: true,
        tracks: true,
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    })

    return c.json({ users: allUsers })
  } catch (err) {
    console.error('List users error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── GET /api/users/:id ───

users.get('/:id', async (c) => {
  try {
    const { id } = c.req.param()

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        bio: true,
        avatarUrl: true,
        level: true,
        xp: true,
        tracks: true,
        createdAt: true,
        portfolios: {
          include: {
            collaborators: {
              include: {
                user: {
                  select: { id: true, name: true, avatarUrl: true },
                },
              },
            },
          },
        },
      },
    })

    if (!user) {
      return c.json({ error: 'User not found' }, 404)
    }

    return c.json({ user })
  } catch (err) {
    console.error('Get user error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── PUT /api/users/me ───

users.put('/me', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')
    const body = await c.req.json()
    const parsed = updateProfileSchema.safeParse(body)

    if (!parsed.success) {
      return c.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, 400)
    }

    const updateData: Record<string, unknown> = {}
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name
    if (parsed.data.bio !== undefined) updateData.bio = parsed.data.bio
    if (parsed.data.avatarUrl !== undefined) updateData.avatarUrl = parsed.data.avatarUrl
    if (parsed.data.tracks !== undefined) updateData.tracks = parsed.data.tracks

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        bio: true,
        avatarUrl: true,
        level: true,
        xp: true,
        tracks: true,
        createdAt: true,
      },
    })

    return c.json({ user: updated })
  } catch (err) {
    console.error('Update user error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { users }
