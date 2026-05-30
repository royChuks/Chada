import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'

const notifications = new Hono()

// ─── Schemas ───

const updatePrefsSchema = z.object({
  techEnabled: z.boolean().optional(),
  moneyEnabled: z.boolean().optional(),
})

// ─── GET /api/notifications/prefs ───

notifications.get('/prefs', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')

    const prefs = await prisma.notificationPref.findUnique({
      where: { userId },
      select: {
        techEnabled: true,
        moneyEnabled: true,
      },
    })

    if (!prefs) {
      const created = await prisma.notificationPref.create({
        data: {
          userId,
          techEnabled: true,
          moneyEnabled: true,
        },
        select: {
          techEnabled: true,
          moneyEnabled: true,
        },
      })
      return c.json({ preferences: created })
    }

    return c.json({ preferences: prefs })
  } catch (err) {
    console.error('Get notification prefs error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── PATCH /api/notifications/prefs ───

notifications.patch('/prefs', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')

    const body = await c.req.json()
    const parsed = updatePrefsSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    const prefs = await prisma.notificationPref.upsert({
      where: { userId },
      update: {
        ...(parsed.data.techEnabled !== undefined && { techEnabled: parsed.data.techEnabled }),
        ...(parsed.data.moneyEnabled !== undefined && { moneyEnabled: parsed.data.moneyEnabled }),
      },
      create: {
        userId,
        techEnabled: parsed.data.techEnabled ?? true,
        moneyEnabled: parsed.data.moneyEnabled ?? true,
      },
      select: {
        techEnabled: true,
        moneyEnabled: true,
      },
    })

    return c.json({ preferences: prefs })
  } catch (err) {
    console.error('Update notification prefs error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/notifications/push-token ───

notifications.post('/push-token', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')

    const body = await c.req.json()
    const parsed = z.object({ pushToken: z.string().min(1, 'pushToken is required') }).safeParse(body)
    if (!parsed.success) {
      return c.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        400,
      )
    }

    await prisma.user.update({
      where: { id: userId },
      data: { pushToken: parsed.data.pushToken },
    })

    return c.json({ success: true })
  } catch (err) {
    console.error('Register push token error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── DELETE /api/notifications/push-token ───

notifications.delete('/push-token', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId')

    await prisma.user.update({
      where: { id: userId },
      data: { pushToken: null },
    })

    return c.json({ success: true })
  } catch (err) {
    console.error('Unregister push token error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { notifications }
