import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'
import { awardXp } from '../services/xp'

const classes = new Hono()

// ─── Schemas ───

const createClassSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  trackId: z.string().min(1, 'trackId is required'),
  hostPlatform: z.enum(['whatsapp', 'telegram', 'zoom']),
  hostLink: z.string().url('Invalid URL'),
  scheduledAt: z.string().datetime('Invalid ISO datetime'),
  duration: z.coerce.number().int().positive().optional(),
})

// ─── GET /api/classes ───

classes.get('/', async (c) => {
  try {
    const trackId = c.req.query('trackId') ?? undefined
    const upcoming = c.req.query('upcoming')
    const showUpcomingOnly = upcoming === 'true'

    const now = new Date()
    const where: Record<string, unknown> = {}
    if (trackId) where.trackId = trackId
    if (showUpcomingOnly) where.scheduledAt = { gte: now }

    const sessions = await prisma.classSession.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostPlatform: true,
        hostLink: true,
        scheduledAt: true,
        duration: true,
        instructorId: true,
        createdAt: true,
        instructor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
        _count: { select: { enrollments: true } },
      },
    })

    return c.json({
      sessions: sessions.map((s) => ({
        ...s,
        enrollmentCount: s._count.enrollments,
      })),
    })
  } catch (err) {
    console.error('List classes error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/classes ───

classes.post('/', authMiddleware, async (c) => {
  try {
    const body = await c.req.json()
    const parsed = createClassSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const userId = c.get('userId')
    const scheduledAt = new Date(parsed.data.scheduledAt)
    const duration = parsed.data.duration ?? 60

    const session = await prisma.classSession.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        trackId: parsed.data.trackId,
        hostPlatform: parsed.data.hostPlatform,
        hostLink: parsed.data.hostLink,
        scheduledAt,
        duration,
        instructorId: userId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostPlatform: true,
        hostLink: true,
        scheduledAt: true,
        duration: true,
        instructorId: true,
        createdAt: true,
        instructor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
      },
    })

    awardXp(userId, 30, 'class_hosted', session.id).catch((err) =>
      console.error('XP award error (class_hosted):', err),
    )

    return c.json({ session }, 201)
  } catch (err) {
    console.error('Create class session error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── GET /api/classes/:id ───

classes.get('/:id', async (c) => {
  try {
    const { id } = c.req.param()

    const session = await prisma.classSession.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostPlatform: true,
        hostLink: true,
        scheduledAt: true,
        duration: true,
        instructorId: true,
        createdAt: true,
        instructor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
        enrollments: {
          select: {
            id: true,
            enrolledAt: true,
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
                level: true,
              },
            },
          },
          orderBy: { enrolledAt: 'asc' },
        },
      },
    })

    if (!session) {
      return c.json({ error: 'Session not found' }, 404)
    }

    return c.json({ session })
  } catch (err) {
    console.error('Get class session error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── PUT /api/classes/:id ───

classes.put('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.classSession.findUnique({
      where: { id },
      select: { id: true, instructorId: true },
    })
    if (!existing) {
      return c.json({ error: 'Session not found' }, 404)
    }
    if (existing.instructorId !== userId) {
      return c.json({ error: 'Forbidden - you are not the instructor' }, 403)
    }

    const body = await c.req.json()
    const parsed = createClassSchema.partial().safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const data: Record<string, unknown> = {}
    if (parsed.data.title !== undefined) data.title = parsed.data.title
    if (parsed.data.description !== undefined) data.description = parsed.data.description
    if (parsed.data.trackId !== undefined) data.trackId = parsed.data.trackId
    if (parsed.data.hostPlatform !== undefined) data.hostPlatform = parsed.data.hostPlatform
    if (parsed.data.hostLink !== undefined) data.hostLink = parsed.data.hostLink
    if (parsed.data.scheduledAt !== undefined) {
      data.scheduledAt = new Date(parsed.data.scheduledAt)
    }
    if (parsed.data.duration !== undefined) data.duration = parsed.data.duration

    const updated = await prisma.classSession.update({
      where: { id },
      data,
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostPlatform: true,
        hostLink: true,
        scheduledAt: true,
        duration: true,
        instructorId: true,
        createdAt: true,
        instructor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
      },
    })

    return c.json({ session: updated })
  } catch (err) {
    console.error('Update class session error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/classes/:id ───

classes.delete('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.classSession.findUnique({
      where: { id },
      select: { id: true, instructorId: true },
    })
    if (!existing) {
      return c.json({ error: 'Session not found' }, 404)
    }
    if (existing.instructorId !== userId) {
      return c.json({ error: 'Forbidden - you are not the instructor' }, 403)
    }

    await prisma.classSession.delete({ where: { id } })
    return c.json({ success: true })
  } catch (err) {
    console.error('Delete class session error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/classes/:id/enroll ───

classes.post('/:id/enroll', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const session = await prisma.classSession.findUnique({
      where: { id },
      select: { id: true },
    })
    if (!session) {
      return c.json({ error: 'Session not found' }, 404)
    }

    const existing = await prisma.classEnrollment.findUnique({
      where: {
        sessionId_userId: {
          sessionId: id,
          userId,
        },
      },
    })

    if (existing) {
      return c.json({ error: 'Already enrolled in this session' }, 409)
    }

    await prisma.classEnrollment.create({
      data: {
        sessionId: id,
        userId,
      },
    })

    const count = await prisma.classEnrollment.count({
      where: { sessionId: id },
    })

    awardXp(userId, 20, 'class_enrolled', id).catch((err) =>
      console.error('XP award error (class_enrolled):', err),
    )

    return c.json({ enrolled: true, enrollmentCount: count })
  } catch (err) {
    console.error('Enroll error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/classes/:id/enroll ───

classes.delete('/:id/enroll', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.classEnrollment.findUnique({
      where: {
        sessionId_userId: {
          sessionId: id,
          userId,
        },
      },
      select: { id: true },
    })

    if (!existing) {
      return c.json({ error: 'Not enrolled in this session' }, 404)
    }

    await prisma.classEnrollment.delete({
      where: { id: existing.id },
    })

    const count = await prisma.classEnrollment.count({
      where: { sessionId: id },
    })

    return c.json({ enrolled: false, enrollmentCount: count })
  } catch (err) {
    console.error('Unenroll error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { classes }
