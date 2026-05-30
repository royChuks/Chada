import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

const tracks = new Hono()

// ─── Track Definitions ───

type Track = {
  id: string
  name: string
  description: string
  icon: string
  color: string
}

const TRACKS: Track[] = [
  {
    id: 'fullstack',
    name: 'Full-Stack Engineering',
    description:
      'Learn to build complete web applications from database to UI.',
    icon: '💻',
    color: '#3B82F6',
  },
  {
    id: 'mobile',
    name: 'Mobile Development',
    description: 'Build cross-platform or native mobile applications.',
    icon: '📱',
    color: '#8B5CF6',
  },
  {
    id: 'ai-ml',
    name: 'AI & Machine Learning',
    description: 'Explore machine learning, neural networks, and LLMs.',
    icon: '🤖',
    color: '#EC4899',
  },
  {
    id: 'design',
    name: 'Product Design',
    description: 'Master UI/UX design, prototyping, and product thinking.',
    icon: '🎨',
    color: '#F59E0B',
  },
  {
    id: 'data',
    name: 'Data Engineering',
    description: 'Build data pipelines, warehouses, and analytics systems.',
    icon: '📊',
    color: '#10B981',
  },
  {
    id: 'cloud',
    name: 'Cloud & DevOps',
    description: 'Deploy and manage infrastructure on cloud platforms.',
    icon: '☁️',
    color: '#6366F1',
  },
]

// ─── GET /api/tracks ───

tracks.get('/', async (c) => {
  try {
    const memberCounts = await prisma.user.groupBy({
      by: ['tracks'],
      _count: { id: true },
    })

    const trackMemberCount = new Map<string, number>()
    for (const row of memberCounts) {
      for (const trackId of row.tracks) {
        trackMemberCount.set(
          trackId,
          (trackMemberCount.get(trackId) || 0) + row._count.id
        )
      }
    }

    const [postCountRows, resourceCountRows] = await Promise.all([
      prisma.post.groupBy({
        by: ['trackId'],
        where: { trackId: { not: null } },
        _count: { id: true },
      }),
      prisma.resource.groupBy({
        by: ['trackId'],
        where: { trackId: { not: null } },
        _count: { id: true },
      }),
    ])

    const trackPostCount = new Map<string, number>()
    for (const row of postCountRows) {
      if (row.trackId) trackPostCount.set(row.trackId, row._count.id)
    }

    const trackResourceCount = new Map<string, number>()
    for (const row of resourceCountRows) {
      if (row.trackId) trackResourceCount.set(row.trackId, row._count.id)
    }

    const data = TRACKS.map((t) => ({
      ...t,
      memberCount: trackMemberCount.get(t.id) || 0,
      postCount: trackPostCount.get(t.id) || 0,
      resourceCount: trackResourceCount.get(t.id) || 0,
    }))

    return c.json({ tracks: data })
  } catch (err) {
    console.error('List tracks error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── GET /api/tracks/:trackId ───

tracks.get('/:trackId', async (c) => {
  try {
    const { trackId } = c.req.param()

    const definition = TRACKS.find((t) => t.id === trackId)
    if (!definition) {
      return c.json({ error: 'Track not found' }, 404)
    }

    const [postCount, resourceCount, members] = await Promise.all([
      prisma.post.count({
        where: { trackId },
      }),
      prisma.resource.count({
        where: { trackId },
      }),
      prisma.user.findMany({
        where: { tracks: { has: trackId } },
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          level: true,
          createdAt: true,
        },
        orderBy: { name: 'asc' },
      }),
    ])

    return c.json({
      track: {
        ...definition,
        postCount,
        resourceCount,
        members,
      },
    })
  } catch (err) {
    console.error('Get track error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { tracks }
