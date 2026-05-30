import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'

const portfolios = new Hono()

const createPortfolioSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  skills: z.array(z.string()).optional(),
  projectUrl: z.string().url().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
})

const updatePortfolioSchema = createPortfolioSchema.partial()

const addCollaboratorSchema = z.object({
  userId: z.string().min(1, 'userId is required'),
})

// ─── GET /api/portfolios ───

portfolios.get('/', async (c) => {
  try {
    const userId = c.req.query('userId')

    const where = userId ? { userId } : undefined

    const items = await prisma.portfolio.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
        collaborators: {
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
        },
      },
    })

    return c.json({ portfolios: items })
  } catch (err) {
    console.error('List portfolios error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/portfolios ───

portfolios.post('/', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')
    const body = await c.req.json()
    const parsed = createPortfolioSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const portfolio = await prisma.portfolio.create({
      data: {
        ...parsed.data,
        userId,
      },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
        collaborators: {
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
        },
      },
    })

    return c.json({ portfolio }, 201)
  } catch (err) {
    console.error('Create portfolio error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── PUT /api/portfolios/:id ───

portfolios.put('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.portfolio.findUnique({
      where: { id },
      select: { id: true, userId: true },
    })
    if (!existing) return c.json({ error: 'Portfolio not found' }, 404)
    if (existing.userId !== userId) return c.json({ error: 'Forbidden - you are not the owner' }, 403)

    const body = await c.req.json()
    const parsed = updatePortfolioSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const updated = await prisma.portfolio.update({
      where: { id },
      data: parsed.data,
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
        collaborators: {
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
        },
      },
    })

    return c.json({ portfolio: updated })
  } catch (err) {
    console.error('Update portfolio error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/portfolios/:id ───

portfolios.delete('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.portfolio.findUnique({
      where: { id },
      select: { id: true, userId: true },
    })
    if (!existing) return c.json({ error: 'Portfolio not found' }, 404)
    if (existing.userId !== userId) return c.json({ error: 'Forbidden - you are not the owner' }, 403)

    await prisma.portfolio.delete({ where: { id } })
    return c.json({ success: true })
  } catch (err) {
    console.error('Delete portfolio error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/portfolios/:id/collaborators ───

portfolios.post('/:id/collaborators', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const portfolio = await prisma.portfolio.findUnique({
      where: { id },
      select: { id: true, userId: true },
    })
    if (!portfolio) return c.json({ error: 'Portfolio not found' }, 404)
    if (portfolio.userId !== userId) return c.json({ error: 'Forbidden - you are not the owner' }, 403)

    const body = await c.req.json()
    const parsed = addCollaboratorSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const collaboratorUserId = parsed.data.userId
    if (collaboratorUserId === userId) {
      return c.json({ error: 'Cannot add yourself as collaborator' }, 400)
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: collaboratorUserId },
      select: { id: true },
    })
    if (!targetUser) return c.json({ error: 'User not found' }, 404)

    await prisma.portfolioCollaborator.create({
      data: { portfolioId: id, userId: collaboratorUserId },
    })

    const updated = await prisma.portfolio.findUnique({
      where: { id },
      include: {
        collaborators: {
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
        },
      },
    })

    return c.json({ collaborators: updated?.collaborators ?? [] }, 201)
  } catch (err) {
    console.error('Add collaborator error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/portfolios/:id/collaborators/:userId ───

portfolios.delete('/:id/collaborators/:collaboratorId', authMiddleware, async (c) => {
  try {
    const { id, collaboratorId } = c.req.param()
    const userId = c.get('userId')

    const portfolio = await prisma.portfolio.findUnique({
      where: { id },
      select: { id: true, userId: true },
    })
    if (!portfolio) return c.json({ error: 'Portfolio not found' }, 404)
    if (portfolio.userId !== userId) return c.json({ error: 'Forbidden - you are not the owner' }, 403)

    await prisma.portfolioCollaborator.deleteMany({
      where: { portfolioId: id, userId: collaboratorId },
    })

    return c.json({ success: true })
  } catch (err) {
    console.error('Remove collaborator error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { portfolios }
