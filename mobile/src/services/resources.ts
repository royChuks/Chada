import { get, post, del } from './api';

export interface Resource {
  id: string;
  title: string;
  type: string;
  url: string;
  description: string;
  trackId: string;
  sharedBy: { id: string; name: string };
  createdAt: string;
}

export const resourcesApi = {
  getResources: (trackId?: string) =>
    get<{ resources: Resource[] }>(
      `/resources${trackId ? `?trackId=${trackId}` : ''}`,
    ),

  createResource: (data: {
    title: string;
    type: string;
    url: string;
    description?: string;
    trackId: string;
  }) => post<{ resource: Resource }>('/resources', data),

  deleteResource: (id: string) =>
    del<{ success: boolean }>(`/resources/${id}`),
};
