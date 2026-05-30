# Chada — Full-Stack Architecture & Phased Development Plan

> **Current State**: Backend 100% complete (all 6 phases), Docker local dev running, mobile API service layer built, screens still on mock data  
> **Goal**: Wire mobile screens to API, deploy backend to Render, launch on App Store + Play Store

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Backend Technology Recommendations](#2-backend-technology-recommendations)
3. [Database Schema Design](#3-database-schema-design)
4. [API Endpoints](#4-api-endpoints)
5. [Infrastructure](#5-infrastructure)
6. [Deployment Pipeline](#6-deployment-pipeline)
7. [Phased Development Plan](#7-phased-development-plan)
8. [Frontend Migration Strategy](#8-frontend-migration-strategy)
9. [Open Questions & Risks](#9-open-questions--risks)

---

## 1. System Architecture Overview

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              MOBILE CLIENTS                                 │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  React Native + Expo SDK 54                                         │  │
│  │  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌──────────┐ ┌─────────┐    │  │
│  │  │ Home    │ │ Tracks   │ │ Feed    │ │ Messages │ │ Profile │    │  │
│  │  │ Screen  │ │ Screen   │ │ Screen  │ │ Screen   │ │ Screen  │    │  │
│  │  └────┬────┘ └────┬─────┘ └────┬────┘ └────┬─────┘ └────┬────┘    │  │
│  │       │           │            │           │            │         │  │
│  │  ┌────┴───────────┴────────────┴───────────┴────────────┴────┐    │  │
│  │  │                    Service Layer (API Client)              │    │  │
│  │  │  ┌──────────┐ ┌───────────┐ ┌─────────┐ ┌─────────────┐ │    │  │
│  │  │  │ Auth API │ │ Posts API │ │ Msg API │ │ Notifications│ │    │  │
│  │  │  └────┬─────┘ └─────┬─────┘ └────┬────┘ └──────┬──────┘ │    │  │
│  │  └───────┴─────────────┴────────────┴──────────────┴────────┘    │  │
│  │                   │ HTTP (REST) + WebSocket                       │  │
│  └───────────────────┼──────────────────────────────────────────────┘  │
└──────────────────────┼──────────────────────────────────────────────────┘
                       │
              ╔════════╪════════════════════════════════╗
              ║        │         INTERNET               ║
              ╚════════╪════════════════════════════════╝
                       │
┌──────────────────────┼──────────────────────────────────────────────────┐
│              HTTPS   │   WSS (WebSocket Secure)                         │
│         ┌────────────┴────────────┐                                     │
│         │    Load Balancer         │  (optional at scale)               │
│         │    (Cloudflare/Caddy)    │                                     │
│         └────────────┬────────────┘                                     │
│                      │                                                  │
│         ┌────────────┴──────────────────────────────────────────────┐   │
│         │           API SERVER (Node.js + Express/Hono)             │   │
│         │                                                          │   │
│         │  ┌─────────────┐ ┌──────────────┐ ┌──────────────────┐   │   │
│         │  │ Auth Routes │ │ API Routes   │ │ WebSocket Hub    │   │   │
│         │  │ /api/auth   │ │ /api/*       │ │ /ws              │   │   │
│         │  └──────┬──────┘ └──────┬───────┘ └────────┬─────────┘   │   │
│         │         │               │                   │             │   │
│         │  ┌──────┴──────┐ ┌──────┴───────┐ ┌────────┴────────┐   │   │
│         │  │ JWT Verify  │ │ Controllers  │ │ WS Connection   │   │   │
│         │  └──────┬──────┘ └──────┬───────┘ │ Manager         │   │   │
│         │         │               │         └────────┬────────┘   │   │
│         │  ┌──────┴──────┐ ┌──────┴───────┐          │           │   │
│         │  │ Middleware   │ │ Services     │          │           │   │
│         │  └─────────────┘ └──────┬───────┘          │           │   │
│         │                         │                   │           │   │
│         │              ┌──────────┴──────────┐        │           │   │
│         │              │  Prisma ORM         │        │           │   │
│         │              └──────────┬──────────┘        │           │   │
│         └─────────────────────────┼───────────────────┼───────────┘   │
│                                   │                   │                │
│                    ┌──────────────┴──────┐     ┌──────┴───────┐       │
│                    │   PostgreSQL        │     │   Redis      │       │
│                    │   (Supabase/Render) │     │ (Pub/Sub +   │       │
│                    │                     │     │  Sessions)   │       │
│                    └─────────────────────┘     └──────────────┘       │
│                                                                       │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │  EXTERNAL SERVICES                                            │   │
│  │  ┌──────────┐ ┌──────────────┐ ┌──────────┐ ┌─────────────┐  │   │
│  │  │ Supabase │ │ Cloudinary   │ │ Expo     │ │ WhatsApp/   │  │   │
│  │  │ (Auth)   │ │ (Images)     │ │ Notify   │ │ Telegram    │  │   │
│  │  └──────────┘ └──────────────┘ └──────────┘ └─────────────┘  │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  BACKEND INFRASTRUCTURE (Render / Railway / Fly.io)                   │
└───────────────────────────────────────────────────────────────────────┘
```

### Data Flow Patterns

| Pattern | Direction | Protocol | Use Case |
|---------|-----------|----------|----------|
| Request-Response | Mobile → API → DB → API → Mobile | HTTPS (REST) | Auth, CRUD for posts, tracks, resources, courses |
| Real-time Pub/Sub | API → Mobile (push) | WebSocket | Chat messages, typing indicators, live notifications |
| Push Notification | API → Expo Push → FCM/APNs → Mobile | HTTP | Offline notifications for messages, updates |
| File Upload | Mobile → Cloudinary (direct upload) | HTTPS | Avatar images, project images, attachments |

### Communication Contract

- **Base URL**: `https://api.chada.app/v1`
- **Auth**: JWT Bearer token in `Authorization` header
- **Format**: JSON request/response bodies
- **Pagination**: Cursor-based (`?cursor=<id>&limit=20`)
- **Errors**: Consistent `{ error: { code, message, details } }` shape
- **Real-time**: WebSocket connection at `wss://api.chada.app/ws?token=<jwt>`

---

## 2. Backend Technology Recommendations

### Recommended Stack: Node.js + Hono + Prisma + PostgreSQL + Redis

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Runtime** | Node.js 22 LTS | Team already uses JS/TS; largest ecosystem; perfect for I/O-heavy apps |
| **Framework** | **Hono** (over Express) | Lightweight, fast, first-class TypeScript, edge-ready, middleware ecosystem, smaller bundle |
| **ORM** | Prisma | Type-safe database access; auto-generated types; migrations; great DX |
| **Database** | PostgreSQL (via Supabase) | Relational data fits the domain (users, posts, messages); Supabase gives DB + auth + storage in one |
| **Cache/Queue** | Redis (Upstash or Render Redis) | Pub/sub for WebSocket messaging; session cache; rate limiting |
| **Auth** | Supabase Auth (or Jose/JWT) | Handles signup, login, password reset, magic links, OAuth out of the box |
| **File Storage** | Cloudinary | Image optimization, transformations, CDN; generous free tier |
| **Push Notifications** | Expo Push API | Already using `expo-notifications`; Expo Push sends to FCM + APNs |
| **Real-time** | WebSocket (ws or uWebSockets.js) + Redis Pub/Sub | Scale WebSocket across multiple server instances |
| **Validation** | Zod | Runtime validation of request bodies; shared types with frontend |

### Why This Stack

1. **TypeScript end-to-end** — Same language frontend and backend; share types via a `@chada/shared` package
2. **Supabase** — Bundles PostgreSQL, auth, and storage; generous free tier (500 MB DB, 50K users); easy to self-host later
3. **Hono** — 10-20x faster than Express for JSON responses; native TypeScript; built-in JWT middleware; works on Edge, Node, Bun
4. **Prisma** — Auto-generated types from schema; migration system; relation queries; avoids raw SQL
5. **Cost-effective** — Supabase free tier + Render free web service = $0 for launch (10-50 users)

### Alternative Considered: Supabase Only

- **Pros**: No custom API server needed for basic CRUD; Supabase real-time subscriptions; Row-Level Security
- **Cons**: Complex business logic (XP calculation, level advancement, feed ranking) is awkward in RLS; no custom WebSocket for chat; vendor lock-in risk
- **Verdict**: Use Supabase for auth + DB + storage, but add a thin API server (Hono) for business logic and custom WebSocket

### API Design Approach: REST

- **Why not GraphQL?** — 16 screens, well-defined queries; no need for client-driven schema flexibility; REST is simpler to cache, debug, and version
- **Why not tRPC?** — Requires full-stack TypeScript and monorepo; tRPC client doesn't work well in React Native without extra configuration; REST is more universal
- **REST conventions**: Nouns for resources (`/api/posts`), verbs through HTTP methods, nested routes for relations (`/api/posts/:id/comments`), version prefix (`/v1/`)

### Authentication Strategy

```mermaid
flowchart LR
    A[App Launch] --> B{Token in SecureStore?}
    B -->|Yes| C[Send JWT in header]
    B -->|No| D[Show Onboarding]
    C --> E{Token Valid?}
    E -->|Yes| F[Load User Data]
    E -->|No| G[Refresh Token]
    G -->|Success| F
    G -->|Fail| D
    D --> H[Sign Up / Sign In]
    H --> I[Receive JWT + Refresh Token]
    I --> J[Store in expo-secure-store]
    J --> F
```

| Token | Location | Lifetime | Purpose |
|-------|----------|----------|---------|
| Access Token (JWT) | `expo-secure-store` | 15 minutes | API authentication |
| Refresh Token | `expo-secure-store` | 30 days | Get new access tokens |
| Session (Supabase) | Supabase managed | Configurable | Auth state persistence |

**Auth Flows to Support:**
1. **Email + Password** — Standard signup/login (Phase 1)
2. **Magic Link** — Passwordless email login (Phase 6 — polish)
3. **OAuth** — Google/Apple sign-in (Phase 6 — stretch goal)

### File/Image Storage Strategy

| File Type | Storage | Transformations | Access |
|-----------|---------|-----------------|--------|
| Avatar images | Cloudinary | `w_200,h_200,c_fill` | Public URL |
| Portfolio project images | Cloudinary | `w_800,h_600,c_limit` | Public URL |
| Post attachments | Cloudinary | Original + thumbnail | Public URL |
| Resource files (PDFs) | Supabase Storage (S3-compatible) | None | Signed URLs |

**Flow**: Mobile uploads directly to Cloudinary via unsigned upload with `upload_preset` → receives URL → sends URL to API → API stores URL in database.

---

## 3. Database Schema Design

### Entity Relationship Diagram (ASCII)

```
┌─────────────────┐       ┌──────────────────┐       ┌───────────────────┐
│     users       │       │    posts          │       │   comments        │
├─────────────────┤       ├──────────────────┤       ├───────────────────┤
│ id (PK, UUID)   │──1:N──│ id (PK, UUID)     │──1:N──│ id (PK, UUID)     │
│ email (unique)  │       │ author_id (FK)    │       │ post_id (FK)      │
│ name            │       │ type (enum)       │       │ author_id (FK)    │
│ avatar_url      │       │ track_id (FK,nullable)│   │ body              │
│ bio             │       │ title             │       │ created_at        │
│ level (enum)    │       │ body              │       └───────────────────┘
│ xp (int)        │       │ pinned (bool)     │
│ status (enum)   │       │ created_at        │
│ created_at      │       └──────────────────┘
│ updated_at      │
└───────┬─────────┘
        │ 1:N
        │                ┌──────────────────┐       ┌───────────────────┐
        │                │ post_likes        │       │  user_tracks      │
        │                ├──────────────────┤       ├───────────────────┤
        │                │ post_id (FK)      │       │ user_id (FK)      │
        │                │ user_id (FK)      │       │ track_id (string) │
        │                │ created_at        │       └───────────────────┘
        │                └──────────────────┘
        │
        │ 1:N     ┌──────────────────┐
        ├─────────│ messages          │
        │         ├──────────────────┤
        │         │ id (PK, UUID)    │
        │         │ sender_id (FK)   │
        │         │ receiver_id (FK) │
        │         │ body             │
        │         │ read (bool)      │
        │         │ created_at       │
        │         └──────────────────┘
        │
        │ 1:N     ┌──────────────────┐
        ├─────────│ resources          │
        │         ├──────────────────┤
        │         │ id (PK, UUID)    │
        │         │ title            │
        │         │ type (enum)      │
        │         │ url              │
        │         │ description      │
        │         │ track_id (FK)    │
        │         │ shared_by (FK)   │
        │         │ created_at       │
        │         └──────────────────┘
        │
        │ 1:N     ┌──────────────────┐
        ├─────────│ courses           │
        │         ├──────────────────┤
        │         │ id (PK, UUID)    │
        │         │ title            │
        │         │ description      │
        │         │ track_id (FK)    │
        │         │ channel_link     │
        │         │ created_by (FK)  │
        │         │ created_at       │
        │         └────────┬─────────┘
        │                  │ 1:N
        │         ┌────────┴─────────┐
        │         │ course_modules   │
        │         ├──────────────────┤
        │         │ id (PK, UUID)   │
        │         │ course_id (FK)  │
        │         │ title           │
        │         │ description     │
        │         │ order (int)     │
        │         └──────────────────┘
        │
        │ 1:N     ┌──────────────────┐
        ├─────────│ class_sessions    │
        │         ├──────────────────┤
        │         │ id (PK, UUID)    │
        │         │ title            │
        │         │ description      │
        │         │ track_id (FK)    │
        │         │ host_platform    │
        │         │ host_link        │
        │         │ scheduled_at     │
        │         │ duration (min)   │
        │         │ instructor (FK)  │
        │         └────────┬─────────┘
        │                  │ M:N
        │         ┌────────┴─────────┐
        │         │ class_enrollments│
        │         ├──────────────────┤
        │         │ session_id (FK)  │
        │         │ user_id (FK)     │
        │         │ created_at       │
        │         └──────────────────┘
        │
        │ 1:N     ┌──────────────────┐
        ├─────────│ portfolios        │
        │         ├──────────────────┤
        │         │ id (PK, UUID)    │
        │         │ user_id (FK)     │
        │         │ title            │
        │         │ description      │
        │         │ link             │
        │         │ created_at       │
        │         └────────┬─────────┘
        │                  │ M:N
        │         ┌────────┴────────┐
        │         │ portfolio_tags  │
        │         ├─────────────────┤
        │         │ portfolio_id(FK)│
        │         │ tag             │
        │         └─────────────────┘
        │
        │ M:N     ┌──────────────────┐
        └─────────│ portfolio_collab │
                  ├──────────────────┤
                  │ portfolio_id(FK) │
                  │ user_id (FK)     │
                  └──────────────────┘

┌──────────────────┐
│ notification_prefs│
├──────────────────┤
│ user_id (FK)     │
│ tech (bool)      │
│ money (bool)     │
│ push_token (text)│
└──────────────────┘
```

### Complete Table Definitions

#### `users`
```sql
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  avatar_url    TEXT,
  bio           TEXT DEFAULT '',
  level         TEXT NOT NULL DEFAULT 'newcomer' CHECK (level IN ('newcomer','learner','practitioner','expert','leader')),
  xp            INTEGER NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'offline' CHECK (status IN ('online','offline','away')),
  last_seen_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_level ON users(level);
```

#### `user_tracks`
```sql
CREATE TABLE user_tracks (
  user_id   UUID REFERENCES users(id) ON DELETE CASCADE,
  track_id  TEXT NOT NULL,
  PRIMARY KEY (user_id, track_id)
);

CREATE INDEX idx_user_tracks_track ON user_tracks(track_id);
```

#### `posts`
```sql
CREATE TABLE posts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('update','announcement','resource','milestone')),
  track_id    TEXT,  -- nullable = general
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  pinned      BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_track ON posts(track_id);
CREATE INDEX idx_posts_created ON posts(created_at DESC);
CREATE INDEX idx_posts_pinned ON posts(pinned) WHERE pinned = true;
```

#### `post_likes`
```sql
CREATE TABLE post_likes (
  post_id    UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);
```

#### `post_attachments`
```sql
CREATE TABLE post_attachments (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id   UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  type      TEXT NOT NULL CHECK (type IN ('link','file','image')),
  url       TEXT NOT NULL,
  name      TEXT NOT NULL
);

CREATE INDEX idx_attachments_post ON post_attachments(post_id);
```

#### `comments`
```sql
CREATE TABLE comments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comments_post ON comments(post_id, created_at);
```

#### `messages`
```sql
CREATE TABLE messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,
  read        BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_sender   ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id, created_at DESC);
CREATE INDEX idx_messages_conversation ON messages(
  LEAST(sender_id, receiver_id),
  GREATEST(sender_id, receiver_id),
  created_at DESC
);
```

#### `resources`
```sql
CREATE TABLE resources (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('link','document','prompt','tool','article')),
  url         TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  track_id    TEXT NOT NULL,
  shared_by   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_resources_track ON resources(track_id);
CREATE INDEX idx_resources_shared_by ON resources(shared_by);
```

#### `courses`
```sql
CREATE TABLE courses (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  track_id     TEXT NOT NULL,
  channel_link TEXT NOT NULL,
  created_by   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_courses_track ON courses(track_id);
CREATE INDEX idx_courses_created_by ON courses(created_by);
```

#### `course_modules`
```sql
CREATE TABLE course_modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  module_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_modules_course ON course_modules(course_id, module_order);
```

#### `class_sessions`
```sql
CREATE TABLE class_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  track_id      TEXT NOT NULL,
  host_platform TEXT NOT NULL CHECK (host_platform IN ('whatsapp','telegram')),
  host_link     TEXT NOT NULL,
  scheduled_at  TIMESTAMPTZ NOT NULL,
  duration      INTEGER NOT NULL DEFAULT 60,  -- minutes
  instructor    UUID NOT NULL REFERENCES users(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_track ON class_sessions(track_id);
CREATE INDEX idx_sessions_scheduled ON class_sessions(scheduled_at);
```

#### `class_enrollments`
```sql
CREATE TABLE class_enrollments (
  session_id UUID REFERENCES class_sessions(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (session_id, user_id)
);
```

#### `portfolios`
```sql
CREATE TABLE portfolios (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  link        TEXT,
  image_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_portfolios_user ON portfolios(user_id);
```

#### `portfolio_tags`
```sql
CREATE TABLE portfolio_tags (
  portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE,
  tag          TEXT NOT NULL,
  PRIMARY KEY (portfolio_id, tag)
);
```

#### `portfolio_collaborators`
```sql
CREATE TABLE portfolio_collaborators (
  portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE,
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (portfolio_id, user_id)
);
```

#### `notification_prefs`
```sql
CREATE TABLE notification_prefs (
  user_id       UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  tech_enabled  BOOLEAN NOT NULL DEFAULT true,
  money_enabled BOOLEAN NOT NULL DEFAULT true,
  push_token    TEXT,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### `xp_events` (audit log for XP)
```sql
CREATE TABLE xp_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL,
  reason      TEXT NOT NULL,
  reference_type TEXT,  -- e.g., 'post', 'comment', 'like_received'
  reference_id   UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_xp_user ON xp_events(user_id, created_at DESC);
```

### Migration Strategy

1. **Prisma Migrate** — All schema changes via `prisma migrate dev` / `prisma migrate deploy`
2. **Seed script** — `prisma/seed.ts` with the existing mock data for development
3. **Process:**
   - Developer edits `schema.prisma`
   - Run `npx prisma migrate dev --name add_*` to create migration
   - Review generated SQL
   - Commit migration to repo
   - CI runs `npx prisma migrate deploy` on deploy

---

## 4. API Endpoints

### Base URL: `https://api.chada.app/v1`

### Authentication

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/auth/signup` | Create account | No |
| `POST` | `/auth/login` | Email + password login | No |
| `POST` | `/auth/magic-link` | Request magic link email | No |
| `POST` | `/auth/verify-magic-link` | Verify magic link token | No |
| `POST` | `/auth/refresh` | Refresh JWT | Refresh token |
| `POST` | `/auth/logout` | Invalidate session | Yes |
| `GET` | `/auth/me` | Get current user profile | Yes |

### Users

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/users` | List members (paginated, filterable by track) | Yes |
| `GET` | `/users/:id` | Get member profile | Yes |
| `PATCH` | `/users/me` | Update own profile | Yes |
| `PATCH` | `/users/me/avatar` | Update avatar URL | Yes |
| `GET` | `/users/me/tracks` | Get user's selected tracks | Yes |
| `POST` | `/users/me/tracks` | Update user's tracks | Yes |
| `GET` | `/users/me/portfolio` | Get own portfolio items | Yes |
| `POST` | `/users/me/portfolio` | Add portfolio item | Yes |
| `PATCH` | `/users/me/portfolio/:id` | Update portfolio item | Yes |
| `DELETE` | `/users/me/portfolio/:id` | Delete portfolio item | Yes |
| `GET` | `/users/:id/portfolio` | Get member's portfolio | Yes |

### Posts & Feed

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/posts` | List posts (paginated, filter by track/type) | Yes |
| `GET` | `/posts/pinned` | Get pinned announcements | Yes |
| `POST` | `/posts` | Create a post | Yes |
| `GET` | `/posts/:id` | Get post with comments | Yes |
| `PATCH` | `/posts/:id` | Update post (own only) | Yes |
| `DELETE` | `/posts/:id` | Delete post (own only) | Yes |
| `POST` | `/posts/:id/like` | Toggle like | Yes |
| `GET` | `/posts/:id/comments` | List comments on post | Yes |
| `POST` | `/posts/:id/comments` | Add comment | Yes |
| `DELETE` | `/comments/:id` | Delete comment (own only) | Yes |

### Tracks / Services

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/tracks` | List all tracks with aggregated counts | Yes |
| `GET` | `/tracks/:id` | Get track detail with stats | Yes |
| `GET` | `/tracks/:id/members` | List members in track | Yes |
| `GET` | `/tracks/:id/resources` | List resources for track | Yes |
| `GET` | `/tracks/:id/courses` | List courses for track | Yes |

### Resources

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/resources` | List resources (paginated, filterable by track) | Yes |
| `POST` | `/resources` | Share a resource | Yes |
| `GET` | `/resources/:id` | Get resource detail | Yes |
| `DELETE` | `/resources/:id` | Delete resource (own only) | Yes |

### Courses

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/courses` | List courses (filterable by track) | Yes |
| `POST` | `/courses` | Create a course | Yes |
| `GET` | `/courses/:id` | Get course with modules | Yes |
| `PATCH` | `/courses/:id` | Update course | Yes |
| `DELETE` | `/courses/:id` | Delete course (own only) | Yes |
| `POST` | `/courses/:id/modules` | Add module to course | Yes |
| `PATCH` | `/courses/:id/modules/:moduleId` | Update module | Yes |
| `DELETE` | `/courses/:id/modules/:moduleId` | Delete module | Yes |

### Class Sessions

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/classes` | List upcoming classes (paginated) | Yes |
| `POST` | `/classes` | Create a class session | Yes |
| `GET` | `/classes/:id` | Get session detail | Yes |
| `PATCH` | `/classes/:id` | Update session | Yes |
| `DELETE` | `/classes/:id` | Delete session | Yes |
| `POST` | `/classes/:id/enroll` | Enroll in a class | Yes |
| `DELETE` | `/classes/:id/enroll` | Unenroll from class | Yes |

### Messages (REST + WebSocket)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/messages/conversations` | List conversations | Yes |
| `GET` | `/messages/conversations/:userId` | Get messages with specific user (paginated) | Yes |
| `POST` | `/messages` | Send a message | Yes |
| `PATCH` | `/messages/:id/read` | Mark message as read | Yes |
| `GET` | `/messages/unread-count` | Get total unread count | Yes |

### Notifications

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/notifications/prefs` | Get notification preferences | Yes |
| `PATCH` | `/notifications/prefs` | Update notification preferences | Yes |
| `POST` | `/notifications/push-token` | Register Expo push token | Yes |
| `DELETE` | `/notifications/push-token` | Unregister push token | Yes |

### XP & Levels

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/users/me/xp` | Get XP history | Yes |
| `GET` | `/leaderboard` | Get member leaderboard (by XP) | Yes |

### Admin (Phase 5+)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/admin/seed` | Seed demo data (dev only) | Admin |
| `GET` | `/admin/stats` | App usage statistics | Admin |

### Real-Time Messaging (WebSocket)

**Connection**: `wss://api.chada.app/ws?token=<jwt>`

**Client → Server Messages:**
```json
{ "type": "message:send", "payload": { "receiverId": "uuid", "body": "Hello!" } }
{ "type": "message:read",  "payload": { "messageId": "uuid" } }
{ "type": "typing:start",  "payload": { "receiverId": "uuid" } }
{ "type": "typing:stop",   "payload": { "receiverId": "uuid" } }
{ "type": "ping" }
```

**Server → Client Messages:**
```json
{ "type": "message:new",  "payload": { /* full Message object */ } }
{ "type": "message:read", "payload": { "messageId": "uuid", "conversationWith": "uuid" } }
{ "type": "typing",      "payload": { "senderId": "uuid", "isTyping": true } }
{ "type": "notification", "payload": { "title": "...", "body": "..." } }
{ "type": "pong" }
```

### Push Notification Architecture

```
┌──────────┐     ┌───────────┐     ┌───────────┐     ┌──────────┐
│  Mobile  │     │  API Svr  │     │Expo Push  │     │  FCM/    │
│  Client  │     │  (Hono)   │     │  Service  │     │  APNs    │
└────┬─────┘     └─────┬─────┘     └─────┬─────┘     └────┬─────┘
     │                 │                 │                 │
     │ 1. Store push   │                 │                 │
     │    token on     │                 │                 │
     │    signup       │                 │                 │
     │────────────────►│                 │                 │
     │                 │ 2. Event occurs │                 │
     │                 │    (e.g., msg)  │                 │
     │                 │ 3. POST to Expo │                 │
     │                 │────────────────►│                 │
     │                 │                 │ 4. Forward to   │
     │                 │                 │    FCM/APNs     │
     │                 │                 │────────────────►│
     │ 5. Push arrives │                 │                 │
     │◄────────────────│◄────────────────│◄────────────────│
     │    on device    │                 │                 │
```

**Expo Push Ticket Format:**
```json
{
  "to": "ExponentPushToken[xxxxxxxxxx]",
  "title": "New message from Sarah",
  "body": "Hey! How is the Chada app coming along?",
  "data": { "type": "message", "conversationWith": "user-2" },
  "categoryId": "message",
  "priority": "high"
}
```

---

## 5. Infrastructure

### Hosting Comparison

| Provider | Compute | Database | Storage | Monthly Cost (Launch) | Monthly Cost (Scaled) |
|----------|---------|----------|---------|----------------------|----------------------|
| **Render** | Web Service (Free/7$/mo) | PostgreSQL (Free/7$/mo) | - | ~$7 | ~$29 |
| **Railway** | Container ($5/mo) | PostgreSQL ($5/mo) | Volume | ~$10 | ~$40 |
| **Fly.io** | Shared CPU ($2.94/mo) | - | - | ~$10 + DB cost | ~$50+ |
| **Supabase** | - | PostgreSQL (Free) | 1GB (Free) | $0 (DB + Auth) | $25 (Pro) |

### Recommended Setup (Launch)

| Service | Provider | Tier | Cost | Notes |
|---------|----------|------|------|-------|
| **API Server** | Render Web Service | Free (or $7 Starter) | $0-7 | Idles after inactivity (free tier) |
| **Database** | Supabase | Free | $0 | 500MB DB, 50K users, 2GB bandwidth |
| **Auth** | Supabase Auth | Free (included) | $0 | 50K MAU on free tier |
| **File Storage** | Cloudinary | Free | $0 | 25GB storage, 25GB bandwidth |
| **Redis** | Supabase (edge functions) or Upstash | Free | $0 | 10MB on Upstash free |
| **Push Notifications** | Expo Push API | Free | $0 | No cost for Expo push service |
| **GitHub** | GitHub Free | Free | $0 | Unlimited repos, CI minutes |
| **Domain** | Cloudflare | Free | $0 | DNS + DDoS protection |
| **SSL** | Cloudflare (auto) or Let's Encrypt | Free | $0 | Auto-renew |
| **CI/CD** | GitHub Actions | Free | $0 | 2000 min/month |
| **EAS Build** | Expo EAS | Free | $0 | 30 builds/month |
| **TOTAL** | | | **$0-7/mo** | For up to 50 users |

### Scaled Setup (500+ Users)

| Service | Upgrade | Cost |
|---------|---------|------|
| API Server | Render Starter → Render Pro | $7 → $29/mo |
| Database | Supabase Free → Supabase Pro | $0 → $25/mo |
| Redis | Upstash Free → $5/mo | $0 → $5/mo |
| CI/CD | EAS Free → EAS Pro | $0 → $69/mo (if needed) |
| **TOTAL** | | **~$60-100/mo** |

### Environment Variables & Secrets

```bash
# Server
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."  # for migrations
REDIS_URL="redis://..."
JWT_SECRET="..."
JWT_REFRESH_SECRET="..."
SUPABASE_URL="https://..."
SUPABASE_SERVICE_KEY="..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
EXPO_ACCESS_TOKEN="..."
CORS_ORIGIN="exp+chada://,chada://"

# Mobile (app.config.ts via env vars)
EXPO_PUBLIC_API_URL="https://api.chada.app/v1"
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME="..."
EXPO_PUBLIC_WS_URL="wss://api.chada.app/ws"
```

**Management**: Store in GitHub Secrets + Render Dashboard env vars. Never commit `.env` files.

### CI/CD Approach

```
Git Push (main) ──► GitHub Actions ──► Lint + TypeCheck + Test
                      │
                      ├── success ──► Deploy API to Render
                      │                │
                      │                ├── Prisma Migrate
                      │                └── Restart Server
                      │
                      └── fail ──► PR comment with errors
```

---

## 6. Deployment Pipeline

### Mobile App Deployment (Expo EAS)

```
┌──────────┐    ┌──────────┐    ┌──────────────┐    ┌──────────────┐
│  Commit  │───►│  EAS     │───►│  App Store   │───►│  Users       │
│  main    │    │  Build   │    │  Connect /   │    │  Download    │
│          │    │  +       │    │  Play Console│    │  from Store  │
│          │    │  Submit  │    │              │    │              │
└──────────┘    └──────────┘    └──────────────┘    └──────────────┘
```

**EAS Build Profiles** (in `eas.json`):

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" },
      "ios": { "simulator": true }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {
      "ios": { "appleId": "...", "ascAppId": "..." },
      "android": { "track": "production" }
    }
  }
}
```

**Release Cadence**:
- Development builds: every PR merge
- Preview builds: tag `v*` triggers internal distribution
- Production builds: manual trigger via `eas submit --platform all`

### Backend Deployment (Render)

1. Connect GitHub repo to Render
2. Configure as **Web Service** (Node)
3. Start command: `npx prisma migrate deploy && node dist/index.js`
4. Build command: `npm ci && npm run build`
5. Environment: All secrets from Render dashboard
6. Auto-deploy: enabled for main branch

### Domain & SSL

- Register domain (e.g., `chada.app`) via Cloudflare/Namecheap
- Point `api.chada.app` CNAME to Render service
- Cloudflare proxied (orange cloud) = auto SSL + DDoS protection
- Or use Render's auto-generated `*.onrender.com` domain with auto-SSL

---

## 7. Phased Development Plan

### Phase Dependency Graph

```
Phase 1 ─────► Phase 2 ─────► Phase 3 ─────► Phase 4 ─────► Phase 5 ─────► Phase 6
(Fndtn)        (Content)      (Messaging)     (Social)       (Courses)      (Polish)
   │               │               │               │              │
   │               │               ├── depends on P1 + Redis      │
   │               │               │                              │
   │               ├── depends on P1 (user auth)                  │
   │                                                              │
   └── All phases depend on P1 (DB + Auth + API)                  │
                                                                  │
                                                   depends on P1 + P2
```

---

### Phase 1: Backend Foundation

**Goal**: Working API server with database, auth, and user CRUD. Frontend can sign up and log in.

**Estimated Effort**: 2-3 weeks (part-time), 1 week (full-time)

#### Deliverables

| Deliverable | Description | Files |
|-------------|-------------|-------|
| Node.js + Hono project setup | TypeScript project with Hono, CORS, error handling | `backend/package.json`, `backend/src/index.ts` |
| Prisma schema + migrations | All tables (users, user_tracks) with seed data | `backend/prisma/schema.prisma`, `backend/prisma/seed.ts` |
| Auth endpoints | Signup, login, refresh, logout, me | `backend/src/routes/auth.ts` |
| User CRUD endpoints | GET/PATCH profile, update tracks | `backend/src/routes/users.ts` |
| JWT middleware | Token verification middleware | `backend/src/middleware/auth.ts` |
| File upload endpoint | Cloudinary signed URL generation | `backend/src/routes/upload.ts` |
| Dockerfile + Render config | Containerized deployment | `backend/Dockerfile`, `backend/render.yaml` |
| GitHub Actions CI | Lint, type-check, test | `.github/workflows/ci.yml` |

#### Frontend Changes (Phase 1)

| File | Change |
|------|--------|
| `src/services/api.ts` | **NEW** — Axios/fetch client with base URL, JWT interceptor, error handling |
| `src/services/auth.ts` | **NEW** — `signup()`, `login()`, `logout()`, `refreshToken()` |
| `src/store/useAppStore.ts` | Replace `setCurrentUser` with API-backed auth; store JWT in `expo-secure-store` |
| `src/screens/onboarding/SignUpScreen.tsx` | Call `auth.signup()` instead of local state; handle loading/error |
| `src/screens/onboarding/ProfileSetupScreen.tsx` | Call `users.updateProfile()` after signup |
| `src/utils/mockData.ts` | Keep as fallback/seed reference; add `MOCK_USERS` for offline dev |
| `src/hooks/useAuth.ts` | **NEW** — Auth hook with token refresh logic |
| `App.tsx` | Add auth initialization check on mount |

#### Completion Criteria
- [x] `POST /auth/signup` creates user in database
- [x] `POST /auth/login` returns JWT
- [x] `GET /auth/me` returns authenticated user profile
- [x] `PATCH /users/me` updates profile in database
- [ ] Frontend signup flow calls API and stores JWT
- [ ] Expo app shows error states for network failures
- [ ] Backend deployed on Render with auto-deploy

---

### Phase 2: Core Content APIs

**Goal**: All content CRUD working — posts, comments, tracks, resources. Feed and track screens display real data.

**Estimated Effort**: 2-3 weeks

#### Deliverables

| Deliverable | Description |
|-------------|-------------|
| Posts API | Create, list (paginated, filtered), get, update, delete, like/unlike |
| Comments API | Create, list, delete |
| Resources API | CRUD with track filtering |
| Tracks API | List with aggregated counts (members, resources, courses) |
| Database seeds | Full mock data as Prisma seed script |
| API client library | Typed fetch functions for all content endpoints |
| Query utilities | React hooks for data fetching (use react-query or custom) |

#### Frontend Changes (Phase 2)

| File | Change |
|------|--------|
| `src/services/posts.ts` | **NEW** — `getPosts()`, `createPost()`, `toggleLike()`, `getComments()` |
| `src/services/resources.ts` | **NEW** — `getResources()`, `createResource()` |
| `src/services/tracks.ts` | **NEW** — `getTracks()`, `getTrackDetail()` |
| `src/screens/feed/FeedScreen.tsx` | Replace `useAppStore().posts` with API fetch; add loading skeleton |
| `src/screens/feed/PostDetailScreen.tsx` | Fetch post + comments from API |
| `src/screens/tracks/TracksScreen.tsx` | Fetch tracks with live member/resource counts |
| `src/screens/tracks/TrackDetailScreen.tsx` | Fetch resources/courses/members from API |
| `src/store/useAppStore.ts` | Remove `posts`, `comments`, `resources`; keep only UI state (theme, notif prefs) |
| `src/hooks/usePosts.ts` | **NEW** — React Query hooks with optimistic updates for likes |

#### Completion Criteria
- [x] Posts API: create, list (paginated), get, update, delete, like/unlike, pin
- [x] Comments API: create, list, delete
- [x] Resources API: CRUD with track filtering
- [x] Tracks API: list with aggregated counts, detail with members
- [x] Zod validation on all endpoints
- [x] Auth middleware on all protected routes
- [ ] Feed loads from API with pagination (mobile)
- [ ] Post creation goes through API (mobile)

---

### Phase 3: Messaging & Real-Time

**Goal**: Direct messages work in real-time with WebSocket. Push notifications for new messages.

**Estimated Effort**: 2-3 weeks

#### Deliverables

| Deliverable | Description |
|-------------|-------------|
| Messages REST API | Send, list conversations, list messages, mark read |
| WebSocket server | Connection/auth via JWT, message relay, typing indicators |
| Redis Pub/Sub | Scale WebSocket across multiple instances |
| Expo Push integration | Send push on new message when user is offline |
| Typing indicators | Real-time typing status in chat |
| Unread counts | Accurate unread badge on Messages tab |

#### Frontend Changes (Phase 3)

| File | Change |
|------|--------|
| `src/services/messages.ts` | **NEW** — `getConversations()`, `getMessages()`, `sendMessage()` |
| `src/services/websocket.ts` | **NEW** — WebSocket connection manager with reconnection, heartbeat |
| `src/hooks/useChat.ts` | **NEW** — Hook that subscribes to WebSocket for real-time messages |
| `src/screens/messages/MessagesScreen.tsx` | Fetch conversations from API; listen for new via WebSocket |
| `src/screens/messages/ChatScreen.tsx` | Fetch message history from API; send + receive via WebSocket |
| `src/store/useAppStore.ts` | Remove `messages`, `conversations` |
| `src/components/NotificationHandler.tsx` | **NEW/UPDATE** — Register push token; handle incoming pushes |
| `App.tsx` | Initialize WebSocket on auth; register push token |

#### Completion Criteria
- [x] Messages REST API: conversations, history (paginated), send, mark read
- [x] WebSocket server at `/ws?token=<JWT>` with auth
- [x] Real-time message delivery via WebSocket
- [x] Typing indicators relayed between users
- [x] Ping/pong keepalive
- [x] Expo Push notification service ready
- [ ] WebSocket connected from mobile (client-side)
- [ ] Push token registered from mobile
- [ ] Messages send and appear in real-time on-device

---

### Phase 4: Social & Gamification

**Goal**: XP system, level advancement, portfolio management, member status, leaderboard.

**Estimated Effort**: 2 weeks

#### Deliverables

| Deliverable | Description |
|-------------|-------------|
| XP system | Award XP for actions (posting, commenting, getting likes); XP event log |
| Level system | Auto-calculate level from XP with thresholds |
| Portfolio API | CRUD for portfolio items, tags, collaborators |
| Leaderboard endpoint | Users sorted by XP |
| Member status | Online/offline tracking via WebSocket presence |
| XP history API | Paginated XP event log for profile |

#### XP Thresholds

| Level | Min XP | Title |
|-------|--------|-------|
| Newcomer | 0 | Newcomer |
| Learner | 500 | Learner |
| Practitioner | 1500 | Practitioner |
| Expert | 3500 | Expert |
| Leader | 7000 | Leader |

#### XP Award Events

| Action | XP | Notes |
|--------|----|-------|
| Create a post | 25 | |
| Post receives a like | 5 + 5 | First 5 XP to post author |
| Post pinned (by admin) | 50 | |
| Comment on a post | 10 | |
| Comment receives a like | 3 | |
| Share a resource | 15 | |
| Create a course | 30 | |
| Complete profile (avatar + bio) | 20 | One-time |
| Add portfolio item | 20 | |
| Enroll in class | 10 | |
| Daily login streak (per day) | 5 | Max 35/week |

#### Frontend Changes (Phase 4)

| File | Change |
|------|--------|
| `src/services/xp.ts` | **NEW** — `getXpHistory()`, `getLeaderboard()` |
| `src/services/portfolio.ts` | **NEW** — CRUD for portfolio items |
| `src/screens/profile/ProfileScreen.tsx` | Fetch profile from API; show XP/level; live portfolio |
| `src/screens/profile/MemberProfileScreen.tsx` | Fetch other member's profile + portfolio from API |
| `src/screens/home/HomeScreen.tsx` | Show XP/level badge from API data |
| `src/types/index.ts` | Remove `xp` and `level` from mock types (now server-computed) |

#### Completion Criteria
- [x] XP service with atomic transactions (awardXp)
- [x] XP awarded on post creation (25), comment (10), like received (5)
- [x] Level auto-calculated from XP thresholds (0/500/1500/3500/7000)
- [x] XP history API (paginated)
- [x] Leaderboard API (sorted by XP DESC)
- [x] Portfolio CRUD + collaborator add/remove
- [ ] XP/portfolio wired in mobile Profile screen

---

### Phase 5: Course & Class Management

**Goal**: Full course and class session management with enrollment.

**Estimated Effort**: 2 weeks

#### Deliverables

| Deliverable | Description |
|-------------|-------------|
| Courses API | CRUD with modules |
| Class sessions API | CRUD with enroll/unenroll |
| Course management dashboard | Filter by track, create/edit/delete |
| Class schedule view | Upcoming classes list with enrollment status |
| WhatsApp/Telegram deep links | Open host links directly |

#### Frontend Changes (Phase 5)

| File | Change |
|------|--------|
| `src/services/courses.ts` | **NEW** — Course CRUD + module management |
| `src/services/classes.ts` | **NEW** — Class session CRUD + enrollment |
| `src/screens/courses/CourseManagementScreen.tsx` | Full API integration; live course list; module editing |
| `src/screens/tracks/TrackDetailScreen.tsx` | Courses tab from API; enroll button |
| `src/screens/home/HomeScreen.tsx` | Quick action for courses navigates to API-backed list |

#### Completion Criteria
- [x] Courses API: CRUD + module management with ordering
- [x] Class sessions API: CRUD + enroll/unenroll
- [x] Instructor role verified on class edits
- [x] Duplicate enrollment prevention
- [ ] Course management screen wired to API (mobile)
- [ ] WhatsApp/Telegram deep links open correctly (mobile)

---

### Phase 6: Polish & Launch

**Goal**: Production-ready release on App Store and Play Store.

**Estimated Effort**: 2-3 weeks

#### Deliverables

| Deliverable | Description |
|-------------|-------------|
| Error handling audit | Consistent error states across all screens; retry logic; offline detection |
| Loading states | Skeleton loaders for every list screen |
| Pull-to-refresh | Refresh on all data screens |
| Empty states | Polished empty states for all lists |
| Network detection | `NetInfo` integration — show offline banner |
| App icon + splash | Production assets |
| EAS Build + Submit | iOS App Store + Google Play submission |
| Monitoring | Sentry/Render logs; uptime monitoring |
| Magic link auth | Passwordless login |
| Dark mode polish | Ensure all screens look correct in both modes |
| Accessibility | Screen reader labels, minimum contrast |
| Performance audit | Optimize re-renders, image loading, FlatList performance |

#### Frontend Changes (Phase 6)

| File | Change |
|------|--------|
| `src/hooks/useNetworkStatus.ts` | **NEW** — NetInfo integration for offline detection |
| `src/components/OfflineBanner.tsx` | **NEW** — Offline notification bar |
| `src/components/SkeletonLoader.tsx` | **NEW** — Reusable skeleton components |
| Every screen | Add pull-to-refresh, skeletons, error retry, empty states |
| `src/services/api.ts` | Add request retry logic, timeout handling |
| `app.json` | Final app icon, splash screen, version |
| `eas.json` | EAS Submit profiles for both stores |

#### Completion Criteria
- [x] Admin stats + seed endpoints built
- [x] Notification prefs + push token registration API
- [x] Dockerfile for backend containerization
- [x] render.yaml for Render deployment config
- [x] .env.example updated with all required vars
- [x] Docker compose with PostgreSQL + Redis
- [x] JWT hardening (no fallback defaults, env required)
- [x] Critical auth gaps fixed (comments, admin routes)
- [ ] Skeleton loaders for all list screens (mobile)
- [ ] Pull-to-refresh on all data screens (mobile)
- [ ] Offline banner (mobile)
- [ ] Error states with retry buttons (mobile)
- [ ] App submitted to both app stores
- [ ] Monitoring active (Sentry or similar)

---

## 8. Frontend Migration Strategy

### Architecture Overview (After Migration)

```
┌─────────────────────────────────────────────────────────────┐
│                        React Native App                      │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Screens  │  │Components│  │  Hooks   │  │  Store   │   │
│  │ (16)     │  │ (7+)     │  │(usePosts)│  │(Zustand) │   │
│  └────┬─────┘  └──────────┘  └────┬─────┘  └────┬─────┘   │
│       │                            │              │         │
│  ┌────┴────────────────────────────┴──────────────┴──────┐ │
│  │                  Service Layer (API Client)            │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐  │ │
│  │  │ auth.ts  │ │ posts.ts │ │messages.ts│ │ ws.ts  │  │ │
│  │  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬───┘  │ │
│  │       │            │            │            │        │ │
│  │  ┌────┴────────────┴────────────┴────────────┴──┐   │ │
│  │  │          api.ts (Axios Instance)               │   │ │
│  │  │   - Base URL, JWT interceptor, error handling  │   │ │
│  │  └────────────────────────────────────────────────┘   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          Cache Layer (TanStack Query)                 │  │
│  │   - Automatic caching, refetching, optimistic updates│  │
│  │   - Persisted cache to AsyncStorage                   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Service Layer Design

**`src/services/api.ts`** — Base HTTP client:

```typescript
// Pseudocode
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — handle 401, refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Try refresh, if fails → logout
    }
    return Promise.reject(error);
  }
);

export default api;
```

**`src/services/posts.ts`** — Typed service functions:

```typescript
export const getPosts = (params?: PostQueryParams) =>
  api.get<PaginatedResponse<Post>>('/posts', { params }).then(r => r.data);

export const createPost = (data: CreatePostInput) =>
  api.post<Post>('/posts', data).then(r => r.data);

export const toggleLike = (postId: string) =>
  api.post<{ liked: boolean; likesCount: number }>(`/posts/${postId}/like`);
```

### Should You Use TanStack Query or Keep Zustand?

**Recommendation: Both, for different concerns.**

| Concern | Tool | Why |
|---------|------|-----|
| Server data (posts, messages, users) | **TanStack Query (React Query)** | Automatic caching, refetching, pagination, optimistic updates, loading/error states |
| Client-only UI state | **Zustand** | Theme, notification preferences, onboarding form data, current user ID |
| Real-time data (WebSocket messages) | **Zustand** (with subscription) | WebSocket pushes directly update store; TanStack Query can invalidate on reconnect |
| Auth tokens | **expo-secure-store** | Direct read/write, no need for reactive state |

**Migration Path:**

1. **Phase 1-2**: Add `@tanstack/react-query` as dependency; create query hooks alongside Zustand
2. **Phase 3-4**: Gradually migrate server data reads to TanStack Query hooks
3. **Phase 5+**: Zustand only holds: `currentUserId`, `isDarkMode`, `notificationPrefs`, `onlineStatus`, WebSocket connection status
4. **Final state**: Zustand reduced from 40+ properties to ~10; all server data through TanStack Query

### Auth Token Management

```typescript
// src/services/auth.ts
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';
const REFRESH_KEY = 'refresh_token';

export const auth = {
  async signup(data: SignupInput): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/signup', data);
    await SecureStore.setItemAsync(TOKEN_KEY, res.data.accessToken);
    await SecureStore.setItemAsync(REFRESH_KEY, res.data.refreshToken);
    return res.data;
  },

  async login(data: LoginInput): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', data);
    await SecureStore.setItemAsync(TOKEN_KEY, res.data.accessToken);
    await SecureStore.setItemAsync(REFRESH_KEY, res.data.refreshToken);
    return res.data;
  },

  async logout(): Promise<void> {
    try { await api.post('/auth/logout'); } catch {}
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  },

  async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync(TOKEN_KEY);
  },

  async refreshToken(): Promise<string | null> {
    const refresh = await SecureStore.getItemAsync(REFRESH_KEY);
    if (!refresh) return null;
    try {
      const res = await api.post<{ accessToken: string }>('/auth/refresh', {
        refreshToken: refresh,
      });
      await SecureStore.setItemAsync(TOKEN_KEY, res.data.accessToken);
      return res.data.accessToken;
    } catch {
      await this.logout();
      return null;
    }
  },
};
```

### Error Handling & Loading States Pattern

Every data-fetching screen should follow this pattern:

```typescript
function FeedScreen() {
  const { data: posts, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['posts', filter],
    queryFn: () => getPosts({ filter, cursor, limit: 20 }),
  });

  if (isLoading) return <SkeletonFeed />;
  if (isError) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!posts?.items.length) return <EmptyState />;

  return <PostList posts={posts.items} onEndReached={loadMore} />;
}
```

**Reusable components to create:**
- `<SkeletonFeed />` — Shimmer loading placeholders
- `<ErrorState message onRetry />` — Error card with retry button
- `<EmptyState icon title subtitle />` — Empty state with illustration + CTA
- `<OfflineBanner />` — Red/yellow banner when network is lost

### Phased Migration: Mock → API

| Phase | Data Sources Still Mock | Data Sources via API | Strategy |
|-------|------------------------|---------------------|----------|
| **Phase 0** (current) | All | None | Zustand + mockData.ts |
| **Phase 1** | Posts, comments, messages, resources, courses | Auth, user profile | Dual: mock data for content, API for auth |
| **Phase 2** | Messages, courses, XP | Posts, comments, resources, tracks | Replace one domain at a time |
| **Phase 3** | XP, portfolio, courses | Messages (REST + WS) | Replace messaging completely |
| **Phase 4** | Courses, classes | XP, portfolio, leaderboard | Replace gamification |
| **Phase 5** | None | Everything | Final replacement |
| **Phase 6** | (none — all mocks removed) | All | Clean up fallback code |

**Key principle**: During migration, screens check if API is available (via a `useFeatureFlag` or `config.USE_MOCK` toggle). This allows incremental rollout without breaking the app.

```typescript
// src/config/features.ts
export const FEATURES = {
  USE_MOCK_DATA: __DEV__ && !process.env.EXPO_PUBLIC_API_URL,
};
```

---

## 9. Open Questions & Risks

### Open Decisions

| Question | Options | Recommended | Impact if Wrong |
|----------|---------|-------------|-----------------|
| Supabase Auth vs. custom JWT | Use Supabase Auth vs implement JWT via jose | **Supabase Auth** (faster, built-in social auth, password reset) | Migration to custom JWT later is possible but painful |
| Real-time: WebSocket vs. Server-Sent Events vs. Supabase Realtime | WS more flexible; SSE simpler; Supabase Realtime built-in | **WebSocket** for chat (bi-directional), **Supabase Realtime** for feed updates | SSE can't handle client→server messages for chat |
| Monorepo or separate repos | Single repo (apps/backend, apps/mobile) vs separate | **Single monorepo** (shared types, easier CI, single PRs) | Monorepo tooling complexity (turborepo/nx) |
| Image upload: direct from mobile vs. via server | Direct to Cloudinary simpler; via server gives control | **Direct upload** (faster, simpler, less server load) | Can't scan for malicious content; add server-side validation in Phase 6 |
| Push notifications: Expo Push vs. Firebase directly | Expo Push simpler; Firebase gives more control | **Expo Push** (already using expo-notifications; simpler setup) | Need to migrate if Expo Push adds cost later |
| Payments or monetization | Not yet needed | **Skip** | Would need Stripe integration later |

### Technical Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| **Render free tier spin-down** | High (free tier) | High (cold start delays) | Use Render Starter ($7/mo) which keeps service warm; or use Railway ($5/mo) with no spin-down |
| **Supabase free tier limits** | Medium (50K users) | Medium (need migration) | Monitor usage; Supabase Pro ($25/mo) scales to 100K+ users |
| **WebSocket scaling** | Low (initial users) | High (chat breaks) | Redis Pub/Sub from Phase 1 even if only 1 instance; ready to scale horizontally |
| **Push notification delivery** | Medium | Medium | Expo Push handles FCM/APNs registration; test on real devices; handle push token expiry |
| **AsyncStorage ↔ SecureStore** | Low | Medium | SecureStore for tokens only; AsyncStorage for Zustand persist (theme, prefs) |
| **TypeScript type sharing** | Medium | Medium | Create `@chada/shared` package with types; use path aliases in monorepo |
| **Offline support** | Medium | Medium | Start with offline detection + error states; add offline queue in Phase 6+ |

### Scaling Considerations

| Dimension | Launch (10-50 users) | Growth (200-500 users) | Scale (1000+ users) |
|-----------|---------------------|------------------------|---------------------|
| **API Server** | 1 instance (Free/Starter) | 2 instances (Pro) | Auto-scaling group |
| **Database** | Supabase Free (500MB) | Supabase Pro (8GB) | Supabase Team ($599) or self-hosted |
| **Redis** | Upstash Free (10MB) | Upstash Pro (100MB) | Dedicated Redis cluster |
| **WebSocket** | Single server | Redis-backed horizontal | WebSocket load balancer |
| **File Storage** | Cloudinary Free (25GB) | Cloudinary Starter ($89) | Cloudinary Plus |
| **Push Notifications** | Expo Push (free) | Expo Push (free) | Expo Push (enterprise) |
| **CDN** | Cloudflare (free) | Cloudflare Pro ($20) | Cloudflare Business |
| **Monitoring** | Render logs + Sentry free | Sentry Team ($29/mo) | Full observability stack |

### Key Migration Gotchas

1. **ID format**: Mock data uses `user-1`, `post-1` strings. Database uses UUIDs. All navigation params and store references must handle this transition.
2. **Date formatting**: Mock dates are ISO strings; DB returns `TIMESTAMPTZ`. Ensure the `formatTime` utility handles both.
3. **`getMember()` pattern**: Currently synchronous (`state.members.find(...)`). After migration, it becomes `useQuery(['member', id], ...)` — async.
4. **Comment counting**: Currently `post.attachments.length` is used for comment count in Feed. Will need a comments count from API.
5. **Avatar storage**: Currently `avatar: null`. After migration, `avatar_url` from Cloudinary. Need to handle null/fallback in <Avatar> component.
6. **Hardcoded `user-1`**: Remove all default `|| 'user-1'` fallbacks — replace with proper auth state.
7. **Zustand persist**: The current `partialize` filter skips mock data persistence. After migration, no more filtering needed.
8. **Navigation types**: `TrackId` is currently a union type string. Database stores it as text. Keep the TypeScript type as a guide, but DB is unconstrained.

---

## Appendix A: Project File Map (as-is)

```
Chada/
├── App.tsx                          # Entry point: SafeAreaProvider, NavigationContainer, ErrorBoundary
├── index.ts                         # Expo registerRootComponent
├── app.json                         # Expo config (SDK 54, splash, icons, bundle IDs)
├── tsconfig.json                    # TypeScript config with path aliases
├── package.json                     # Dependencies
│
├── src/
│   ├── types/
│   │   └── index.ts                 # ALL TypeScript types: Member, Post, Message, Course, etc.
│   │
│   ├── theme/
│   │   ├── index.ts                 # Re-exports
│   │   ├── colors.ts                # Primary/secondary palette, dark/light themes
│   │   ├── typography.ts            # Font sizes, weights, pre-built textStyles
│   │   └── spacing.ts               # Spacing scale, border radius, shadows
│   │
│   ├── store/
│   │   └── useAppStore.ts           # Zustand store with persist (ALL state + actions)
│   │
│   ├── utils/
│   │   ├── mockData.ts              # ALL mock data (6 users, 6 posts, 4 conversations, 8 resources, 4 courses)
│   │   └── formatting.ts            # Date/time formatting, level/status colors, track lookups
│   │
│   ├── components/
│   │   ├── index.ts                 # Re-exports
│   │   ├── Avatar.tsx               # Circular avatar with initials + status dot
│   │   ├── BackButton.tsx           # "← Back" button
│   │   ├── Badge.tsx                # Pill badge for levels/tracks
│   │   ├── Card.tsx                 # Themed card container
│   │   ├── ErrorBoundary.tsx        # Class-based error boundary
│   │   └── ScreenHeader.tsx         # Header with back, title, right action
│   │
│   ├── navigation/
│   │   ├── index.ts                 # Re-exports
│   │   ├── RootNavigator.tsx        # Conditional onboarding vs main stack
│   │   ├── OnboardingNavigator.tsx  # 5-step onboarding stack
│   │   └── TabNavigator.tsx         # 5-tab bottom navigator
│   │
│   └── screens/
│       ├── onboarding/
│       │   ├── SplashScreen.tsx     # Animated logo + tagline, auto-advance
│       │   ├── OnboardingCarousel.tsx # 3-slide carousel with dots
│       │   ├── SignUpScreen.tsx     # Name, email, password, category selection
│       │   ├── TrackSelectionScreen.tsx # Multi-select tracks by category
│       │   └── ProfileSetupScreen.tsx # Avatar, name, bio
│       │
│       ├── home/
│       │   └── HomeScreen.tsx       # Dashboard: greeting, level, pinned posts, quick actions
│       │
│       ├── tracks/
│       │   ├── TracksScreen.tsx     # All services list with member/resource/course counts
│       │   └── TrackDetailScreen.tsx # Tabs: Resources, Courses, Members
│       │
│       ├── feed/
│       │   ├── FeedScreen.tsx       # Filtered posts, create post modal, FAB
│       │   └── PostDetailScreen.tsx # Full post, comments, comment input
│       │
│       ├── messages/
│       │   ├── MessagesScreen.tsx   # Conversation list with unread badges
│       │   └── ChatScreen.tsx       # Real-time chat with date grouping
│       │
│       ├── profile/
│       │   ├── ProfileScreen.tsx    # Own profile: portfolio, skills, stats
│       │   ├── MemberProfileScreen.tsx # Other's profile: send message, tag in project
│       │   └── SettingsScreen.tsx   # Theme toggle, notification prefs, logout, app info
│       │
│       └── courses/
│           └── CourseManagementScreen.tsx # Course list, create/edit/delete, track filters
```

## Appendix B: Quick Start for Phase 1

### Backend Setup (Day 1)

```bash
# Create backend directory
mkdir backend && cd backend
npm init -y
npm install hono prisma @prisma/client @hono/jwt @hono/cors zod
npm install -D typescript @types/node tsx

# Initialize Prisma with PostgreSQL
npx prisma init

# schema.prisma → add all tables from Section 3
npx prisma migrate dev --name init

# Create server entry
cat > src/index.ts << 'EOF'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { authRoutes } from './routes/auth'
import { userRoutes } from './routes/users'

const app = new Hono()

app.use('/api/*', cors())
app.route('/api/v1/auth', authRoutes)
app.route('/api/v1/users', userRoutes)

export default app
EOF
```

### Frontend Changes (Same Day)

```bash
# Install new dependencies
npx expo install @tanstack/react-query axios expo-secure-store

# Create service layer
mkdir -p src/services src/hooks

# src/services/api.ts — Axios instance
# src/services/auth.ts — Auth functions
# src/hooks/useAuth.ts — Auth query hook
```

---

> **Document Version**: 1.1  
> **Last Updated**: 2026-05-30  
> **Author**: Software Architect  
> **Status**: Backend complete (all phases), mobile service layer built. Remaining: wire mobile screens to API, deploy backend to Render, submit to app stores.
