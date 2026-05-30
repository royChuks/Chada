/**
 * Chada — Core Type Definitions
 */

// ── Tracks / Services ──
export type TrackId =
  // Real Tech Skills
  | 'web-dev'
  | 'app-dev'
  | 'ui-ux'
  | 'graphics'
  | 'video-editing'
  | 'ai-tools'
  | 'database-backend'
  | 'cybersecurity'
  // Money-Making Strategies
  | 'freelancing'
  | 'digital-products'
  | 'affiliate-marketing'
  | 'youtube-content'
  | 'ecommerce'
  | 'print-on-demand'
  | 'faceless-marketing'
  | 'online-businesses'
  | 'multiple-income';

export type ServiceCategory = 'tech' | 'money';

export interface Track {
  id: TrackId;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: ServiceCategory;
}

export interface ServiceCategoryInfo {
  id: ServiceCategory;
  name: string;
  services: TrackId[];
}

// ── Users ──
export type MemberLevel = 'newcomer' | 'learner' | 'practitioner' | 'expert' | 'leader';

export interface Member {
  id: string;
  name: string;
  avatar: string | null;
  bio: string;
  tracks: TrackId[];
  level: MemberLevel;
  xp: number;
  joinedAt: string;
  portfolio: PortfolioItem[];
  status: 'online' | 'offline' | 'away';
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  collaborators: string[]; // member IDs
  link?: string;
  createdAt: string;
}

// ── Feed ──
export type PostType = 'update' | 'announcement' | 'resource' | 'milestone';

export interface Post {
  id: string;
  authorId: string;
  type: PostType;
  trackId: TrackId | null; // null = general/all tracks
  title: string;
  body: string;
  pinned: boolean;
  likes: string[]; // member IDs
  attachments: Attachment[];
  createdAt: string;
}

export interface Attachment {
  id: string;
  type: 'link' | 'file' | 'image';
  url: string;
  name: string;
}

// ── Messages ──
export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  memberId: string;
  lastMessage: Message;
  unreadCount: number;
}

// ── Resources ──
export type ResourceType = 'link' | 'document' | 'prompt' | 'tool' | 'article';

export interface Resource {
  id: string;
  title: string;
  type: ResourceType;
  url: string;
  description: string;
  trackId: TrackId;
  sharedBy: string; // member ID
  createdAt: string;
}

// ── Classes ──
export interface ClassSession {
  id: string;
  title: string;
  description: string;
  trackId: TrackId;
  hostPlatform: 'whatsapp' | 'telegram';
  hostLink: string;
  scheduledAt: string;
  duration: number; // minutes
  instructor: string;
  enrolledMembers: string[];
}

// ── Courses ──
export interface Course {
  id: string;
  title: string;
  description: string;
  trackId: TrackId;
  channelLink: string; // WhatsApp/Telegram
  modules: CourseModule[];
  createdAt: string;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  order: number;
}

// ── Navigation ──
export type RootTabParamList = {
  Home: undefined;
  Tracks: undefined;
  Feed: undefined;
  Messages: undefined;
  Profile: { memberId?: string };
};

export type OnboardingStackParamList = {
  Splash: undefined;
  OnboardingCarousel: undefined;
  SignUp: undefined;
  TrackSelection: undefined;
  ProfileSetup: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  PostDetail: { postId: string };
  TrackDetail: { trackId: TrackId };
  MemberProfile: { memberId: string };
  Chat: { memberId: string };
  Settings: undefined;
  CourseManagement: { trackId?: TrackId };
};


