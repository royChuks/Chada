# Chada

AI Learning Group — Internal Community Hub

A minimal, focused mobile app for team members in an AI learning community to stay connected, share resources, track progress, and manage courses — without the noise of full-featured platforms.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Mobile** | React Native + Expo SDK 54, TypeScript, Zustand |
| **Backend** | Node.js + Hono + Prisma + PostgreSQL + Redis |
| **Auth** | Custom JWT (access + refresh tokens) |
| **Real-time** | WebSocket |
| **Storage** | Cloudinary (images) |
| **Push** | Expo Push API |

## Project Structure

```
Chada/
├── mobile/              # React Native app (Expo SDK 54)
│   ├── src/
│   │   ├── screens/     # 16 screens (Home, Feed, Tracks, Messages, Profile, etc.)
│   │   ├── services/    # 13 API service files (typed, not yet wired)
│   │   ├── store/       # Zustand state management
│   │   ├── types/       # TypeScript types
│   │   └── components/  # Reusable UI components
│   └── App.tsx
├── backend/             # Hono API server
│   ├── src/
│   │   ├── routes/      # 14 route files (auth, posts, messages, courses, etc.)
│   │   ├── middleware/  # JWT auth + admin authorization
│   │   ├── services/    # XP system, push notifications
│   │   ├── ws/          # WebSocket types
│   │   └── lib/         # Prisma client
│   ├── prisma/          # Schema + migrations
│   ├── Dockerfile       # Multi-stage production build
│   └── package.json
├── docker-compose.yml   # PostgreSQL + Redis for local dev
└── render.yaml          # Render deployment config
```

## Current Status

### ✅ Complete
- All 14 backend API route files (auth, users, posts, comments, resources, tracks, messages, xp, leaderboard, portfolios, courses, classes, admin, notifications)
- WebSocket server for real-time messaging
- Expo Push notification service
- XP gamification system (award, levels, leaderboard)
- Portfolio management with collaborator tagging
- Course + class session management with enrollment
- Docker setup (PostgreSQL + Redis)
- Dockerfile + render.yaml for deployment
- JWT auth with access/refresh tokens
- Mobile API service layer (13 typed service files)

### 🔄 In Progress
- Wiring mobile screens to backend API (currently all on mock data)
- Backend deployment to Render

### ⬜ Remaining
- Auth flow on mobile (signup/login via API, JWT in secure store)
- Feed, Tracks, Messages, Profile screen API integration
- WebSocket client on mobile
- Push notification registration
- Loading skeletons, error states, empty states
- App store submission
- Rate limiting, monitoring

## Quick Start

### Prerequisites
- Node.js 22+
- Docker Desktop

### 1. Start Database

```bash
docker compose up -d
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # edit as needed
npx prisma db push     # sync schema
npx prisma generate    # generate client
npx tsx src/seed.ts    # seed demo data
npm run dev
```

### 3. Mobile App

```bash
cd mobile
npm install
npx expo start
```

## Backend API

Base URL: `http://localhost:3001/api`

| Endpoint | Description |
|----------|-------------|
| `/auth/signup` | Create account |
| `/auth/login` | Login (returns JWT) |
| `/auth/me` | Get current user |
| `/posts` | Feed CRUD + likes |
| `/tracks` | Tracks with counts |
| `/messages` | Conversations + history |
| `/conversations` | Message conversations |
| `/xp` | XP history + summary |
| `/leaderboard` | Top users by XP |
| `/portfolios` | Portfolio CRUD |
| `/courses` | Course + module management |
| `/classes` | Class sessions + enrollment |
| `/notifications` | Push token + preferences |
| `/admin` | Stats + seed (admin only) |

WebSocket: `ws://localhost:3001/ws?token=<JWT>`

## Seed Data

```bash
cd backend
npx tsx src/seed.ts
```

All seeded users have password: `password123`

## Deployment

See `render.yaml` for Render configuration. Steps:
1. Push code to GitHub
2. Create Render web service from repo
3. Set env vars: `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`
4. Deploy — Render auto-detects config

## License

Private — Internal use only
