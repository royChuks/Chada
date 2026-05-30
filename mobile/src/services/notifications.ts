import { get, put, post, del } from './api';

export interface NotificationPrefs {
  techEnabled: boolean;
  moneyEnabled: boolean;
}

export const notificationsApi = {
  getPrefs: () =>
    get<{ prefs: NotificationPrefs }>('/notifications/prefs'),

  updatePrefs: (data: Partial<NotificationPrefs>) =>
    put<{ prefs: NotificationPrefs }>('/notifications/prefs', data),

  registerPushToken: (token: string) =>
    post<{ success: boolean }>('/notifications/push-token', { pushToken: token }),

  unregisterPushToken: () =>
    del<{ success: boolean }>('/notifications/push-token'),
};
