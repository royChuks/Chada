import { get, post, put, del } from './api';

export interface Post {
  id: string;
  title: string;
  body: string;
  type: string;
  trackId: string | null;
  pinned: boolean;
  author: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  likes: string[];
  likeCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  body: string;
  author: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  createdAt: string;
}

export interface CreatePostInput {
  title: string;
  body: string;
  type?: string;
  trackId?: string;
}

export const postsApi = {
  getPosts: (params?: {
    trackId?: string;
    type?: string;
    cursor?: string;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.trackId) qs.set('trackId', params.trackId);
    if (params?.type) qs.set('type', params.type);
    if (params?.cursor) qs.set('cursor', params.cursor);
    if (params?.limit) qs.set('limit', String(params.limit));
    const q = qs.toString();
    return get<{ posts: Post[]; nextCursor?: string }>(
      `/posts${q ? `?${q}` : ''}`,
    );
  },

  getPost: (id: string) =>
    get<{ post: Post & { comments: Comment[] } }>(`/posts/${id}`),

  createPost: (data: CreatePostInput) =>
    post<{ post: Post }>('/posts', data),

  updatePost: (id: string, data: Partial<CreatePostInput>) =>
    put<{ post: Post }>(`/posts/${id}`, data),

  deletePost: (id: string) =>
    del<{ success: boolean }>(`/posts/${id}`),

  toggleLike: (id: string) =>
    post<{ liked: boolean; likeCount: number }>(`/posts/${id}/like`),

  togglePin: (id: string) =>
    post<{ pinned: boolean }>(`/posts/${id}/pin`),

  getComments: (postId: string) =>
    get<{ comments: Comment[] }>(`/posts/${postId}/comments`),

  addComment: (postId: string, body: string) =>
    post<{ comment: Comment }>(`/posts/${postId}/comments`, { body }),

  deleteComment: (id: string) =>
    del<{ success: boolean }>(`/comments/${id}`),
};
