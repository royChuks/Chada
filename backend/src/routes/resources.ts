import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'

const resources = new Hono()

const createResourceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  url: z.string().url('Invalid URL'),
  type: z.enum(['link', 'doc', 'prompt', 'tool']),
  trackId: z.string().optional(),
})

// ─── GET /api/resources ───

resources.get('/', async (c) => {
  try {
    const trackId = c.req.query('trackId')
    const where: Record<string, unknown> = {}
    if (trackId) where.trackId = trackId

    const items = await prisma.resource.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        url: true,
        type: true,
        trackId: true,
        authorId: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
      },
    })

    return c.json({ resources: items })
  } catch (err) {
    console.error('List resources error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/resources ───

resources.post('/', authMiddleware, async (c) => {
  try {
    const body = await c.req.json()
    const parsed = createResourceSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400
      )
    }

    const userId = c.get('userId')
    const resource = await prisma.resource.create({
      data: {
        ...parsed.data,
        authorId: userId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        url: true,
        type: true,
        trackId: true,
        authorId: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
      },
    })

    return c.json({ resource }, 201)
  } catch (err) {
    console.error('Create resource error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/resources/:id ───

resources.delete('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.resource.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    })
    if (!existing) {
      return c.json({ error: 'Resource not found' }, 404)
    }
    if (existing.authorId !== userId) {
      return c.json({ error: 'Forbidden - you are not the owner' }, 403)
    }

    await prisma.resource.delete({ where: { id } })
    return c.json({ success: true })
  } catch (err) {
    console.error('Delete resource error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { resources }
