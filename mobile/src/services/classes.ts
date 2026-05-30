import { get, post, put, del } from './api';

export interface ClassSession {
  id: string;
  title: string;
  description: string;
  trackId: string;
  hostPlatform: string;
  hostLink: string;
  scheduledAt: string;
  duration: number;
  instructor: { id: string; name: string };
  enrolledCount: number;
  isEnrolled: boolean;
  createdAt: string;
}

export const classesApi = {
  getClasses: (trackId?: string, upcoming = true) => {
    const qs = new URLSearchParams({ upcoming: String(upcoming) });
    if (trackId) qs.set('trackId', trackId);
    return get<{ sessions: ClassSession[] }>(`/classes?${qs}`);
  },

  getClass: (id: string) =>
    get<{ session: ClassSession }>(`/classes/${id}`),

  createClass: (data: {
    title: string;
    description?: string;
    trackId: string;
    hostPlatform: string;
    hostLink: string;
    scheduledAt: string;
    duration?: number;
  }) => post<{ session: ClassSession }>('/classes', data),

  updateClass: (id: string, data: Partial<{
    title: string;
    description: string;
    scheduledAt: string;
    duration: number;
  }>) => put<{ session: ClassSession }>(`/classes/${id}`, data),

  deleteClass: (id: string) =>
    del<{ success: boolean }>(`/classes/${id}`),

  enroll: (id: string) =>
    post<{ enrolled: boolean }>(`/classes/${id}/enroll`, {}),

  unenroll: (id: string) =>
    del<{ unenrolled: boolean }>(`/classes/${id}/enroll`),
};
