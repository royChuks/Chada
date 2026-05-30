import { get } from './api';

export interface XpEvent {
  id: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface XpSummary {
  xp: number;
  level: number;
  events: XpEvent[];
  nextCursor?: string;
}

export const xpApi = {
  getMyXp: (cursor?: string, limit = 20) => {
    const qs = new URLSearchParams({ limit: String(limit) });
    if (cursor) qs.set('cursor', cursor);
    return get<XpSummary>(`/xp/me?${qs}`);
  },

  getUserXp: (userId: string) =>
    get<{ xp: number; level: number }>(`/xp/${userId}`),

  getLeaderboard: (limit = 20) =>
    get<{ users: { id: string; name: string; avatarUrl: string | null; xp: number; level: number }[] }>(
      `/leaderboard?limit=${limit}`,
    ),
};
