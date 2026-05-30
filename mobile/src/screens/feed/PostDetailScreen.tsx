/**
 * Chada — Post Detail Screen
 * Full post content with comments and actions
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList } from '../../types';
import { getTypeEmoji, formatTime, getTrackShortName } from '../../utils/formatting';
import BackButton from '../../components/BackButton';

type Route = RouteProp<RootStackParamList, 'PostDetail'>;

export default function PostDetailScreen() {
  const { isDarkMode, posts, members, toggleLike, currentUserId, addComment, getPostComments } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const route = useRoute<Route>();
  const navigation = useNavigation();

  const userId = currentUserId || 'user-1';
  const post = posts.find((p) => p.id === route.params.postId);
  const author = post ? members.find((m) => m.id === post.authorId) : undefined;
  const liked = post?.likes.includes(userId) || false;

  const [commentText, setCommentText] = useState('');
  const comments = getPostComments(route.params.postId);

  if (!post) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.content}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={[styles.title, { color: theme.text }]}>Post not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment(post.id, userId, commentText.trim());
    setCommentText('');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Back Button */}
        <BackButton onPress={() => navigation.goBack()} />

        {/* Post Header */}
        <View style={styles.postHeader}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            <Text style={styles.avatarText}>{author ? author.name[0] : '?'}</Text>
          </View>
          <View style={styles.postHeaderInfo}>
            <Text style={[styles.authorName, { color: theme.text }]}>{author?.name || 'Unknown'}</Text>
            <View style={styles.postMeta}>
              <Text style={styles.typeEmoji}>{getTypeEmoji(post.type)}</Text>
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

        {/* Pinned Badge */}
        {post.pinned && (
          <View style={[styles.pinnedBadge, { backgroundColor: colors.secondary }]}>
            <Text style={styles.pinnedText}>📌 Pinned</Text>
          </View>
        )}

        {/* Post Content */}
        <Text style={[styles.postTitle, { color: theme.text }]}>{post.title}</Text>
        <Text style={[styles.postBody, { color: theme.textSecondary }]}>{post.body}</Text>

        {/* Attachments */}
        {post.attachments.length > 0 && (
          <View style={styles.attachments}>
            {post.attachments.map((att) => (
              <View key={att.id} style={[styles.attachment, { backgroundColor: theme.card }]}>
                <Text style={[styles.attachmentIcon, { color: colors.secondary }]}>🔗</Text>
                <Text style={[styles.attachmentName, { color: theme.text }]}>{att.name}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Actions */}
        <View style={[styles.actions, { borderBottomColor: theme.border }]}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => toggleLike(post.id, userId)}
          >
            <Text style={[styles.actionIcon, liked && styles.actionIconActive]}>
              {liked ? '❤️' : '🤍'}
            </Text>
            <Text style={[styles.actionLabel, { color: theme.textSecondary }]}>
              {post.likes.length} {post.likes.length === 1 ? 'Like' : 'Likes'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={[styles.actionLabel, { color: theme.textSecondary }]}>
              {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Comments Section */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Comments</Text>

        {comments.length === 0 ? (
          <View style={[styles.emptyComments, { backgroundColor: theme.card }]}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No comments yet. Be the first to comment!
            </Text>
          </View>
        ) : (
          comments.map((comment) => {
            const commentAuthor = members.find((m) => m.id === comment.authorId);
            return (
              <View key={comment.id} style={[styles.commentCard, { backgroundColor: theme.card }]}>
                <View style={styles.commentHeader}>
                  <View style={[styles.commentAvatar, { backgroundColor: colors.primaryLight }]}>
                    <Text style={styles.commentAvatarText}>
                      {commentAuthor ? commentAuthor.name[0] : '?'}
                    </Text>
                  </View>
                  <View style={styles.commentInfo}>
                    <Text style={[styles.commentAuthor, { color: theme.text }]}>
                      {commentAuthor?.name || 'Unknown'}
                    </Text>
                    <Text style={[styles.commentTime, { color: theme.textTertiary }]}>
                      {formatTime(comment.createdAt)}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.commentBody, { color: theme.textSecondary }]}>{comment.body}</Text>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Comment Input */}
      <View style={[styles.inputBar, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
        <TextInput
          style={[styles.commentInput, { backgroundColor: theme.card, color: theme.text }]}
          placeholder="Write a comment..."
          placeholderTextColor={theme.textTertiary}
          value={commentText}
          onChangeText={setCommentText}
          onSubmitEditing={handleAddComment}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={[styles.sendBtn, { opacity: commentText.trim() ? 1 : 0.5 }]}
          onPress={handleAddComment}
          disabled={!commentText.trim()}
        >
          <Text style={styles.sendBtnText}>Send</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl + 70,
  },
  title: { ...textStyles.h1, marginBottom: spacing.lg },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 18,
  },
  postHeaderInfo: {
    flex: 1,
  },
  authorName: {
    ...textStyles.h3,
    marginBottom: 2,
  },
  postMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typeEmoji: {
    fontSize: 14,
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
  pinnedBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
    marginBottom: spacing.lg,
  },
  pinnedText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  postTitle: {
    ...textStyles.h2,
    marginBottom: spacing.md,
  },
  postBody: {
    ...textStyles.body,
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  attachments: {
    marginBottom: spacing.xl,
  },
  attachment: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  attachmentIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  attachmentName: {
    ...textStyles.label,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xxl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 0.5,
    marginBottom: spacing.xl,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionIcon: {
    fontSize: 18,
  },
  actionIconActive: {
    transform: [{ scale: 1.1 }],
  },
  actionLabel: {
    ...textStyles.body,
  },
  sectionTitle: {
    ...textStyles.h3,
    marginBottom: spacing.lg,
  },
  emptyComments: {
    padding: spacing.xxl,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  emptyText: {
    ...textStyles.body,
  },
  commentCard: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  commentAvatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 12,
  },
  commentInfo: {
    flex: 1,
  },
  commentAuthor: {
    ...textStyles.label,
    fontSize: 13,
  },
  commentTime: {
    ...textStyles.caption,
  },
  commentBody: {
    ...textStyles.body,
  },
  inputBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    paddingHorizontal: spacing.pageHorizontal,
    borderTopWidth: 0.5,
  },
  commentInput: {
    flex: 1,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    fontSize: 14,
    marginRight: spacing.sm,
  },
  sendBtn: {
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  sendBtnText: {
    ...textStyles.label,
    color: colors.primaryDark,
  },
});
