import { get } from './api';

export interface Track {
  id: string;
  name: string;
  description: string;
  icon: string;
  memberCount: number;
  postCount: number;
  resourceCount: number;
}

export interface TrackDetail extends Track {
  members: { id: string; name: string; avatarUrl: string | null; level: number }[];
  resources: { id: string; title: string; type: string }[];
}

export const tracksApi = {
  getTracks: () => get<{ tracks: Track[] }>('/tracks'),

  getTrackDetail: (trackId: string) =>
    get<{ track: TrackDetail }>(`/tracks/${trackId}`),
};
