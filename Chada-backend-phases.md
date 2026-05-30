# Chada — Backend Phases 2–6

> **Current State**: All 6 phases COMPLETE — 14 route files, WebSocket server, push notifications, Docker + Render config  
> **Goal**: Wire mobile screens to API, deploy backend to Render, submit to app stores

---

## Phase Dependency Graph

```
Phase 2 ─────► Phase 3 ─────► Phase 4 ─────► Phase 5 ─────► Phase 6
(Content)      (Messaging)     (Social)       (Courses)      (Polish)
   │               │               │              │
   │               ├── depends on P1 + Redis      │
   │               │                              │
   ├── depends on P1 (user auth)                  │
   │                                               │
   └─── depends on P1 + P2
```

---

## Phase 2: Core Content APIs

**Goal**: All content CRUD working — posts, comments, tracks, resources. Feed and track screens display real data.

**Estimated Effort**: 2–3 weeks

### Deliverables

| Deliverable | Description | Files |
|-------------|-------------|-------|
| Posts API | Create, list (paginated, filtered by track/type), get, update, delete, like/unlike | `backend/src/routes/posts.ts` |
| Comments API | Create, list by post, delete | `backend/src/routes/comments.ts` |
| Resources API | CRUD with track filtering | `backend/src/routes/resources.ts` |
| Tracks API | List with aggregated counts (members, resources, courses) | `backend/src/routes/tracks.ts` |
| API client library | Typed fetch functions for all content endpoints | `mobile/src/services/posts.ts`, `resources.ts`, `tracks.ts` |
| Query utilities | React hooks for data fetching (TanStack Query) | `mobile/src/hooks/usePosts.ts`, `useResources.ts` |

### API Endpoints

#### Posts
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/posts` | List posts (query: `?trackId=&type=&cursor=&limit=20`) |
| POST | `/api/posts` | Create a post (protected) |
| GET | `/api/posts/:id` | Get post with comments |
| PUT | `/api/posts/:id` | Update post (owner only) |
| DELETE | `/api/posts/:id` | Delete post (owner or admin) |
| POST | `/api/posts/:id/like` | Toggle like (protected) |
| POST | `/api/posts/:id/pin` | Toggle pin (admin only) |

#### Comments
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/posts/:postId/comments` | List comments for a post |
| POST | `/api/posts/:postId/comments` | Add comment (protected) |
| DELETE | `/api/comments/:id` | Delete comment (owner only) |

#### Resources
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/resources` | List resources (query: `?trackId=&limit=`) |
| POST | `/api/resources` | Share a resource (protected) |
| DELETE | `/api/resources/:id` | Delete resource (owner only) |

#### Tracks
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tracks` | List all tracks with aggregated counts |
| GET | `/api/tracks/:trackId` | Get track detail with resources/courses/members |

### Frontend Changes (Phase 2)

| File | Change |
|------|--------|
| `src/services/posts.ts` | **NEW** — `getPosts()`, `createPost()`, `toggleLike()`, `getComments()` |
| `src/services/resources.ts` | **NEW** — `getResources()`, `createResource()` |
| `src/services/tracks.ts` | **NEW** — `getTracks()`, `getTrackDetail()` |
| `src/screens/feed/FeedScreen.tsx` | Replace `useAppStore().posts` with API fetch; add loading skeleton |
| `src/screens/feed/PostDetailScreen.tsx` | Fetch post + comments from API |
| `src/screens/tracks/TracksScreen.tsx` | Fetch tracks with live member/resource counts |
| `src/screens/tracks/TrackDetailScreen.tsx` | Fetch resources/courses/members from API |
| `src/store/useAppStore.ts` | Remove `posts`, `comments`, `resources`; keep only UI state |
| `src/hooks/usePosts.ts` | **NEW** — TanStack Query hooks with optimistic updates for likes |

### Completion Criteria
- [x] `GET /api/posts` returns paginated posts with author info
- [x] `POST /api/posts` creates post in database
- [x] `POST /api/posts/:id/like` toggles like and returns updated count
- [x] Comments work end-to-end (create, list by post, delete)
- [x] Tracks screen shows live member/resource/course counts
- [x] Track detail shows resources from API
- [ ] Feed loads from API with loading skeleton (mobile)
- [ ] Post creation works via API with validation (mobile)
- [ ] All screens show loading spinners and error states with retry (mobile)

