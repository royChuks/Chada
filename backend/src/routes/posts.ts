import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'
import { awardXp } from '../services/xp'

const posts = new Hono()

const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  body: z.string().min(1, 'Body is required'),
  type: z.enum(['post', 'announcement', 'win']).default('post'),
  trackId: z.string().optional(),
})

const listQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
  trackId: z.string().optional(),
  type: z.enum(['post', 'announcement', 'win']).optional(),
})

// ─── GET /api/posts ───

posts.get('/', async (c) => {
  try {
    const q = listQuerySchema.parse({
      cursor: c.req.query('cursor'),
      limit: c.req.query('limit'),
      trackId: c.req.query('trackId'),
      type: c.req.query('type'),
    })

    const where: Record<string, unknown> = {}
    if (q.trackId) where.trackId = q.trackId
    if (q.type) where.type = q.type

    const cursor = q.cursor ? { id: q.cursor } : undefined

    const items = await prisma.post.findMany({
      where,
      take: q.limit + 1,
      cursor,
      skip: cursor ? 1 : 0,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        body: true,
        type: true,
        trackId: true,
        pinned: true,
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
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    })

    const hasMore = items.length > q.limit
    const data = hasMore ? items.slice(0, -1) : items
    const nextCursor = hasMore ? data[data.length - 1]?.id : undefined

    return c.json({ posts: data, nextCursor })
  } catch (err) {
    console.error('List posts error:', err)
    if (err instanceof z.ZodError) {
      return c.json(
        { error: 'Validation failed', details: err.flatten().fieldErrors },
        400
      )
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/posts ───

posts.post('/', authMiddleware, async (c) => {
  try {
    const body = await c.req.json()
    const parsed = createPostSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400
      )
    }

    const userId = c.get('userId')
  const post = await prisma.post.create({
    data: {
      ...parsed.data,
      authorId: userId,
    },
    select: {
      id: true,
      title: true,
      body: true,
      type: true,
      trackId: true,
      pinned: true,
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
    },
  })

  awardXp(userId, 25, 'post_created', post.id).catch((err) =>
    console.error('XP award error (post_created):', err),
  )

  return c.json({ post }, 201)
  } catch (err) {
  console.error('Create post error:', err)
  return c.json({ error: 'Internal server error' }, 500)
}

})

// ─── GET /api/posts/:id ───

posts.get('/:id', async (c) => {
  try {
    const { id } = c.req.param()

    const post = await prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        body: true,
        type: true,
        trackId: true,
        pinned: true,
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
        comments: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            body: true,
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
        },
      },
    })

    if (!post) {
      return c.json({ error: 'Post not found' }, 404)
    }

    return c.json({ post })
  } catch (err) {
    console.error('Get post error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── PUT /api/posts/:id ───

posts.put('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.post.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    })
    if (!existing) {
      return c.json({ error: 'Post not found' }, 404)
    }
    if (existing.authorId !== userId) {
      return c.json({ error: 'Forbidden - you are not the owner' }, 403)
    }

    const body = await c.req.json()
    const parsed = createPostSchema.partial().safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400
      )
    }

    const updated = await prisma.post.update({
      where: { id },
      data: parsed.data,
      select: {
        id: true,
        title: true,
        body: true,
        type: true,
        trackId: true,
        pinned: true,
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
      },
    })

    return c.json({ post: updated })
  } catch (err) {
    console.error('Update post error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/posts/:id ───

posts.delete('/:id', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.post.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    })
    if (!existing) {
      return c.json({ error: 'Post not found' }, 404)
    }

    const isOwner = existing.authorId === userId
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { level: true },
    })
    const isAdmin = user && user.level > 1

    if (!isOwner && !isAdmin) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    await prisma.post.delete({ where: { id } })
    return c.json({ success: true })
  } catch (err) {
    console.error('Delete post error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/posts/:id/like ───

posts.post('/:id/like', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const existing = await prisma.postLike.findUnique({
      where: {
        postId_userId: {
          postId: id,
          userId,
        },
      },
    })

  if (existing) {
    await prisma.postLike.delete({
      where: {
        postId_userId: {
          postId: id,
          userId,
        },
      },
    })
  } else {
    await prisma.postLike.create({
      data: {
        postId: id,
        userId,
      },
    })
    const post = await prisma.post.findUnique({
      where: { id },
      select: { authorId: true },
    })
    if (post && post.authorId !== userId) {
      awardXp(post.authorId, 5, 'like_received', id).catch((err) =>
        console.error('XP award error (like_received):', err),
      )
    }
  }

  const likeCount = await prisma.postLike.count({
    where: { postId: id },
  })
  const liked = existing === null

  return c.json({ liked, likeCount })
} catch (err) {
    console.error('Toggle like error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/posts/:id/pin ───

posts.post('/:id/pin', authMiddleware, async (c) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')

    const post = await prisma.post.findUnique({
      where: { id },
      select: { id: true },
    })
    if (!post) {
      return c.json({ error: 'Post not found' }, 404)
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { level: true },
    })
    const isAdmin = user && user.level > 1
    if (!isAdmin) {
      return c.json({ error: 'Forbidden - admin only' }, 403)
    }

    const current = await prisma.post.findUnique({
      where: { id },
      select: { pinned: true },
    })
    if (!current) {
      return c.json({ error: 'Post not found' }, 404)
    }

    const updated = await prisma.post.update({
      where: { id },
      data: { pinned: !current.pinned },
      select: {
        id: true,
        pinned: true,
      },
    })

    return c.json({ pinned: updated.pinned })
  } catch (err) {
    console.error('Toggle pin error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { posts }
