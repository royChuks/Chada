import 'dotenv/config'
import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import type { IncomingMessage } from 'http'
import { WebSocketServer } from 'ws'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import type { ServerMessage, MessagePayload } from './ws'
import { auth } from './routes/auth'
import { users } from './routes/users'
import { posts } from './routes/posts'
import { comments } from './routes/comments'
import { resources } from './routes/resources'
import { tracks } from './routes/tracks'
import { messages } from './routes/messages'
import { authMiddleware } from './middleware/auth'
import { prisma } from './lib/prisma'
import { sendPushNotification } from './services/push'
import { JWT_SECRET } from './middleware/auth'
import { awardXp } from './services/xp'
import { xp } from './routes/xp'
import { leaderboard } from './routes/leaderboard'
import { portfolios } from './routes/portfolios'
import { courses } from './routes/courses'
import { classes } from './routes/classes'
import { admin } from './routes/admin'
import { notifications } from './routes/notifications'

const app = new Hono<{ Variables: { userId: string } }>()

app.use('/*', cors())
app.use('*', logger())

app.get('/health', (c) => c.json({ status: 'ok', service: 'chada-api', version: '1.0.0' }))

app.route('/api/auth', auth)
app.route('/api/users', users)
app.route('/api/posts', posts)
app.route('/api/comments', comments)
app.route('/api/resources', resources)
app.route('/api/tracks', tracks)
app.route('/api/conversations', messages)
app.route('/api/xp', xp)
app.route('/api/leaderboard', leaderboard)
app.route('/api/portfolios', portfolios)
app.route('/api/courses', courses)
app.route('/api/classes', classes)
app.route('/api/admin', admin)
app.route('/api/notifications', notifications)

app.onError((err, c) => {
  console.error('Unhandled error:', err)
  return c.json({ error: 'Internal server error' }, 500)
})

app.notFound((c) => c.json({ error: 'Route not found' }, 404))

const port = parseInt(process.env.PORT || '3001', 10)

// Use the Hono Node server directly. The underlying server emits 'upgrade'.
const server = serve({ fetch: app.fetch, port })

// Mount a WebSocket server on the same instance; /ws is the intended entry.
server.on('upgrade', async (req: IncomingMessage, socket: any, head: Buffer) => {
const url = new URL(req.url ?? '/ws', 'http://localhost')
if (url.pathname !== '/ws') {
try { socket.write('HTTP/1.1 404 Not Found\r\n\r\n') } catch {}
try { socket.destroy() } catch {}
return
}

const wss = new WebSocketServer({ noServer: true })

wss.handleUpgrade(req, socket, head, (ws: any) => {
// Validate token synchronously before emitting connection
const params = new URLSearchParams(url.search)
const token = params.get('token')
if (!token) {
try { ws.close(1008, 'Missing token') } catch {}
try { ws.close(1008, 'Missing token') } catch {}
return
}

let userId: string | undefined
try {
const payload = jwt.verify(token, JWT_SECRET()) as { sub: string }
userId = payload.sub
} catch {
try { ws.close(1008, 'Invalid or expired token') } catch {}
return
}

if (!userId) return

wss.emit('connection', ws, req)
handleWSClient(ws, req, userId)
})
})

function handleWSClient(ws: any, _req: IncomingMessage, userId: string) {
  ws.isAlive = true

  ws.on('message', async (raw: Buffer) => {
    try {
      const text = raw.toString('utf-8')
      const data = JSON.parse(text)
      const parsed = clientSchema.parse(data)

      switch (parsed.type) {
        case 'message:send': {
          if (parsed.to === userId) {
            ws.send(JSON.stringify({ type: 'error', message: 'Cannot message yourself' }))
            return
          }
          const message = await prisma.message.create({
            data: { body: parsed.body, senderId: userId, receiverId: parsed.to },
            select: {
              id: true,
              body: true,
              senderId: true,
              receiverId: true,
              read: true,
              createdAt: true,
              sender: { select: { id: true, name: true, avatarUrl: true } },
              receiver: { select: { id: true, name: true, avatarUrl: true } },
            },
          } as any)

const messageAny = message as any
const payload = {
  id: messageAny.id,
  body: messageAny.body,
  senderId: messageAny.senderId,
  receiverId: messageAny.receiverId,
  read: messageAny.read,
  createdAt: messageAny.createdAt.toISOString(),
  sender: messageAny.sender,
  receiver: messageAny.receiver,
}

          sendTo(userId, { type: 'message:new', message: payload })
          sendTo(parsed.to, { type: 'message:new', message: payload })

          const recipientConns = connectedUsers.get(parsed.to)
          const isRecipientOnline = recipientConns && recipientConns.size > 0

          if (!isRecipientOnline) {
            const result = await sendPushNotification(null, 'New message', parsed.body.slice(0, 200), {
              conversationUserId: parsed.to,
              messageId: message.id,
            })
            if (!result.ok && result.reason !== 'no_token_skipped') {
              console.warn('Push failed:', result.reason)
            }
          }
          break
        }

        case 'typing:start': {
          sendTo(parsed.to, { type: 'typing', from: userId, isTyping: true })
          break
        }
        case 'typing:stop': {
          sendTo(parsed.to, { type: 'typing', from: userId, isTyping: false })
          break
        }
        case 'ping': {
          ws.send(JSON.stringify({ type: 'pong' }))
          break
        }
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }))
      } else {
        console.error('WS handler error:', err)
        ws.send(JSON.stringify({ type: 'error', message: 'Internal WS error' }))
      }
    }
  })

  ws.on('close', () => {
    const set = connectedUsers.get(userId)
    if (!set) return
    set.delete(ws)
    if (set.size === 0) connectedUsers.delete(userId)
  })

  ws.on('error', (err: unknown) => {
    console.error('Socket error for user', userId, err)
    const set = connectedUsers.get(userId)
    if (set) {
      set.delete(ws)
      if (set.size === 0) connectedUsers.delete(userId)
    }
  })
}

// ── WS plumbing ──
type WSMsg =
| { type: 'reconnect:token'; token: string }
| { type: 'message:new'; message: MessagePayload }
| { type: 'message:read'; messageId: string; conversationWith: string }
| { type: 'typing'; from: string; isTyping: boolean }
| { type: 'pong' }
| { type: 'error'; message: string }
| { type: 'reconnect'; token: string }

const connectedUsers = new Map<string, Set<any>>()

function sendTo(userId: string, data: WSMsg) {
  const set = connectedUsers.get(userId)
  if (!set) return
  const payload = JSON.stringify(data)
  for (const ws of set) {
    try {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(payload)
      }
    } catch {
      // Ignore failed writes.
    }
  }
}

const clientSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('message:send'), to: z.string().min(1), body: z.string().min(1).max(5000) }),
  z.object({ type: z.literal('typing:start'), to: z.string().min(1) }),
  z.object({ type: z.literal('typing:stop'), to: z.string().min(1) }),
  z.object({ type: z.literal('ping') }),
])

console.log(`⚡ Chada API running on http://localhost:${port}`)
console.log(` Health check: http://localhost:${port}/health`)
console.log(`🔌 WebSocket: ws://localhost:${port}/ws?token=<JWT>`)