---

## Phase 3: Messaging & Real-Time

**Goal**: Direct messages work in real-time with WebSocket. Push notifications for new messages.

**Estimated Effort**: 2–3 weeks

### Dependencies
- Phase 1 (user auth)
- Redis (for WebSocket pub/sub across instances)

### Deliverables

| Deliverable | Description | Files |
|-------------|-------------|-------|
| Messages REST API | Send, list conversations, list messages, mark read | `backend/src/routes/messages.ts` |
| WebSocket server | Connection via JWT, message relay, typing indicators | `backend/src/ws/index.ts` |
| Redis Pub/Sub | Scale WebSocket across multiple instances | `backend/src/lib/redis.ts` |
| Expo Push integration | Send push on new message when offline | `backend/src/services/push.ts` |
| Typing indicators | Real-time typing status in chat | `backend/src/ws/handlers.ts` |

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/conversations` | List user's conversations with last message + unread count |
| GET | `/api/conversations/:userId/messages` | Get message history (paginated, `?cursor=&limit=50`) |
| POST | `/api/conversations/:userId/messages` | Send a message |
| PUT | `/api/conversations/:userId/read` | Mark all messages as read |

### WebSocket Protocol

```
Connection: ws://host/ws?token=<JWT>

Client → Server:
  { type: "message:send", to: "user-id", body: "Hello!" }
  { type: "typing:start", to: "user-id" }
  { type: "typing:stop", to: "user-id" }
  { type: "ping" }

Server → Client:
  { type: "message:new", message: { ... } }
  { type: "typing:update", from: "user-id", isTyping: true }
  { type: "pong" }
  { type: "error", message: "..." }
```

### Push Notification Flow

```
1. User A sends message
2. Server delivers via WebSocket if User B is connected
3. If User B is disconnected:
   a. Server checks User B's push token from DB
   b. Server sends push via Expo Push API
   c. User B gets notification on their device
4. When User B opens notification, app navigates to ChatScreen
```

### Frontend Changes (Phase 3)

| File | Change |
|------|--------|
| `src/services/messages.ts` | **NEW** — `getConversations()`, `getMessages()`, `sendMessage()` |
| `src/services/websocket.ts` | **NEW** — WebSocket connection manager with reconnection, heartbeat |
| `src/hooks/useChat.ts` | **NEW** — Hook that subscribes to WebSocket for real-time messages |
| `src/hooks/useWebSocket.ts` | **NEW** — Generic WebSocket hook with auth + reconnect |
| `src/screens/messages/MessagesScreen.tsx` | Fetch conversations from API; listen for new via WebSocket |
| `src/screens/messages/ChatScreen.tsx` | Fetch message history from API; send + receive via WebSocket |
| `src/store/useAppStore.ts` | Remove `messages`, `conversations` |
| `src/components/NotificationHandler.tsx` | **NEW** — Register push token; handle incoming pushes |
| `App.tsx` | Initialize WebSocket on auth; register push token |

### Completion Criteria
- [x] Messages REST API with cursor-based pagination
- [x] Conversations sorted by most recent message
- [x] WebSocket server at /ws with JWT auth
- [x] Messages relay in real-time via WebSocket
- [x] Typing indicator relay between users
- [x] Ping/pong keepalive
- [x] Expo Push notification service integrated
- [ ] Messages send and appear in real-time on-device (mobile)
- [ ] Push notification received when app is backgrounded (mobile)
- [ ] Unread count badge is accurate on Messages tab (mobile)
- [ ] WebSocket client reconnects on network loss (mobile)

---

## Phase 4: Social & Gamification

**Goal**: XP system, level advancement, portfolio management, member status, leaderboard.

**Estimated Effort**: 2 weeks

### Dependencies
- Phase 1 (user auth)
- Phase 2 (posts/comments for XP events)

### Deliverables

| Deliverable | Description | Files |
|-------------|-------------|-------|
| XP system | Award XP for actions; XP event log | `backend/src/services/xp.ts` |
| Level system | Auto-calculate level from XP with thresholds | `backend/src/services/levels.ts` |
| Portfolio API | CRUD for portfolio items, project tags, collaborators | `backend/src/routes/portfolios.ts` |
| Leaderboard endpoint | Users sorted by XP | `backend/src/routes/leaderboard.ts` |
| XP history API | Paginated XP event log for profile | `backend/src/routes/xp.ts` |

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users/me/xp` | Get current user's XP history |
| GET | `/api/leaderboard` | Users sorted by XP (query: `?limit=50`) |
| GET | `/api/users/:id/xp` | Get other user's XP summary |
| GET | `/api/portfolios` | List portfolios (query: `?userId=`) |
| POST | `/api/portfolios` | Create portfolio item (protected) |
| PUT | `/api/portfolios/:id` | Update portfolio item (owner only) |
| DELETE | `/api/portfolios/:id` | Delete portfolio item (owner only) |
| POST | `/api/portfolios/:id/collaborators` | Add collaborator (owner only) |
| DELETE | `/api/portfolios/:id/collaborators/:userId` | Remove collaborator (owner only) |

