import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

const leaderboard = new Hono()

const leaderboardQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).default(20),
})

// ─── GET /api/leaderboard ───

leaderboard.get('/', async (c) => {
  try {
    const parsed = leaderboardQuerySchema.parse({
      limit: c.req.query('limit'),
    })

    const users = await prisma.user.findMany({
      take: parsed.limit,
      orderBy: [
        { xp: 'desc' },
        { createdAt: 'asc' },
      ],
      select: {
        id: true,
        name: true,
        avatarUrl: true,
        xp: true,
        level: true,
      },
    })

    return c.json({ users })
  } catch (err) {
    console.error('Leaderboard error:', err)
    if (err instanceof z.ZodError) {
      return c.json(
        { error: 'Validation failed', details: err.flatten().fieldErrors },
        400,
      )
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { leaderboard }
