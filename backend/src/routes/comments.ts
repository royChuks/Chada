import { Hono } from 'hono'
import type { Context } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'
import { awardXp } from '../services/xp'

const createCommentSchema = z.object({
  body: z.string().min(1, 'Comment body is required'),
})

const listPostCommentsHandler = async (c: Context) => {
  try {
    const { postId } = c.req.param()
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    })
    if (!post) return c.json({ error: 'Post not found' }, 404)

    const items = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        body: true,
        createdAt: true,
        authorId: true,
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
    return c.json({ comments: items })
  } catch (err) {
    console.error('List comments error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
}

const createCommentHandler = async (c: Context) => {
  try {
    const { postId } = c.req.param()
    const userId = c.get('userId')
    const body = await c.req.json()
    const parsed = createCommentSchema.safeParse(body)
    if (!parsed.success)
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    })
    if (!post) return c.json({ error: 'Post not found' }, 404)

  const comment = await prisma.comment.create({
    data: {
      body: parsed.data.body,
      postId,
      authorId: userId,
    },
    select: {
      id: true,
      body: true,
      createdAt: true,
      authorId: true,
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

  awardXp(userId, 10, 'comment_created', comment.id).catch((err) =>
    console.error('XP award error (comment_created):', err),
  )

  return c.json({ comment }, 201)
  } catch (err) {
  console.error('Create comment error:', err)
  return c.json({ error: 'Internal server error' }, 500)
}
}

const deleteCommentHandler = async (c: Context) => {
  try {
    const { id } = c.req.param()
    const userId = c.get('userId')
    const comment = await prisma.comment.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    })
    if (!comment) return c.json({ error: 'Comment not found' }, 404)
    if (comment.authorId !== userId)
      return c.json({ error: 'Forbidden - you are not the owner' }, 403)
    await prisma.comment.delete({ where: { id } })
    return c.json({ success: true })
  } catch (err) {
    console.error('Delete comment error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
}

const comments = new Hono()
comments.get('/:postId/comments', listPostCommentsHandler)
comments.post('/:postId/comments', authMiddleware, createCommentHandler)
comments.delete('/:id', authMiddleware, deleteCommentHandler)

export { comments }