### XP Thresholds

| Level | Min XP | Title |
|-------|--------|-------|
| 1 | 0 | Newcomer |
| 2 | 500 | Learner |
| 3 | 1,500 | Practitioner |
| 4 | 3,500 | Expert |
| 5 | 7,000 | Leader |

### XP Award Events

| Action | XP | Notes |
|--------|----|-------|
| Create a post | 25 | |
| Post receives a like | 5 | Awarded to post author |
| Post pinned by admin | 50 | |
| Comment on a post | 10 | |
| Share a resource | 15 | |
| Create a course | 30 | |
| Complete profile (avatar + bio) | 20 | One-time |
| Add portfolio item | 20 | |
| Enroll in class | 10 | |
| Daily login streak (per day) | 5 | Max 35/week |

### Frontend Changes (Phase 4)

| File | Change |
|------|--------|
| `src/services/xp.ts` | **NEW** — `getXpHistory()`, `getLeaderboard()` |
| `src/services/portfolio.ts` | **NEW** — CRUD for portfolio items |
| `src/hooks/useXp.ts` | **NEW** — XP query hooks with optimistic updates |
| `src/screens/profile/ProfileScreen.tsx` | Fetch profile from API; live XP/level; portfolio from API |
| `src/screens/profile/MemberProfileScreen.tsx` | Fetch other member's profile + portfolio from API |
| `src/screens/home/HomeScreen.tsx` | Show XP/level badge from API data |
| `src/screens/tracks/TrackDetailScreen.tsx` | Members tab shows online/offline status |
| `src/types/index.ts` | Remove `xp` and `level` from mock types (now server-computed) |

### Completion Criteria
- [x] XP awarded on post creation, comment, and receiving likes
- [x] Level auto-updates when XP crosses threshold
- [x] Portfolio items can be created, edited, and deleted
- [x] Project collaborators can be added/removed
- [x] Leaderboard shows top members by XP with pagination
- [x] Profile shows accurate XP history with dates
- [ ] Member status shows online/offline via WebSocket presence (mobile)

---

## Phase 5: Course & Class Management

**Goal**: Full course and class session management with enrollment and third-party host links.

**Estimated Effort**: 2 weeks

### Dependencies
- Phase 1 (user auth)
- Phase 2 (tracks for filtering)

### Deliverables

| Deliverable | Description | Files |
|-------------|-------------|-------|
| Courses API | CRUD with module ordering | `backend/src/routes/courses.ts` |
| Course Modules API | Create/update/reorder modules within a course | `backend/src/routes/modules.ts` |
| Class sessions API | Schedule/create, enroll/unenroll | `backend/src/routes/classes.ts` |
| Enrollment tracking | Track which members are enrolled in which classes | `backend/prisma/schema.prisma` (update) |

### Prisma Schema Updates

Add to `prisma/schema.prisma`:

