/**
 * Chada — Chat Screen
 * One-on-one messaging with real message history
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, textStyles } from '../../theme';
import { RootStackParamList } from '../../types';
import { formatMessageTime, formatDate, getInitials, getStatusColor } from '../../utils/formatting';

type Route = RouteProp<RootStackParamList, 'Chat'>;

export default function ChatScreen() {
  const { isDarkMode, currentUserId, members, messages, sendMessage, getConversationMessages } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const route = useRoute<Route>();
  const navigation = useNavigation();

  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const userId = currentUserId || 'user-1';
  const memberId = route.params.memberId;
  const member = members.find((m) => m.id === memberId);
  const chatMessages = getConversationMessages(memberId);

  useEffect(() => {
    // Scroll to bottom when messages change
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: false });
    }, 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatMessages.length]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(memberId, inputText.trim());
    setInputText('');
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 50);
  };

  // Group messages by date
  const groupedMessages: { date: string; messages: typeof chatMessages }[] = [];
  let currentDate = '';
  chatMessages.forEach((msg) => {
    const msgDate = formatDate(msg.createdAt);
    if (msgDate !== currentDate) {
      currentDate = msgDate;
      groupedMessages.push({ date: msgDate, messages: [msg] });
    } else {
      groupedMessages[groupedMessages.length - 1].messages.push(msg);
    }
  });

  if (!member) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backText, { color: colors.secondary }]}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.center}>
          <Text style={[styles.centerText, { color: theme.textSecondary }]}>Member not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: colors.secondary }]}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={[styles.headerAvatar, { backgroundColor: colors.primaryLight }]}>
            <Text style={styles.headerAvatarText}>{getInitials(member.name)}</Text>
          </View>
          <View>
            <Text style={[styles.headerName, { color: theme.text }]}>{member.name}</Text>
            <View style={styles.headerStatus}>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(member.status) }]} />
              <Text style={[styles.statusText, { color: theme.textTertiary }]}>
                {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
              </Text>
            </View>
          </View>
        </View>
        <View style={{ width: 50 }} />
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {groupedMessages.map((group) => (
            <View key={group.date}>
              {/* Date Separator */}
              <View style={styles.dateSeparator}>
                <View style={[styles.dateLine, { backgroundColor: theme.border }]} />
                <Text style={[styles.dateText, { color: theme.textTertiary }]}>{group.date}</Text>
                <View style={[styles.dateLine, { backgroundColor: theme.border }]} />
              </View>

              {/* Messages */}
              {group.messages.map((msg) => {
                const isSent = msg.senderId === userId;
                return (
                  <View
                    key={msg.id}
                    style={[styles.messageRow, isSent && styles.messageRowSent]}
                  >
                    <View
                      style={[
                        styles.bubble,
                        isSent
                          ? [styles.bubbleSent, { backgroundColor: colors.secondary }]
                          : [styles.bubbleReceived, { backgroundColor: theme.card }],
                      ]}
                    >
                      <Text
                        style={[
                          styles.messageText,
                          isSent
                            ? styles.messageTextSent
                            : { color: theme.text },
                        ]}
                      >
                        {msg.body}
                      </Text>
                      <Text
                        style={[
                          styles.messageTime,
                          isSent
                            ? styles.messageTimeSent
                            : { color: theme.textTertiary },
                        ]}
                      >
                        {formatMessageTime(msg.createdAt)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </ScrollView>

        {/* Input Bar */}
        <View style={[styles.inputBar, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
          <TextInput
            style={[styles.textInput, { backgroundColor: theme.card, color: theme.text }]}
            placeholder="Type a message..."
            placeholderTextColor={theme.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, { opacity: inputText.trim() ? 1 : 0.5 }]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Text style={styles.sendBtnText}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.pageHorizontal,
    paddingBottom: spacing.md,
    borderBottomWidth: 0.5,
  },
  backText: { ...textStyles.body, fontWeight: '600' },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  headerAvatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  headerName: {
    ...textStyles.label,
  },
  headerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.pill,
  },
  statusText: {
    ...textStyles.caption,
    fontSize: 10,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    ...textStyles.body,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.pageHorizontal,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dateLine: {
    flex: 1,
    height: 0.5,
  },
  dateText: {
    ...textStyles.caption,
    marginHorizontal: spacing.md,
  },
  messageRow: {
    marginBottom: spacing.sm,
    alignItems: 'flex-start',
  },
  messageRowSent: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
  },
  bubbleSent: {
    borderBottomRightRadius: spacing.xs,
  },
  bubbleReceived: {
    borderBottomLeftRadius: spacing.xs,
  },
  messageText: {
    ...textStyles.body,
    marginBottom: spacing.xs,
  },
  messageTextSent: {
    color: colors.primaryDark,
  },
  messageTime: {
    fontSize: 10,
  },
  messageTimeSent: {
    color: 'rgba(10,42,42,0.6)',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.md,
    paddingHorizontal: spacing.pageHorizontal,
    borderTopWidth: 0.5,
  },
  textInput: {
    flex: 1,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    fontSize: 15,
    maxHeight: 100,
    marginRight: spacing.sm,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    fontSize: 20,
    color: colors.primaryDark,
    fontWeight: '700',
    marginTop: -2,
  },
});
