/**
 * Chada — Feed Screen
 * Shared feed with track filters, post cards, and create post FAB
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList, TrackId, PostType } from '../../types';
import { TRACK_INFO } from '../../utils/mockData';
import { formatTime, getTypeEmoji, getTrackShortName } from '../../utils/formatting';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type FilterTab = 'all' | 'tech' | 'money';

const FILTERS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'tech', label: '🛠️ Tech Skills' },
  { key: 'money', label: '💰 Money Strategies' },
];

const CATEGORY_TRACKS: Record<'tech' | 'money', TrackId[]> = {
  tech: ['web-dev', 'app-dev', 'ui-ux', 'graphics', 'video-editing', 'ai-tools', 'database-backend', 'cybersecurity'],
  money: ['freelancing', 'digital-products', 'affiliate-marketing', 'youtube-content', 'ecommerce', 'print-on-demand', 'faceless-marketing', 'online-businesses', 'multiple-income'],
};

export default function FeedScreen() {
  const { isDarkMode, posts, members, addPost, toggleLike, currentUserId } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const navigation = useNavigation<Nav>();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [newPostTrack, setNewPostTrack] = useState<TrackId | null>(null);
  const [newPostType, setNewPostType] = useState<PostType>('update');

  const userId = currentUserId || 'user-1';

  const filteredPosts = activeFilter === 'all'
    ? posts
    : posts.filter((p) => {
        if (p.trackId === null) return true;
        const categoryTracks = CATEGORY_TRACKS[activeFilter];
        return categoryTracks.includes(p.trackId);
      });

  const handleCreatePost = () => {
    if (!newPostTitle.trim() || !newPostBody.trim()) return;
    addPost({
      authorId: userId,
      type: newPostType,
      trackId: newPostTrack,
      title: newPostTitle.trim(),
      body: newPostBody.trim(),
      pinned: false,
      likes: [],
      attachments: [],
    });
    setNewPostTitle('');
    setNewPostBody('');
    setNewPostTrack(null);
    setShowCreateModal(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>Feed</Text>

        {/* Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          <View style={styles.filterRow}>
            {FILTERS.map((filter) => (
              <TouchableOpacity
                key={filter.key}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: activeFilter === filter.key ? colors.secondary : theme.card,
                  },
                ]}
                onPress={() => setActiveFilter(filter.key)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: activeFilter === filter.key ? colors.primaryDark : theme.textSecondary },
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Posts */}
        {filteredPosts.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: theme.card }]}>
            <Text style={styles.emptyIcon}>📰</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No posts in this category yet
            </Text>
          </View>
        ) : (
          filteredPosts.map((post) => {
            const author = members.find((m) => m.id === post.authorId);
            const liked = post.likes.includes(userId);

            return (
              <TouchableOpacity
                key={post.id}
                style={[styles.postCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => navigation.navigate('PostDetail', { postId: post.id })}
                activeOpacity={0.7}
              >
                {post.pinned && (
                  <View style={[styles.pinnedBadge, { backgroundColor: colors.secondary }]}>
                    <Text style={styles.pinnedText}>📌 Pinned</Text>
                  </View>
                )}
                <View style={styles.postHeader}>
                  <View style={[styles.avatarSmall, { backgroundColor: colors.primaryLight }]}>
                    <Text style={styles.avatarText}>{author ? author.name[0] : '?'}</Text>
                  </View>
                  <View style={styles.postHeaderInfo}>
                    <Text style={[styles.author, { color: theme.text }]}>{author?.name || 'Unknown'}</Text>
                    <View style={styles.postMeta}>
                      <Text style={[styles.postType, { color: theme.textTertiary }]}>
                        {getTypeEmoji(post.type)}
                      </Text>
                      {post.trackId && (
                        <View style={[styles.trackBadge, { backgroundColor: colors.secondary + '20' }]}>
                          <Text style={[styles.trackBadgeText, { color: colors.secondary }]}>
                            {getTrackShortName(post.trackId)}
                          </Text>
                        </View>
                      )}
                      <Text style={[styles.time, { color: theme.textTertiary }]}>
                        {formatTime(post.createdAt)}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={[styles.postTitle, { color: theme.text }]}>{post.title}</Text>
                <Text style={[styles.postBody, { color: theme.textSecondary }]} numberOfLines={3}>
                  {post.body}
                </Text>
                <View style={styles.postFooter}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      toggleLike(post.id, userId);
                    }}
                  >
                    <Text style={[styles.actionIcon, liked && styles.actionIconActive]}>
                      {liked ? '❤️' : '🤍'}
                    </Text>
                    <Text style={[styles.actionCount, { color: theme.textTertiary }]}>
                      {post.likes.length}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('PostDetail', { postId: post.id })}
                  >
                    <Text style={styles.actionIcon}>💬</Text>
                    <Text style={[styles.actionCount, { color: theme.textTertiary }]}>
                      {post.attachments.length}
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowCreateModal(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Create Post Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={[styles.modalCancel, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.text }]}>New Post</Text>
            <TouchableOpacity
              onPress={handleCreatePost}
              disabled={!newPostTitle.trim() || !newPostBody.trim()}
            >
              <Text
                style={[
                  styles.modalPost,
                  {
                    color:
                      newPostTitle.trim() && newPostBody.trim()
                        ? colors.secondary
                        : theme.textTertiary,
                  },
                ]}
              >
                Post
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentInner}>
            {/* Post Type */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Post Type</Text>
            <View style={styles.typeRow}>
              {(['update', 'announcement', 'resource', 'milestone'] as PostType[]).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typePill,
                    { backgroundColor: newPostType === type ? colors.secondary + '20' : theme.card },
                  ]}
                  onPress={() => setNewPostType(type)}
                >
                  <Text
                    style={[
                      styles.typePillText,
                      { color: newPostType === type ? colors.secondary : theme.textSecondary },
                    ]}
                  >
                    {getTypeEmoji(type)} {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Track */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Service (optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.trackRow}>
                <TouchableOpacity
                  style={[
                    styles.trackPill,
                    { backgroundColor: newPostTrack === null ? colors.secondary + '20' : theme.card },
                  ]}
                  onPress={() => setNewPostTrack(null)}
                >
                  <Text
                    style={[
                      styles.trackPillText,
                      { color: newPostTrack === null ? colors.secondary : theme.textSecondary },
                    ]}
                  >
                    All Services
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.trackPill,
                    { backgroundColor: newPostTrack !== null && CATEGORY_TRACKS['tech'].includes(newPostTrack) ? colors.secondary + '20' : theme.card },
                  ]}
                  onPress={() => setNewPostTrack(CATEGORY_TRACKS['tech'][0])}
                >
                  <Text
                    style={[
                      styles.trackPillText,
                      { color: newPostTrack !== null && CATEGORY_TRACKS['tech'].includes(newPostTrack) ? colors.secondary : theme.textSecondary },
                    ]}
                  >
                    🛠️ Tech
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.trackPill,
                    { backgroundColor: newPostTrack !== null && CATEGORY_TRACKS['money'].includes(newPostTrack) ? colors.secondary + '20' : theme.card },
                  ]}
                  onPress={() => setNewPostTrack(CATEGORY_TRACKS['money'][0])}
                >
                  <Text
                    style={[
                      styles.trackPillText,
                      { color: newPostTrack !== null && CATEGORY_TRACKS['money'].includes(newPostTrack) ? colors.secondary : theme.textSecondary },
                    ]}
                  >
                    💰 Money
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
            {newPostTrack && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {(CATEGORY_TRACKS['tech'] as TrackId[]).concat(CATEGORY_TRACKS['money'] as TrackId[]).map((id) => (
                  <TouchableOpacity
                    key={id}
                    style={[
                      styles.trackPillSmall,
                      { backgroundColor: newPostTrack === id ? colors.secondary + '20' : theme.card },
                    ]}
                    onPress={() => setNewPostTrack(id)}
                  >
                    <Text
                      style={[
                        styles.trackPillSmallText,
                        { color: newPostTrack === id ? colors.secondary : theme.textSecondary },
                      ]}
                    >
                      {id === newPostTrack ? '✓ ' : ''}{TRACK_INFO[id]?.icon} {TRACK_INFO[id]?.shortName || id}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Title */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Title</Text>
            <TextInput
              style={[styles.modalInput, { color: theme.text, backgroundColor: theme.card }]}
              placeholder="What's on your mind?"
              placeholderTextColor={theme.textTertiary}
              value={newPostTitle}
              onChangeText={setNewPostTitle}
            />

            {/* Body */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Content</Text>
            <TextInput
              style={[styles.modalInput, styles.modalInputBody, { color: theme.text, backgroundColor: theme.card }]}
              placeholder="Write your post..."
              placeholderTextColor={theme.textTertiary}
              value={newPostBody}
              onChangeText={setNewPostBody}
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl + 80,
  },
  title: {
    ...textStyles.h1,
    marginBottom: spacing.lg,
  },
  filterScroll: {
    marginBottom: spacing.xxl,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterPill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  filterText: {
    ...textStyles.label,
    fontSize: 13,
  },
  postCard: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  pinnedBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
    marginBottom: spacing.md,
  },
  pinnedText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarSmall: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  avatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  postHeaderInfo: {
    flex: 1,
  },
  author: {
    ...textStyles.label,
    marginBottom: 2,
  },
  postMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  postType: {
    fontSize: 12,
  },
  trackBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: borderRadius.pill,
  },
  trackBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  time: {
    ...textStyles.caption,
  },
  postTitle: {
    ...textStyles.h3,
    marginBottom: spacing.sm,
  },
  postBody: {
    ...textStyles.body,
    marginBottom: spacing.md,
  },
  postFooter: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionIcon: {
    fontSize: 16,
  },
  actionIconActive: {
    transform: [{ scale: 1.1 }],
  },
  actionCount: {
    ...textStyles.caption,
  },
  empty: {
    padding: spacing.xxxxl,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...textStyles.body,
  },
  // FAB
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xxxxl,
    width: 56,
    height: 56,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  fabIcon: {
    fontSize: 28,
    color: colors.primaryDark,
    fontWeight: '700',
    marginTop: -2,
  },
  // Modal
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.pageHorizontal,
    paddingVertical: spacing.lg,
    borderBottomWidth: 0.5,
  },
  modalCancel: {
    ...textStyles.body,
  },
  modalTitle: {
    ...textStyles.h3,
  },
  modalPost: {
    ...textStyles.button,
  },
  modalContent: {
    flex: 1,
  },
  modalContentInner: {
    padding: spacing.pageHorizontal,
    paddingTop: spacing.xl,
  },
  fieldLabel: {
    ...textStyles.label,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  typePillText: {
    ...textStyles.label,
    fontSize: 12,
  },
  trackRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  trackPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  trackPillText: {
    ...textStyles.label,
    fontSize: 12,
  },
  trackPillSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  trackPillSmallText: {
    ...textStyles.caption,
    fontSize: 11,
  },
  trackSubRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  modalInput: {
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  modalInputBody: {
    height: 150,
    textAlignVertical: 'top',
  },
});
