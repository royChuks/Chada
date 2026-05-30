/**
 * Chada — Messages Screen
 * DM list with real data from store
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList } from '../../types';
import { formatTime, getInitials, getStatusColor } from '../../utils/formatting';
import Avatar from '../../components/Avatar';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function MessagesScreen() {
  const { isDarkMode, conversations, members } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const navigation = useNavigation<Nav>();

  // Sort conversations by most recent
  const sortedConversations = [...conversations].sort(
    (a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>Messages</Text>

        {sortedConversations.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: theme.card }]}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No messages yet</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Start a conversation from a member's profile
            </Text>
          </View>
        ) : (
          sortedConversations.map((conv) => {
            const member = members.find((m) => m.id === conv.memberId);
            if (!member) return null;

            return (
              <TouchableOpacity
                key={conv.memberId}
                style={[styles.convCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => navigation.navigate('Chat', { memberId: conv.memberId })}
              >
                <Avatar
                  name={member.name}
                  size={48}
                  backgroundColor={colors.primaryLight}
                  status={member.status}
                  style={styles.avatarWrap}
                />
                <View style={styles.convInfo}>
                  <View style={styles.convTop}>
                    <Text style={[styles.convName, { color: theme.text }]} numberOfLines={1}>
                      {member.name}
                    </Text>
                    <Text style={[styles.convTime, { color: theme.textTertiary }]}>
                      {formatTime(conv.lastMessage.createdAt)}
                    </Text>
                  </View>
                  <View style={styles.convBottom}>
                    <Text
                      style={[styles.convMsg, { color: theme.textSecondary }]}
                      numberOfLines={1}
                    >
                      {conv.lastMessage.body}
                    </Text>
                    {conv.unreadCount > 0 && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>{conv.unreadCount}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl,
  },
  title: {
    ...textStyles.h1,
    marginBottom: spacing.xxl,
  },
  convCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  avatarWrap: {
    position: 'relative',
    marginRight: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: borderRadius.pill,
    borderWidth: 2,
  },
  convInfo: {
    flex: 1,
  },
  convTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  convName: {
    ...textStyles.label,
    flex: 1,
    marginRight: spacing.sm,
  },
  convTime: {
    ...textStyles.caption,
  },
  convBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  convMsg: {
    ...textStyles.bodySmall,
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: colors.secondary,
    minWidth: 20,
    height: 20,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    marginLeft: spacing.sm,
  },
  unreadText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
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
  emptyTitle: {
    ...textStyles.h3,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...textStyles.body,
    textAlign: 'center',
  },
});
