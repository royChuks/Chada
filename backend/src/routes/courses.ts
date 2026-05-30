import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'
import { awardXp } from '../services/xp'

const courses = new Hono()

// ─── Schemas ───

const createCourseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  trackId: z.string().optional(),
  hostLink: z.string().url().optional().nullable(),
})

const createModuleSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  moduleOrder: z.coerce.number().int().nonnegative().optional(),
})

const updateModuleSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  moduleOrder: z.coerce.number().int().nonnegative().optional(),
})

// ─── GET /api/courses ───

courses.get('/', async (c) => {
  try {
    const trackId = c.req.query('trackId') ?? undefined
    const authorId = c.req.query('authorId') ?? undefined

    const where: Record<string, unknown> = {}
    if (trackId) where.trackId = trackId
    if (authorId) where.authorId = authorId

    const items = await prisma.course.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostLink: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
        modules: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            sortOrder: true,
          },
        },
      },
    })

    return c.json({
      courses: items.map((c) => ({
        ...c,
        modules: c.modules.map((m) => ({
          ...m,
          moduleOrder: m.sortOrder,
        })),
      })),
    })
  } catch (err) {
    console.error('List courses error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/courses ───

courses.post('/', authMiddleware, async (c) => {
  try {
    const body = await c.req.json()
    const parsed = createCourseSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const userId = c.get('userId')

    const course = await prisma.course.create({
      data: {
        ...parsed.data,
        authorId: userId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostLink: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
        modules: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            sortOrder: true,
          },
        },
      },
    })

    awardXp(userId, 50, 'course_created', course.id).catch((err) =>
      console.error('XP award error (course_created):', err),
    )

    return c.json({ course }, 201)
  } catch (err) {
    console.error('Create course error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── GET /api/courses/:id ───

courses.get('/:id', async (c) => {
  try {
    const { id } = c.req.param()

    const course = await prisma.course.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostLink: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
        modules: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            sortOrder: true,
          },
        },
      },
    })

    if (!course) {
      return c.json({ error: 'Course not found' }, 404)
    }

    return c.json({
      course: {
        ...course,
        modules: course.modules.map((m) => ({
          ...m,
          moduleOrder: m.sortOrder,
        })),
      },
    })
  } catch (err) {
    console.error('Get course error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── PUT /api/courses/:id ───

courses.put('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.course.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    })
    if (!existing) {
      return c.json({ error: 'Course not found' }, 404)
    }
    if (existing.authorId !== userId) {
      return c.json({ error: 'Forbidden - you are not the owner' }, 403)
    }

    const body = await c.req.json()
    const parsed = createCourseSchema.partial().safeParse(body)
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
    if (parsed.data.hostLink !== undefined) data.hostLink = parsed.data.hostLink

    const updated = await prisma.course.update({
      where: { id },
      data,
      select: {
        id: true,
        title: true,
        description: true,
        trackId: true,
        hostLink: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            level: true,
          },
        },
        modules: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            sortOrder: true,
          },
        },
      },
    })

    return c.json({
      course: {
        ...updated,
        modules: updated.modules.map((m) => ({
          ...m,
          moduleOrder: m.sortOrder,
        })),
      },
    })
  } catch (err) {
    console.error('Update course error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/courses/:id ───

courses.delete('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.course.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    })
    if (!existing) {
      return c.json({ error: 'Course not found' }, 404)
    }
    if (existing.authorId !== userId) {
      return c.json({ error: 'Forbidden - you are not the owner' }, 403)
    }

    await prisma.course.delete({ where: { id } })
    return c.json({ success: true })
  } catch (err) {
    console.error('Delete course error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/courses/:id/modules ───

courses.post('/:id/modules', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const course = await prisma.course.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    })
    if (!course) {
      return c.json({ error: 'Course not found' }, 404)
    }
    if (course.authorId !== userId) {
      return c.json({ error: 'Forbidden - you are not the owner' }, 403)
    }

    const body = await c.req.json()
    const parsed = createModuleSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const module = await prisma.courseModule.create({
      data: {
        id: `mod-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        sortOrder: parsed.data.moduleOrder ?? 0,
        courseId: id,
      },
      select: {
        id: true,
        title: true,
        description: true,
        sortOrder: true,
      },
    })

    awardXp(userId, 10, 'module_created', module.id).catch((err) =>
      console.error('XP award error (module_created):', err),
    )

    return c.json({ module: { ...module, moduleOrder: module.sortOrder } }, 201)
  } catch (err) {
    console.error('Create module error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── PUT /api/modules/:id ───

courses.put('/modules/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.courseModule.findUnique({
      where: { id },
      select: { id: true, course: { select: { authorId: true } } },
    })
    if (!existing) {
      return c.json({ error: 'Module not found' }, 404)
    }
    if (existing.course.authorId !== userId) {
      return c.json({ error: 'Forbidden - you are the course owner' }, 403)
    }

    const body = await c.req.json()
    const parsed = updateModuleSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const data: Record<string, unknown> = {}
    if (parsed.data.title !== undefined) data.title = parsed.data.title
    if (parsed.data.description !== undefined) data.description = parsed.data.description
    if (parsed.data.moduleOrder !== undefined) data.sortOrder = parsed.data.moduleOrder

    const updated = await prisma.courseModule.update({
      where: { id },
      data,
      select: {
        id: true,
        title: true,
        description: true,
        sortOrder: true,
      },
    })

    return c.json({ module: { ...updated, moduleOrder: updated.sortOrder } })
  } catch (err) {
    console.error('Update module error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/modules/:id ───

courses.delete('/modules/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.courseModule.findUnique({
      where: { id },
      select: { id: true, course: { select: { authorId: true } } },
    })
    if (!existing) {
      return c.json({ error: 'Module not found' }, 404)
    }
    if (existing.course.authorId !== userId) {
      return c.json({ error: 'Forbidden - you are the course owner' }, 403)
    }

    await prisma.courseModule.delete({ where: { id } })
    return c.json({ success: true })
  } catch (err) {
    console.error('Delete module error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { courses }
