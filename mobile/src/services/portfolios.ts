import { get, post, put, del } from './api';

export interface Collaborator {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface Portfolio {
  id: string;
  title: string;
  description: string;
  skills: string[];
  projectUrl: string | null;
  imageUrl: string | null;
  user: { id: string; name: string; avatarUrl: string | null };
  collaborators: Collaborator[];
  createdAt: string;
}

export const portfoliosApi = {
  getPortfolios: (userId?: string) => {
    const qs = userId ? `?userId=${userId}` : '';
    return get<{ portfolios: Portfolio[] }>(`/portfolios${qs}`);
  },

  createPortfolio: (data: {
    title: string;
    description?: string;
    skills?: string[];
    projectUrl?: string;
    imageUrl?: string;
  }) => post<{ portfolio: Portfolio }>('/portfolios', data),

  updatePortfolio: (id: string, data: Partial<{
    title: string;
    description: string;
    skills: string[];
    projectUrl: string;
  }>) => put<{ portfolio: Portfolio }>(`/portfolios/${id}`, data),

  deletePortfolio: (id: string) =>
    del<{ success: boolean }>(`/portfolios/${id}`),

  addCollaborator: (portfolioId: string, userId: string) =>
    post<{ collaborator: Collaborator }>(
      `/portfolios/${portfolioId}/collaborators`,
      { userId },
    ),

  removeCollaborator: (portfolioId: string, userId: string) =>
    del<{ removed: boolean }>(
      `/portfolios/${portfolioId}/collaborators/${userId}`,
    ),
};
