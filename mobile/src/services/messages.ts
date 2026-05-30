import { get, post, put } from './api';

export interface Conversation {
  partner: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  lastMessage: {
    id: string;
    body: string;
    senderId: string;
    createdAt: string;
  } | null;
  unreadCount: number;
}

export interface Message {
  id: string;
  body: string;
  senderId: string;
  receiverId: string;
  read: boolean;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  receiver: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
}

export const messagesApi = {
  getConversations: () =>
    get<{ conversations: Conversation[] }>('/conversations'),

  getMessages: (userId: string, cursor?: string, limit = 50) => {
    const qs = new URLSearchParams({ limit: String(limit) });
    if (cursor) qs.set('cursor', cursor);
    return get<{ messages: Message[]; nextCursor?: string }>(
      `/conversations/${userId}/messages?${qs}`,
    );
  },

  sendMessage: (receiverId: string, body: string) =>
    post<{ message: Message }>(`/conversations/${receiverId}/messages`, { body }),

  markRead: (userId: string) =>
    put<{ count: number }>(`/conversations/${userId}/read`, {}),
};
