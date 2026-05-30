import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authMiddleware, adminOnly } from '../middleware/auth'

const admin = new Hono()

// ─── Schemas ───

const updateNotifPrefsSchema = z.object({
  techEnabled: z.boolean().optional(),
  moneyEnabled: z.boolean().optional(),
})

// ─── GET /api/admin/stats ───

admin.get('/stats', authMiddleware, adminOnly, async (c) => {
  try {
    const [totalUsers, totalPosts, totalMessages, totalCourses, totalClasses] =
      await Promise.all([
        prisma.user.count(),
        prisma.post.count(),
        prisma.message.count(),
        prisma.course.count(),
        prisma.classSession.count(),
      ])

    return c.json({
      totalUsers,
      totalPosts,
      totalMessages,
      totalCourses,
      totalClasses,
    })
  } catch (err) {
    console.error('Admin stats error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// ─── POST /api/admin/seed ───

admin.post('/seed', authMiddleware, adminOnly, async (c) => {
  try {
    if (process.env.NODE_ENV !== 'development') {
      return c.json({ error: 'Seed is only available in development' }, 403)
    }

    const userCount = await prisma.user.count()
    if (userCount > 0) {
      return c.json({ error: 'Database is not empty', userCount }, 400)
    }

    const bcrypt = await import('bcryptjs')

    const hash = (pw: string) => bcrypt.hashSync(pw, 10)

    const u1 = await prisma.user.create({
      data: {
        name: 'Demo User',
        email: 'demo@chada.app',
        password: hash('password123'),
        level: 2,
        xp: 500,
        tracks: ['app-dev'],
        prefs: { create: { techEnabled: true, moneyEnabled: true } },
      },
    })

    const u2 = await prisma.user.create({
      data: {
        name: 'Instructor Jane',
        email: 'jane@chada.app',
        password: hash('password123'),
        level: 3,
        xp: 1500,
        tracks: ['web-dev'],
        prefs: { create: { techEnabled: true, moneyEnabled: false } },
      },
    })

    const course1 = await prisma.course.create({
      data: {
        title: 'Intro to Web Development',
        description: 'Learn the basics of HTML, CSS, and JavaScript.',
        trackId: 'web-dev',
        authorId: u2.id,
        modules: {
          create: [
            { title: 'HTML Basics', sortOrder: 1 },
            { title: 'CSS Fundamentals', sortOrder: 2 },
            { title: 'JavaScript Intro', sortOrder: 3 },
          ],
        },
      },
    })

    const course2 = await prisma.course.create({
      data: {
        title: 'React Native Crash Course',
        description: 'Build your first mobile app in a weekend.',
        trackId: 'app-dev',
        authorId: u1.id,
        modules: {
          create: [
            { title: 'Setup & Tooling', sortOrder: 1 },
            { title: 'Components', sortOrder: 2 },
            { title: 'Navigation', sortOrder: 3 },
          ],
        },
      },
    })

    const in1Week = new Date()
    in1Week.setDate(in1Week.getDate() + 7)
    const in2Weeks = new Date()
    in2Weeks.setDate(in2Weeks.getDate() + 14)

    const session1 = await prisma.classSession.create({
      data: {
        title: 'Weekly Web Dev Sync',
        description: 'Discuss progress and roadblocks.',
        trackId: 'web-dev',
        hostPlatform: 'zoom',
        hostLink: 'https://zoom.us/j/demo-web',
        scheduledAt: in1Week,
        duration: 60,
        instructorId: u2.id,
      },
    })

    const session2 = await prisma.classSession.create({
      data: {
        title: 'React Native Q&A',
        description: 'Live Q&A on building mobile apps.',
        trackId: 'app-dev',
        hostPlatform: 'whatsapp',
        hostLink: 'https://chat.whatsapp.com/react-native-demo',
        scheduledAt: in2Weeks,
        duration: 90,
        instructorId: u1.id,
      },
    })

    await prisma.post.create({
      data: {
        title: 'Welcome to Chada!',
        body: 'This is the official welcome post. Explore tracks, join courses, and connect with the community.',
        type: 'announcement',
        authorId: u1.id,
        pinned: true,
      },
    })

    await prisma.post.create({
      data: {
        title: 'My first weekend project',
        body: 'Built a simple task tracker with what I learned this week.',
        type: 'win',
        trackId: 'app-dev',
        authorId: u2.id,
      },
    })

    return c.json({
      seeded: true,
      users: 2,
      courses: 2,
      classes: 2,
      posts: 2,
    })
  } catch (err) {
    console.error('Admin seed error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export { admin }