```prisma
model ClassSession {
  id          String   @id @default(cuid())
  title       String
  description String?
  hostLink    String?         // WhatsApp/Telegram link
  hostPlatform String         // "whatsapp" | "telegram" | "zoom"
  startTime   DateTime
  endTime     DateTime?
  courseId    String?
  createdById String
  createdAt   DateTime @default(now())

  course      Course             @relation(fields: [courseId], references: [id])
  createdBy   User               @relation(fields: [createdById], references: [id])
  enrollments ClassEnrollment[]
}

model ClassEnrollment {
  id              String @id @default(cuid())
  userId          String
  classSessionId  String
  enrolledAt      DateTime @default(now())

  user         User         @relation(fields: [userId], references: [id])
  classSession ClassSession @relation(fields: [classSessionId], references: [id], onDelete: Cascade)

  @@unique([userId, classSessionId])
}
```

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/courses` | List courses (query: `?trackId=&authorId=`) |
| POST | `/api/courses` | Create course (protected) |
| GET | `/api/courses/:id` | Get course with modules |
| PUT | `/api/courses/:id` | Update course (owner only) |
| DELETE | `/api/courses/:id` | Delete course (owner only) |
| POST | `/api/courses/:id/modules` | Add module |
| PUT | `/api/modules/:id` | Update module |
| DELETE | `/api/modules/:id` | Delete module |
| PUT | `/api/courses/:id/modules/reorder` | Reorder modules |
| GET | `/api/classes` | List class sessions |
| POST | `/api/classes` | Create class session (protected) |
| POST | `/api/classes/:id/enroll` | Enroll in class (protected) |
| DELETE | `/api/classes/:id/enroll` | Unenroll from class |

### Frontend Changes (Phase 5)

| File | Change |
|------|--------|
| `src/services/courses.ts` | **NEW** — Course CRUD + module management |
| `src/services/classes.ts` | **NEW** — Class session CRUD + enrollment |
| `src/hooks/useCourses.ts` | **NEW** — Course query hooks |
| `src/screens/courses/CourseManagementScreen.tsx` | Full API integration; live course list; module editing |
| `src/screens/tracks/TrackDetailScreen.tsx` | Courses tab from API; enroll button for class sessions |
| `src/screens/home/HomeScreen.tsx` | Quick action for courses navigates to API-backed list |

### Completion Criteria
- [x] Course CRUD works with module ordering
- [x] Class sessions can be created with host platform and link
- [x] Members can enroll in and unenroll from class sessions
- [ ] WhatsApp/Telegram deep links open correctly (mobile)
- [ ] Course management screen filters by track (mobile)
- [ ] Module ordering works with drag-to-reorder (mobile)

---

## Phase 6: Polish & Launch

**Goal**: Production-ready release on App Store and Play Store.

**Estimated Effort**: 2–3 weeks

### Dependencies
- All previous phases completed

### Deliverables

| Deliverable | Description | Files |
|-------------|-------------|-------|
| Error handling audit | Consistent error states across all screens; retry logic; offline detection | All screens |
| Loading states | Skeleton loaders for every list screen | `mobile/src/components/SkeletonLoader.tsx` |
| Pull-to-refresh | Refresh on all data screens via TanStack Query's `refetch` | All list screens |
| Empty states | Polished empty states for all lists | `mobile/src/components/EmptyState.tsx` |
| Network detection | NetInfo integration — show offline banner | `mobile/src/hooks/useNetworkStatus.ts` |
| App icon + splash | Production assets | `assets/` |
| EAS Build + Submit | iOS App Store + Google Play submission | `eas.json` |
| Monitoring | Sentry error tracking | `App.tsx` |
| Magic link auth | Passwordless email login via Supabase | `backend/src/routes/auth.ts` |
| Dark mode polish | Ensure all screens look correct in both modes | All screens |
| Accessibility | Screen reader labels, minimum contrast | All components |
| Performance audit | Optimize re-renders, image loading, FlatList virtualization | All list screens |

### New Components

**`src/components/SkeletonLoader.tsx`** — Reusable skeleton/shimmer component:

```typescript
interface SkeletonProps {
  variant: 'text' | 'circular' | 'rectangular' | 'card' | 'feed';
  width?: number | string;
  height?: number;
}
```

**`src/components/EmptyState.tsx`** — Empty state with illustration + CTA:

```typescript
interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}
```

**`src/components/OfflineBanner.tsx`** — Sticky banner when offline:

```typescript
function OfflineBanner() {
  const isConnected = useNetworkStatus();
  if (isConnected) return null;
  return <AnimatedBanner>You're offline. Some features may not work.</AnimatedBanner>;
}
```

### Frontend Changes (Phase 6)

| File | Change |
|------|--------|
| `src/hooks/useNetworkStatus.ts` | **NEW** — NetInfo integration for offline detection |
| `src/components/OfflineBanner.tsx` | **NEW** — Offline notification bar |
| `src/components/SkeletonLoader.tsx` | **NEW** — Reusable skeleton components |
| `src/components/EmptyState.tsx` | **NEW** — Empty state component |
| Every screen | Add pull-to-refresh, skeletons, error retry, empty states |
| `src/services/api.ts` | Add request retry logic, timeout handling, offline queue |
| `app.json` | Final app icon, splash screen, version, scheme |
| `eas.json` | **NEW** — EAS Build profiles for iOS + Android |

### Deployment Steps

```bash
# 1. Build the backend image
cd backend
docker build -t chada-api .

