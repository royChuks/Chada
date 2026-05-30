import { get, post, put, del } from './api';

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  moduleOrder: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  trackId: string | null;
  hostLink: string | null;
  author: { id: string; name: string };
  modules: CourseModule[];
  createdAt: string;
}

export const coursesApi = {
  getCourses: (trackId?: string, authorId?: string) => {
    const qs = new URLSearchParams();
    if (trackId) qs.set('trackId', trackId);
    if (authorId) qs.set('authorId', authorId);
    const q = qs.toString();
    return get<{ courses: Course[] }>(`/courses${q ? `?${q}` : ''}`);
  },

  getCourse: (id: string) => get<{ course: Course }>(`/courses/${id}`),

  createCourse: (data: {
    title: string;
    description?: string;
    trackId?: string;
    hostLink?: string;
  }) => post<{ course: Course }>('/courses', data),

  updateCourse: (id: string, data: Partial<{
    title: string;
    description: string;
    trackId: string;
    hostLink: string;
  }>) => put<{ course: Course }>(`/courses/${id}`, data),

  deleteCourse: (id: string) =>
    del<{ success: boolean }>(`/courses/${id}`),

  addModule: (courseId: string, data: {
    title: string;
    description?: string;
    moduleOrder?: number;
  }) => post<{ module: CourseModule }>(`/courses/${courseId}/modules`, data),

  updateModule: (moduleId: string, data: {
    title?: string;
    description?: string;
    moduleOrder?: number;
  }) => put<{ module: CourseModule }>(`/modules/${moduleId}`, data),

  deleteModule: (moduleId: string) =>
    del<{ success: boolean }>(`/modules/${moduleId}`),
};
