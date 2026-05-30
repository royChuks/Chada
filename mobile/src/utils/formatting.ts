/**
 * Chada — Shared Formatting Utilities
 * Consolidates all duplicated formatting functions
 */

import { PostType, TrackId, ServiceCategory } from '../types';
import { TRACK_INFO, SERVICE_CATEGORIES } from './mockData';

/**
 * Format a date string as relative time (e.g., "5m ago", "2h ago", "Yesterday")
 */
export function formatTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

/**
 * Format a date string for chat timestamps (e.g., "2:30 PM")
 */
export function formatMessageTime(dateStr: string): string {
  const date = new Date(dateStr);
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes} ${ampm}`;
}

/**
 * Format a date string for chat date separators
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Get initials from a name (max 2 characters)
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Get color for member status
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case 'online': return '#5EBD8E';
    case 'away': return '#F5A623';
    default: return '#94A8A8';
  }
}

/**
 * Get color for member level
 */
export function getLevelColor(level: string): string {
  switch (level) {
    case 'leader': return '#F5A623';
    case 'expert': return '#5EBD8E';
    case 'practitioner': return '#4AA07A';
    case 'learner': return '#0A3D3D';
    default: return '#94A8A8';
  }
}

/**
 * Get emoji for post type
 */
export function getTypeEmoji(type: PostType): string {
  switch (type) {
    case 'announcement': return '📢';
    case 'resource': return '📎';
    case 'milestone': return '🎉';
    default: return '💬';
  }
}

/**
 * Get color for resource type
 */
export function getTypeColor(type: string): string {
  switch (type) {
    case 'link': return '#5EBD8E';
    case 'document': return '#4AA07A';
    case 'prompt': return '#F5A623';
    case 'article': return '#5EBD8E';
    case 'tool': return '#0A3D3D';
    default: return '#5EBD8E';
  }
}

/**
 * Get display name for a track ID
 */
export function getTrackName(trackId: TrackId): string {
  return TRACK_INFO[trackId]?.name || trackId;
}

/**
 * Get icon for a track ID
 */
export function getTrackIcon(trackId: TrackId): string {
  return TRACK_INFO[trackId]?.icon || '📚';
}

/**
 * Get short display name for a track ID (uses shortName from TRACK_INFO)
 */
export function getTrackShortName(trackId: TrackId): string {
  return TRACK_INFO[trackId]?.shortName || TRACK_INFO[trackId]?.name || trackId;
}

/**
 * Get full display string for a track (icon + name)
 */
export function getTrackDisplay(trackId: TrackId): string {
  return `${getTrackIcon(trackId)} ${getTrackName(trackId)}`;
}

/**
 * Get short display string for a track (icon + short name)
 */
export function getTrackShortDisplay(trackId: TrackId): string {
  return `${getTrackIcon(trackId)} ${getTrackShortName(trackId)}`;
}

/**
 * Get the category for a track
 */
export function getTrackCategory(trackId: TrackId): ServiceCategory | undefined {
  return TRACK_INFO[trackId]?.category;
}

/**
 * Get category display name
 */
export function getCategoryName(category: ServiceCategory): string {
  const cat = SERVICE_CATEGORIES.find((c) => c.id === category);
  return cat?.name || category;
}

/**
 * Get skills associated with given tracks (looks up from TRACK_INFO)
 */
export function getSkillsFromTracks(tracks: string[]): string[] {
  const skills: string[] = [];
  const seen = new Set<string>();
  for (const trackId of tracks) {
    const info = TRACK_INFO[trackId as TrackId];
    if (info?.skills) {
      for (const skill of info.skills) {
        if (!seen.has(skill)) {
          seen.add(skill);
          skills.push(skill);
        }
      }
    }
  }
  return skills;
}
