import { createMiddleware } from 'hono/factory'
import type { Context, Next } from 'hono'
import jwt from 'jsonwebtoken'

type Variables = {
  userId: string
}

export function JWT_SECRET(): string {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET environment variable is not set')
  return secret
}

export function JWT_REFRESH_SECRET(): string {
  const secret = process.env.JWT_REFRESH_SECRET
  if (!secret) throw new Error('JWT_REFRESH_SECRET environment variable is not set')
  return secret
}

/**
 * Required auth — rejects requests without a valid Bearer token.
 * Sets c.get('userId') for downstream handlers.
 */
export const authMiddleware = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Authentication required' }, 401)
  }

  const token = authHeader.slice(7)
  try {
    const payload = jwt.verify(token, JWT_SECRET()) as { sub: string; iat: number; exp: number }
    c.set('userId', payload.sub)
    await next()
  } catch {
    return c.json({ error: 'Invalid or expired token' }, 401)
  }
})

/**
 * Optional auth — attaches userId if a valid token is present,
 * but does not reject anonymous requests.
 */
export const optionalAuth = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7)
    try {
      const payload = jwt.verify(token, JWT_SECRET()) as { sub: string; iat: number; exp: number }
      c.set('userId', payload.sub)
    } catch {
      // Token invalid — continue as anonymous
    }
  }
  await next()
})

/**
 * Generate an access token (15 min).
 */
export function generateAccessToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_SECRET(), { expiresIn: '15m' })
}

/**
 * Generate a refresh token (7 days).
 */
export function generateRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_REFRESH_SECRET(), { expiresIn: '7d' })
}

/**
 * Admin-only guard — requires user level >= 4.
 * Must be chained after authMiddleware so c.get('userId') is populated.
 */
export const adminOnly = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const userId = c.get('userId')
  if (!userId) return c.json({ error: 'Unauthorized' }, 401)

  const { prisma } = await import('../lib/prisma')
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { level: true },
  })
  if (!user || user.level < 4) return c.json({ error: 'Forbidden — admin access required' }, 403)
  await next()
})