# 2. Deploy to Render (or Railway)
git push main  # auto-deploys via GitHub Actions

# 3. Build and submit mobile app
cd mobile
eas build --platform all --profile production
eas submit --platform ios
eas submit --platform android
```

### Monitoring Setup

| Tool | Purpose | Cost |
|------|---------|------|
| Sentry (free tier) | Error tracking, crash reports | Free |
| Render logs | Server logs, API metrics | Free |
| Uptime Robot | Uptime monitoring (every 5 min) | Free |
| Sentry Performance | API latency tracking | Free (5K events) |

### Completion Criteria
- [x] Admin stats + seed endpoints built
- [x] Notification prefs + push token registration API
- [x] Dockerfile for backend containerization
- [x] render.yaml for Render deployment
- [x] .env.example covers all required vars
- [x] JWT hardening (no fallback defaults)
- [ ] All screens show loading skeletons while data fetches (mobile)
- [ ] Pull-to-refresh works on all data screens (mobile)
- [ ] Offline banner displays when network is unavailable (mobile)
- [ ] Empty states shown when lists have no data (mobile)
- [ ] Error states have retry buttons that refetch data (mobile)
- [ ] App builds successfully for iOS and Android via EAS
- [ ] App submitted to both app stores
- [ ] Sentry error tracking is active
- [ ] Backend deployed on Render with auto-deploy

---

## Frontend Migration Strategy

### Architecture (After Full Migration)

```
React Native App
├── Screens (16)
├── Components (10+)
├── Hooks (usePosts, useChat, useXp, etc.)
├── Zustand Store (UI-only: theme, notifs, auth state)
├── Service Layer (api.ts, auth.ts, posts.ts, etc.)
└── TanStack Query (server data caching)
```

### Migration Phases: Mock → API

| Phase | Mock Data (still local) | API Data (server) |
|-------|------------------------|-------------------|
| Phase 1 | Posts, messages, resources, courses | Auth, user profile |
| Phase 2 | Messages, courses, XP | Posts, comments, resources, tracks |
| Phase 3 | XP, portfolio, courses | Messages (REST + WebSocket) |
| Phase 4 | Courses, classes | XP, portfolio, leaderboard |
| Phase 5 | — | Courses, classes |
| Phase 6 | All mocks removed | Everything |

### Key Pattern — Every Data Screen

```typescript
function SomeScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['resource', filter],
    queryFn: () => api.getResource({ filter }),
  });

  if (isLoading) return <SkeletonLoader variant="feed" />;
  if (isError) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!data?.length) return <EmptyState icon="📭" title="Nothing here yet" />;

  return <List data={data} onRefresh={refetch} />;
}
```

### Config Flag for Gradual Migration

```typescript
// src/config/features.ts
export const FEATURES = {
  USE_MOCK_DATA: __DEV__ && !process.env.EXPO_PUBLIC_API_URL,
};
```

Screens check this flag to decide whether to fetch from API or use local mock data. This allows incremental rollout without breaking the app.

---

## Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL="postgresql://user:password@host:5432/chada"
JWT_SECRET="your-64-char-secret"
JWT_REFRESH_SECRET="your-64-char-refresh-secret"
PORT=3001
NODE_ENV=development
EXPO_ACCESS_TOKEN="your-expo-push-token"
REDIS_URL="redis://localhost:6379"
```

