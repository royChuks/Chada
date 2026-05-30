import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { sendPushNotification } from '../services/push'
import { prisma } from '../lib/prisma'
import { JWT_SECRET } from '../middleware/auth'
import type { WebSocket } from 'ws'

// ──────────────────────────────────────────────
// Shared runtime state (process memory; scale via Redis pub/sub)
// ──────────────────────────────────────────────
export const connectedUsers = new Map<string, Set<WebSocket>>()

// ──────────────────────────────────────────────
// Payload types
// ──────────────────────────────────────────────

export type ServerMessage =
  | { type: 'conversation:list'; conversations: any[] }
  | { type: 'message:new'; message: MessagePayload }
  | { type: 'message:read'; messageId: string; conversationWith: string }
  | { type: 'typing'; from: string; isTyping: boolean }
  | { type: 'pong' }
  | { type: 'error'; message: string }
  | { type: 'reconnect:token'; token: string }

export type ClientMessage =
  | { type: 'conversation:list' }
  | { type: 'message:send'; to: string; body: string }
  | { type: 'typing:start'; to: string }
  | { type: 'typing:stop'; to: string }
  | { type: 'ping' }
  | { type: 'reconnect'; token: string }

export type MessagePayload = {
  id: string
  body: string
  senderId: string
  receiverId: string
  read: boolean
  createdAt: string
  sender: { id: string; name: string; avatarUrl: string | null }
  receiver: { id: string; name: string; avatarUrl: string | null }
}
