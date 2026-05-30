/**
 * Chada — Database Seed Script
 * Populates the database with initial data matching the mobile mock data.
 *
 * Run with: npm run db:seed
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// ─── Helpers ───
const hash = (pw: string) => bcrypt.hashSync(pw, 10)

const levelToInt = (level: string): number => {
  const map: Record<string, number> = {
    newcomer: 1,
    learner: 2,
    practitioner: 3,
    expert: 4,
    leader: 5,
  }
  return map[level] ?? 1
}

const postTypeMap: Record<string, string> = {
  announcement: 'announcement',
  milestone: 'win',
  update: 'post',
  resource: 'post',
}

async function main() {
  console.log('🌱 Seeding Chada database...')

  // Clean existing data
  await prisma.xpEvent.deleteMany()
  await prisma.notificationPref.deleteMany()
  await prisma.portfolioCollaborator.deleteMany()
  await prisma.portfolio.deleteMany()
  await prisma.courseModule.deleteMany()
  await prisma.course.deleteMany()
  await prisma.resource.deleteMany()
  await prisma.message.deleteMany()
  await prisma.comment.deleteMany()
  await prisma.postLike.deleteMany()
  await prisma.post.deleteMany()
  await prisma.user.deleteMany()

  // ─── Users (6) ───
  const password = hash('password123')

  const user1 = await prisma.user.create({
    data: {
      id: 'user-1',
      name: 'You',
      email: 'you@chada.app',
      password,
      bio: 'Learning React Native and AI tools. Building Chada from the ground up.',
      level: levelToInt('practitioner'),
      xp: 1250,
      tracks: ['app-dev', 'ai-tools'],
    },
  })

  const user2 = await prisma.user.create({
    data: {
      id: 'user-2',
      name: 'Sarah Kimani',
      email: 'sarah@chada.app',
      password,
      bio: 'Helping brands grow with digital products and affiliate marketing strategies.',
      level: levelToInt('expert'),
      xp: 3200,
      tracks: ['digital-products', 'affiliate-marketing', 'youtube-content'],
    },
  })

  const user3 = await prisma.user.create({
    data: {
      id: 'user-3',
      name: 'James Mwangi',
      email: 'james@chada.app',
      password,
      bio: 'Full-stack developer. React Native enthusiast. Building tools that matter.',
      level: levelToInt('practitioner'),
      xp: 1800,
      tracks: ['web-dev', 'app-dev'],
    },
  })

  const user4 = await prisma.user.create({
    data: {
      id: 'user-4',
      name: 'Amina Benali',
      email: 'amina@chada.app',
      password,
      bio: 'Freelance designer and video editor. Turning creativity into income.',
      level: levelToInt('learner'),
      xp: 680,
      tracks: ['graphics', 'video-editing', 'freelancing'],
    },
  })

  const user5 = await prisma.user.create({
    data: {
      id: 'user-5',
      name: 'David Ochieng',
      email: 'david@chada.app',
      password,
      bio: 'Learning backend development and cybersecurity fundamentals.',
      level: levelToInt('newcomer'),
      xp: 320,
      tracks: ['web-dev', 'database-backend', 'cybersecurity'],
    },
  })

  const user6 = await prisma.user.create({
    data: {
      id: 'user-6',
      name: 'Fatima Hassan',
      email: 'fatima@chada.app',
      password,
      bio: 'E-commerce entrepreneur running a print-on-demand store.',
      level: levelToInt('practitioner'),
      xp: 1400,
      tracks: ['ecommerce', 'print-on-demand', 'faceless-marketing', 'multiple-income'],
    },
  })

  const users = [user1, user2, user3, user4, user5, user6]
  console.log(`  ✓ ${users.length} users created`)

  // ─── Posts (6) ───
  const post1 = await prisma.post.create({
    data: {
      id: 'post-1',
      authorId: user2.id,
      type: 'announcement',
      trackId: null,
      title: 'Weekly Sync — Every Saturday at 10 AM',
      body: 'Join the Saturday call to share progress, discuss challenges, and plan next steps. All tracks welcome. Link will be shared in the group chat.',
      pinned: true,
    },
  })

  const post2 = await prisma.post.create({
    data: {
      id: 'post-2',
      authorId: user3.id,
      type: 'win',
      trackId: 'app-dev',
      title: 'Shipped my first React Native app!',
      body: 'After 3 weeks of intensive learning, I finally deployed TaskFlow to both app stores. The debugging was brutal but the community support kept me going. Special thanks to @You for the pair programming sessions!',
      pinned: false,
    },
  })

  const post3 = await prisma.post.create({
    data: {
      id: 'post-3',
      authorId: user4.id,
      type: 'post',
      trackId: 'freelancing',
      title: 'Best Freelance Platforms for 2026',
      body: 'Compiled a list of the top platforms for finding freelance clients. Covers everything from profile optimization to winning proposals. Each platform rated on quality, pay, and competition.',
      pinned: false,
    },
  })

  const post4 = await prisma.post.create({
    data: {
      id: 'post-4',
      authorId: user1.id,
      type: 'post',
      trackId: 'app-dev',
      title: 'Chada App progress update',
      body: 'Working on the feed system and real-time notifications. The Zustand store is shaping up nicely. Should have a demo ready by next week.',
      pinned: false,
    },
  })

  const post5 = await prisma.post.create({
    data: {
      id: 'post-5',
      authorId: user2.id,
      type: 'post',
      trackId: 'digital-products',
      title: 'New digital product launch insights',
      body: 'Digital product sales are up 40% this quarter. Gumroad and SendOwl are the best platforms right now. Let me break down what I found.',
      pinned: false,
    },
  })

  const post6 = await prisma.post.create({
    data: {
      id: 'post-6',
      authorId: user6.id,
      type: 'post',
      trackId: 'ecommerce',
      title: 'Dropshipping hacks that actually work',
      body: 'Tested 15 different strategies over the past month. Here are the 5 that gave the best results for organic reach and conversions.',
      pinned: false,
    },
  })

  console.log('  ✓ 6 posts created')

  // ─── Post Likes ───
  const likeData = [
    { postId: post1.id, userId: user1.id },
    { postId: post1.id, userId: user3.id },
    { postId: post1.id, userId: user4.id },
    { postId: post1.id, userId: user5.id },
    { postId: post1.id, userId: user6.id },
    { postId: post2.id, userId: user1.id },
    { postId: post2.id, userId: user2.id },
    { postId: post2.id, userId: user4.id },
    { postId: post2.id, userId: user6.id },
    { postId: post3.id, userId: user1.id },
    { postId: post3.id, userId: user2.id },
    { postId: post4.id, userId: user2.id },
    { postId: post4.id, userId: user3.id },
    { postId: post5.id, userId: user4.id },
    { postId: post5.id, userId: user6.id },
    { postId: post6.id, userId: user2.id },
    { postId: post6.id, userId: user4.id },
  ]

  for (const like of likeData) {
    await prisma.postLike.create({ data: like })
  }
  console.log(`  ✓ ${likeData.length} post likes created`)

  // ─── Comments ───
  await prisma.comment.create({
    data: {
      id: 'comment-1',
      body: 'This is such a helpful resource! Thanks for putting this together.',
      postId: post3.id,
      authorId: user1.id,
    },
  })

  await prisma.comment.create({
    data: {
      id: 'comment-2',
      body: 'Amazing work James! The community is proud of you 🎉',
      postId: post2.id,
      authorId: user1.id,
    },
  })

  await prisma.comment.create({
    data: {
      id: 'comment-3',
      body: 'Great insights as always Sarah!',
      postId: post5.id,
      authorId: user3.id,
    },
  })

  await prisma.comment.create({
    data: {
      id: 'comment-4',
      body: 'Looking forward to the demo! Let me know if you need any help testing.',
      postId: post4.id,
      authorId: user2.id,
    },
  })

  console.log('  ✓ 4 comments created')

  // ─── Messages ───
  await prisma.message.createMany({
    data: [
      // Conversation with user-2 (Sarah)
      { id: 'msg-1a', senderId: user2.id, receiverId: user1.id, body: 'Hey! How is the Chada app coming along?', read: true, createdAt: new Date('2026-05-27T09:00:00Z') },
      { id: 'msg-1b', senderId: user1.id, receiverId: user2.id, body: 'Going great! Just finished the feed system.', read: true, createdAt: new Date('2026-05-27T09:15:00Z') },
      { id: 'msg-1c', senderId: user2.id, receiverId: user1.id, body: 'Awesome! See you at the Saturday sync!', read: false, createdAt: new Date('2026-05-27T09:30:00Z') },
      // Conversation with user-3 (James)
      { id: 'msg-2a', senderId: user3.id, receiverId: user1.id, body: 'Can we do a pair programming session tomorrow?', read: true, createdAt: new Date('2026-05-26T16:00:00Z') },
      { id: 'msg-2b', senderId: user1.id, receiverId: user3.id, body: 'Sure! Let me know what time works for you.', read: true, createdAt: new Date('2026-05-26T16:10:00Z') },
      { id: 'msg-2c', senderId: user3.id, receiverId: user1.id, body: 'How about 3 PM?', read: true, createdAt: new Date('2026-05-26T16:15:00Z') },
      { id: 'msg-2d', senderId: user1.id, receiverId: user3.id, body: 'Perfect. I will set up the call.', read: true, createdAt: new Date('2026-05-26T16:20:00Z') },
      { id: 'msg-2e', senderId: user3.id, receiverId: user1.id, body: 'Thanks for the pair programming session yesterday', read: true, createdAt: new Date('2026-05-26T18:00:00Z') },
      // Conversation with user-4 (Amina)
      { id: 'msg-3a', senderId: user4.id, receiverId: user1.id, body: 'Have you seen the new freelance platform list?', read: true, createdAt: new Date('2026-05-26T11:00:00Z') },
      { id: 'msg-3b', senderId: user1.id, receiverId: user4.id, body: 'Yes! Great article on freelance platforms!', read: true, createdAt: new Date('2026-05-26T12:30:00Z') },
      // Conversation with user-6 (Fatima)
      { id: 'msg-4a', senderId: user6.id, receiverId: user1.id, body: 'Hi! I just shared a new ecommerce strategy doc.', read: true, createdAt: new Date('2026-05-25T14:00:00Z') },
      { id: 'msg-4b', senderId: user6.id, receiverId: user1.id, body: 'Can you review my ecommerce strategy doc?', read: false, createdAt: new Date('2026-05-25T15:00:00Z') },
    ],
  })

  console.log('  ✓ 12 messages created')

  // ─── Resources (8) ───
  await prisma.resource.createMany({
    data: [
      { id: 'res-1', title: 'React Native Official Docs', type: 'link', url: 'https://reactnative.dev', description: 'The official React Native documentation and guides', trackId: 'app-dev', authorId: user1.id, createdAt: new Date('2026-03-01T10:00:00Z') },
      { id: 'res-2', title: 'Expo SDK 54 Walkthrough', type: 'link', url: 'https://docs.expo.dev', description: 'Complete guide to the latest Expo SDK features', trackId: 'app-dev', authorId: user3.id, createdAt: new Date('2026-04-15T10:00:00Z') },
      { id: 'res-3', title: 'Web Development Roadmap 2026', type: 'link', url: 'https://roadmap.sh/frontend', description: 'Complete learning path for modern web development', trackId: 'web-dev', authorId: user1.id, createdAt: new Date('2026-04-20T10:00:00Z') },
      { id: 'res-4', title: 'Digital Product Launch Checklist', type: 'link', url: 'https://templates.chada.app/launch-checklist', description: 'Step-by-step checklist for launching digital products', trackId: 'digital-products', authorId: user2.id, createdAt: new Date('2026-03-10T10:00:00Z') },
      { id: 'res-5', title: 'AI Prompt Engineering for Business', type: 'prompt', url: 'https://prompts.chada.app/business', description: 'Collection of prompts for business content generation', trackId: 'ai-tools', authorId: user6.id, createdAt: new Date('2026-04-05T10:00:00Z') },
      { id: 'res-6', title: 'Freelance Proposal Templates', type: 'doc', url: 'https://docs.chada.app/proposals', description: 'Proven proposal templates that win clients', trackId: 'freelancing', authorId: user4.id, createdAt: new Date('2026-03-25T10:00:00Z') },
      { id: 'res-7', title: 'Affiliate Marketing Tools Comparison', type: 'link', url: 'https://affiliate.tools', description: 'Side-by-side comparison of the best affiliate marketing platforms', trackId: 'affiliate-marketing', authorId: user2.id, createdAt: new Date('2026-05-26T10:00:00Z') },
      { id: 'res-8', title: 'UI/UX Design Best Practices', type: 'link', url: 'https://uxplanet.org', description: 'Comprehensive guide to modern UI/UX design principles', trackId: 'ui-ux', authorId: user3.id, createdAt: new Date('2026-02-15T10:00:00Z') },
    ],
  })

  console.log('  ✓ 8 resources created')

  // ─── Courses (4) ───
  const course1 = await prisma.course.create({
    data: {
      id: 'course-1',
      title: 'React Native Fundamentals',
      description: 'Build cross-platform mobile apps from scratch. Covers components, navigation, state, and API integration.',
      trackId: 'app-dev',
      hostLink: 'https://chat.whatsapp.com/react-native-group',
      authorId: user1.id,
      modules: {
        create: [
          { id: 'mod-1', title: 'Getting Started', description: 'Environment setup and first app', sortOrder: 1 },
          { id: 'mod-2', title: 'Components & Props', description: 'Building UI with reusable components', sortOrder: 2 },
          { id: 'mod-3', title: 'Navigation', description: 'React Navigation deep dive', sortOrder: 3 },
          { id: 'mod-4', title: 'State Management', description: 'Context, Zustand, and Redux', sortOrder: 4 },
        ],
      },
    },
  })

  const course2 = await prisma.course.create({
    data: {
      id: 'course-2',
      title: 'Digital Product Empire',
      description: 'Master creating and selling digital products. Learn product design, pricing, and marketing.',
      trackId: 'digital-products',
      hostLink: 'https://t.me/+digitalproductsgroup',
      authorId: user2.id,
      modules: {
        create: [
          { id: 'mod-5', title: 'Product Ideation', description: 'Finding profitable digital product ideas', sortOrder: 1 },
          { id: 'mod-6', title: 'Creation & Design', description: 'Tools and workflows', sortOrder: 2 },
          { id: 'mod-7', title: 'Marketing & Sales', description: 'Launch and grow your sales', sortOrder: 3 },
        ],
      },
    },
  })

  const course3 = await prisma.course.create({
    data: {
      id: 'course-3',
      title: 'Freelancing Masterclass',
      description: 'From zero to full-time freelancer. Learn client hunting, pitching, and scaling.',
      trackId: 'freelancing',
      hostLink: 'https://chat.whatsapp.com/freelance-group',
      authorId: user4.id,
      modules: {
        create: [
          { id: 'mod-8', title: 'Finding Clients', description: 'Platforms, outreach, and networking', sortOrder: 1 },
          { id: 'mod-9', title: 'Winning Proposals', description: 'Crafting proposals that convert', sortOrder: 2 },
          { id: 'mod-10', title: 'Scaling Up', description: 'Systems for growth', sortOrder: 3 },
        ],
      },
    },
  })

  const course4 = await prisma.course.create({
    data: {
      id: 'course-4',
      title: 'AI Tools for Business',
      description: 'Leverage AI tools to automate workflows and boost productivity.',
      trackId: 'ai-tools',
      hostLink: 'https://chat.whatsapp.com/ai-tools-group',
      authorId: user1.id,
      modules: {
        create: [
          { id: 'mod-11', title: 'ChatGPT Deep Dive', description: 'Advanced prompting and use cases', sortOrder: 1 },
          { id: 'mod-12', title: 'Automation Workflows', description: 'Connecting AI tools for maximum impact', sortOrder: 2 },
        ],
      },
    },
  })

  console.log('  ✓ 4 courses with 12 modules created')

  // ─── Portfolios ───
  const portfolio1 = await prisma.portfolio.create({
    data: {
      id: 'proj-1',
      title: 'Chada App',
      description: 'Cross-platform mobile app for our AI learning group',
      skills: ['React Native', 'Expo', 'TypeScript'],
      userId: user1.id,
      collaborators: {
        create: [
          { userId: user2.id },
          { userId: user3.id },
        ],
      },
    },
  })

  const portfolio2 = await prisma.portfolio.create({
    data: {
      id: 'proj-2',
      title: 'AI Content Tool',
      description: 'GPT-powered content generation pipeline',
      skills: ['AI', 'Python', 'API'],
      userId: user1.id,
      collaborators: {
        create: [
          { userId: user4.id },
        ],
      },
    },
  })

  const portfolio3 = await prisma.portfolio.create({
    data: {
      id: 'proj-3',
      title: 'Brand Growth Playbook',
      description: 'Complete digital product strategy framework',
      skills: ['Marketing', 'Strategy', 'AI'],
      userId: user2.id,
      collaborators: {
        create: [
          { userId: user1.id },
        ],
      },
    },
  })

  const portfolio4 = await prisma.portfolio.create({
    data: {
      id: 'proj-4',
      title: 'TaskFlow',
      description: 'Productivity app with AI-powered task prioritization',
      skills: ['React Native', 'AI', 'Productivity'],
      userId: user3.id,
      collaborators: {
        create: [
          { userId: user1.id },
        ],
      },
    },
  })

  const portfolio5 = await prisma.portfolio.create({
    data: {
      id: 'proj-5',
      title: 'Viral Content Framework',
      description: 'Data-driven approach to creating shareable content',
      skills: ['Social Media', 'Content', 'Analytics'],
      userId: user6.id,
      collaborators: {
        create: [
          { userId: user2.id },
        ],
      },
    },
  })

  console.log('  ✓ 5 portfolios with collaborators created')

  // ─── Notification Preferences ───
  await prisma.notificationPref.createMany({
    data: [
      { userId: user1.id, techEnabled: true, moneyEnabled: true },
      { userId: user2.id, techEnabled: true, moneyEnabled: true },
      { userId: user3.id, techEnabled: true, moneyEnabled: false },
      { userId: user4.id, techEnabled: true, moneyEnabled: true },
      { userId: user5.id, techEnabled: true, moneyEnabled: false },
      { userId: user6.id, techEnabled: false, moneyEnabled: true },
    ],
  })

  console.log('  ✓ 6 notification preferences created')

  // ─── XP Events ───
  await prisma.xpEvent.createMany({
    data: [
      { userId: user1.id, amount: 500, reason: 'login_streak', createdAt: new Date('2026-05-20T08:00:00Z') },
      { userId: user1.id, amount: 250, reason: 'post_created', createdAt: new Date('2026-05-25T16:45:00Z') },
      { userId: user1.id, amount: 100, reason: 'comment_made', createdAt: new Date('2026-05-26T12:30:00Z') },
      { userId: user2.id, amount: 1000, reason: 'login_streak', createdAt: new Date('2026-05-20T08:00:00Z') },
      { userId: user3.id, amount: 500, reason: 'post_created', createdAt: new Date('2026-05-26T14:30:00Z') },
      { userId: user4.id, amount: 150, reason: 'post_created', createdAt: new Date('2026-05-26T10:15:00Z') },
      { userId: user6.id, amount: 200, reason: 'post_created', createdAt: new Date('2026-05-23T11:00:00Z') },
    ],
  })

  console.log('  ✓ 7 XP events created')
  console.log('')
  console.log('✅ Seeding complete!')
  console.log('   All users have password: "password123"')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
