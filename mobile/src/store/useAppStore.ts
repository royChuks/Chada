/**
 * Chada — Global App Store (Zustand)
 * Comprehensive state management with mock data
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Member, Post, Message, Conversation, Resource, Course, TrackId, PostType, ServiceCategory } from '../types';
import {
  MOCK_MEMBERS,
  MOCK_POSTS,
  MOCK_CONVERSATIONS,
  MOCK_MESSAGES,
  MOCK_RESOURCES,
  MOCK_COURSES,
} from '../utils/mockData';

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

interface AppState {
  // Auth
  currentUserId: string | null;
  setCurrentUser: (id: string) => void;
  logout: () => void;

  // Theme
  isDarkMode: boolean;
  toggleTheme: () => void;

  // Notification preferences (per-category toggles)
  notificationPrefs: Record<'tech' | 'money', boolean>;
  toggleNotification: (category: 'tech' | 'money') => void;

  // Onboarding
  hasCompletedOnboarding: boolean;
  setOnboardingComplete: () => void;
  onbName: string;
  onbEmail: string;
  onbPassword: string;
  onbSelectedCategories: ServiceCategory[];
  onbSelectedTracks: TrackId[];
  onbBio: string;
  onbAvatar: string | null;
  setOnbName: (name: string) => void;
  setOnbEmail: (email: string) => void;
  setOnbPassword: (password: string) => void;
  setOnbSelectedCategories: (categories: ServiceCategory[]) => void;
  setOnbSelectedTracks: (tracks: TrackId[]) => void;
  setOnbBio: (bio: string) => void;
  setOnbAvatar: (avatar: string | null) => void;
  clearOnboardingData: () => void;

  // Users/Members
  members: Member[];
  getMember: (id: string) => Member | undefined;
  updateProfile: (id: string, updates: Partial<Pick<Member, 'name' | 'bio' | 'avatar' | 'tracks'>>) => void;

  // Posts
  posts: Post[];
  addPost: (post: Omit<Post, 'id' | 'createdAt'>) => void;
  toggleLike: (postId: string, userId: string) => void;
  getPostsByTrack: (trackId: TrackId | null) => Post[];

  // Comments
  comments: Record<string, PostComment[]>;
  addComment: (postId: string, authorId: string, body: string) => void;
  getPostComments: (postId: string) => PostComment[];

  // Messages
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  sendMessage: (receiverId: string, body: string) => void;
  getConversationMessages: (memberId: string) => Message[];

  // Resources
  resources: Resource[];
  getResourcesByTrack: (trackId: TrackId) => Resource[];

  // Courses
  courses: Course[];
  getCoursesByTrack: (trackId: TrackId) => Course[];
  addCourse: (course: Omit<Course, 'id' | 'createdAt'>) => void;
  deleteCourse: (courseId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ── Auth ──
      currentUserId: null,
      setCurrentUser: (id) => set({ currentUserId: id }),
      logout: () => set({ currentUserId: null, hasCompletedOnboarding: false }),

      // ── Theme (dark default) ──
      isDarkMode: true,
      toggleTheme: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

      // ── Notifications ──
      notificationPrefs: {
        tech: true,
        money: true,
      },
      toggleNotification: (category) =>
        set((state) => ({
          notificationPrefs: {
            ...state.notificationPrefs,
            [category]: !state.notificationPrefs[category],
          },
        })),

      // ── Onboarding ──
      hasCompletedOnboarding: false,
      setOnboardingComplete: () => set({ hasCompletedOnboarding: true }),
      onbName: '',
      onbEmail: '',
      onbPassword: '',
      onbSelectedCategories: [] as ServiceCategory[],
      onbSelectedTracks: [] as TrackId[],
      onbBio: '',
      onbAvatar: null as string | null,
      setOnbName: (name) => set({ onbName: name }),
      setOnbEmail: (email) => set({ onbEmail: email }),
      setOnbPassword: (password) => set({ onbPassword: password }),
      setOnbSelectedCategories: (categories) => set({ onbSelectedCategories: categories }),
      setOnbSelectedTracks: (tracks) => set({ onbSelectedTracks: tracks }),
      setOnbBio: (bio) => set({ onbBio: bio }),
      setOnbAvatar: (avatar) => set({ onbAvatar: avatar }),
      clearOnboardingData: () =>
        set({
          onbName: '',
          onbEmail: '',
          onbPassword: '',
          onbSelectedCategories: [],
          onbSelectedTracks: [],
          onbBio: '',
          onbAvatar: null,
        }),

      // ── Members ──
      members: MOCK_MEMBERS,
      getMember: (id) => get().members.find((m) => m.id === id),
      updateProfile: (id, updates) =>
        set((state) => ({
          members: state.members.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        })),

      // ── Posts ──
      posts: MOCK_POSTS,
      addPost: (post) =>
        set((state) => ({
          posts: [
            {
              ...post,
              id: `post-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.posts,
          ],
        })),
      toggleLike: (postId, userId) =>
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id !== postId) return p;
            const liked = p.likes.includes(userId);
            return {
              ...p,
              likes: liked ? p.likes.filter((id) => id !== userId) : [...p.likes, userId],
            };
          }),
        })),
      getPostsByTrack: (trackId) => {
        const posts = get().posts;
        if (trackId === null) return posts;
        return posts.filter((p) => p.trackId === trackId || p.trackId === null);
      },

      // ── Comments ──
      comments: {} as Record<string, PostComment[]>,
      addComment: (postId, authorId, body) =>
        set((state) => {
          const newComment: PostComment = {
            id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            postId,
            authorId,
            body,
            createdAt: new Date().toISOString(),
          };
          const existing = state.comments[postId] || [];
          return {
            comments: {
              ...state.comments,
              [postId]: [...existing, newComment],
            },
          };
        }),
      getPostComments: (postId) => get().comments[postId] || [],

      // ── Messages ──
      conversations: MOCK_CONVERSATIONS,
      messages: MOCK_MESSAGES,
      sendMessage: (receiverId, body) =>
        set((state) => {
          const currentUserId = state.currentUserId || 'user-1';
          const newMessage: Message = {
            id: `msg-${Date.now()}`,
            senderId: currentUserId,
            receiverId,
            body,
            read: false,
            createdAt: new Date().toISOString(),
          };

          // Update messages
          const existing = state.messages[receiverId] || [];
          const updatedMessages = {
            ...state.messages,
            [receiverId]: [...existing, newMessage],
          };

          // Update or create conversation
          const existingConv = state.conversations.find((c) => c.memberId === receiverId);
          let updatedConversations: Conversation[];
          if (existingConv) {
            updatedConversations = state.conversations.map((c) =>
              c.memberId === receiverId ? { ...c, lastMessage: newMessage, unreadCount: 0 } : c
            );
          } else {
            updatedConversations = [
              { memberId: receiverId, lastMessage: newMessage, unreadCount: 0 },
              ...state.conversations,
            ];
          }

          return {
            messages: updatedMessages,
            conversations: updatedConversations,
          };
        }),
      getConversationMessages: (memberId) => get().messages[memberId] || [],

      // ── Resources ──
      resources: MOCK_RESOURCES,
      getResourcesByTrack: (trackId) => get().resources.filter((r) => r.trackId === trackId),

      // ── Courses ──
      courses: MOCK_COURSES,
      getCoursesByTrack: (trackId) => get().courses.filter((c) => c.trackId === trackId),
      addCourse: (course) =>
        set((state) => ({
          courses: [
            ...state.courses,
            {
              ...course,
              id: `course-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      deleteCourse: (courseId) =>
        set((state) => ({
          courses: state.courses.filter((c) => c.id !== courseId),
        })),
    }),
    {
      name: 'chada-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentUserId: state.currentUserId,
        isDarkMode: state.isDarkMode,
        notificationPrefs: state.notificationPrefs,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        // Persist user-created data
        posts: state.posts.filter((p) => !MOCK_POSTS.find((mp) => mp.id === p.id)),
        courses: state.courses.filter((c) => !MOCK_COURSES.find((mc) => mc.id === c.id)),
      }),
    }
  )
);