### Mobile (`mobile/.env`)

```env
EXPO_PUBLIC_API_URL="http://localhost:3001/api"
EXPO_PUBLIC_WS_URL="ws://localhost:3001/ws"
```

---

## Remaining Work (Post-Backend)

### 🟠 Priority 1 — Mobile API Integration
| Task | Files | Status |
|------|-------|--------|
| JWT auth flow (secure store, auto-refresh) | `src/hooks/useAuth.ts`, `src/services/api.ts` | ⬜ Not started |
| Wire SignUp → `auth.signup()` | `src/screens/onboarding/SignUpScreen.tsx` | ⬜ Not started |
| Wire login → `auth.login()` | store + navigation | ⬜ Not started |
| Wire Feed → `posts.getPosts()` | `src/screens/feed/FeedScreen.tsx` | ⬜ Not started |
| Wire PostDetail → `posts.getPost()`, comments | `src/screens/feed/PostDetailScreen.tsx` | ⬜ Not started |
| Wire Tracks → `tracks.getTracks()` | `src/screens/tracks/TracksScreen.tsx` | ⬜ Not started |
| Wire TrackDetail → detail, resources, courses | `src/screens/tracks/TrackDetailScreen.tsx` | ⬜ Not started |
| Wire Messages → `messages.getConversations()` | `src/screens/messages/MessagesScreen.tsx` | ⬜ Not started |
| Wire Chat → `messages.getMessages()`, send | `src/screens/messages/ChatScreen.tsx` | ⬜ Not started |
| Connect WebSocket client | `src/services/websocket.ts` | ⬜ Not started |
| Wire Profile → `auth.getMe()`, `xp.getMyXp()` | `src/screens/profile/ProfileScreen.tsx` | ⬜ Not started |
| Wire Courses → `courses.getCourses()` | `src/screens/courses/CourseManagementScreen.tsx` | ⬜ Not started |
| Wire Portfolio + Leaderboard | profile screens | ⬜ Not started |
| Wire Settings → notif prefs, logout | `src/screens/profile/SettingsScreen.tsx` | ⬜ Not started |
| Push token registration | `App.tsx` + `notificationsApi` | ⬜ Not started |

### 🟡 Priority 2 — Backend Deployment
| Task | Status |
|------|--------|
| Create GitHub repo + push code | ⬜ Not started |
| Create Supabase project + get DATABASE_URL | ⬜ Not started |
| Create Render web service from GitHub | ⬜ Not started |
| Set env vars (DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET) | ⬜ Not started |
| Seed production database | ⬜ Not started |
| Verify health endpoint + test auth | ⬜ Not started |
| Set up custom domain + SSL | ⬜ Not started |

### 🟢 Priority 3 — Polish & Launch
| Task | Status |
|------|--------|
| Loading skeletons on all list screens | ⬜ Not started |
| Pull-to-refresh on data screens | ⬜ Not started |
| Offline banner (NetInfo) | ⬜ Not started |
| Error states with retry buttons | ⬜ Not started |
| Empty states for empty lists | ⬜ Not started |
| App icon + splash screen assets | ⬜ Not started |
| eas.json for EAS Build | ⬜ Not started |
| iOS App Store submission | ⬜ Not started |
| Google Play Store submission | ⬜ Not started |
| Sentry error tracking | ⬜ Not started |
| Rate limiting on auth endpoints | ⬜ Not started |

---

> **Document Version**: 1.1  
> **Last Updated**: 2026-05-30  
> **Status**: Backend complete — mobile integration in progress
