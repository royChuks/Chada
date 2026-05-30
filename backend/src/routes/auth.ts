import { Hono } from 'hono'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma'
import { authMiddleware, generateAccessToken, generateRefreshToken, JWT_REFRESH_SECRET } from '../middleware/auth'

const auth = new Hono()

// ─── Schemas ───

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
})

// ─── POST /api/auth/signup ───

auth.post('/signup', async (c) => {
  try {
    const body = await c.req.json()
    const parsed = signupSchema.safeParse(body)

    if (!parsed.success) {
      return c.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, 400)
    }

    const { name, email, password } = parsed.data

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return c.json({ error: 'A user with this email already exists' }, 409)
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        prefs: {
          create: {
            techEnabled: true,
            moneyEnabled: true,
          },
        },
      },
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

    const accessToken = generateAccessToken(user.id)
    const refreshToken = generateRefreshToken(user.id)

    return c.json({ user, accessToken, refreshToken }, 201)
  } catch (err) {
    console.error('Signup error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/auth/login ───

auth.post('/login', async (c) => {
  try {
    const body = await c.req.json()
    const parsed = loginSchema.safeParse(body)

    if (!parsed.success) {
      return c.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, 400)
    }

    const { email, password } = parsed.data

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        bio: true,
        avatarUrl: true,
        level: true,
        xp: true,
        tracks: true,
        createdAt: true,
      },
    })

    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    const accessToken = generateAccessToken(user.id)
    const refreshToken = generateRefreshToken(user.id)

    const { password: _, ...userWithoutPassword } = user

    return c.json({ user: userWithoutPassword, accessToken, refreshToken })
  } catch (err) {
    console.error('Login error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── GET /api/auth/me ───

auth.get('/me', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')

    const user = await prisma.user.findUnique({
      where: { id: userId },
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
        prefs: true,
        portfolios: {
          include: {
            collaborators: true,
          },
        },
      },
    })

    if (!user) {
      return c.json({ error: 'User not found' }, 404)
    }

    return c.json({ user })
  } catch (err) {
    console.error('Get me error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/auth/refresh ───

auth.post('/refresh', async (c) => {
  try {
    const body = await c.req.json()
    const parsed = refreshSchema.safeParse(body)

    if (!parsed.success) {
      return c.json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors }, 400)
    }

    const { refreshToken } = parsed.data

    try {
      const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET()) as { sub: string }

      // Verify user still exists
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true },
      })

      if (!user) {
        return c.json({ error: 'User not found' }, 404)
      }

      const newAccessToken = generateAccessToken(user.id)
      const newRefreshToken = generateRefreshToken(user.id)

      return c.json({ accessToken: newAccessToken, refreshToken: newRefreshToken })
    } catch {
      return c.json({ error: 'Invalid or expired refresh token' }, 401)
    }
  } catch (err) {
    console.error('Refresh error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { auth }
