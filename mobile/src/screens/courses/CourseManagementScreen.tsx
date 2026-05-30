/**
 * Chada — Course Management Screen
 * List courses, create new, edit/delete own courses
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList, TrackId } from '../../types';
import { TRACK_INFO, SERVICE_CATEGORIES } from '../../utils/mockData';
import { getTrackShortName } from '../../utils/formatting';

type Route = RouteProp<RootStackParamList, 'CourseManagement'>;

const ALL_TRACK_IDS: TrackId[] = SERVICE_CATEGORIES.flatMap((c) => c.services as TrackId[]);

export default function CourseManagementScreen() {
  const { isDarkMode, courses, addCourse, deleteCourse, currentUserId } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const route = useRoute<Route>();
  const navigation = useNavigation();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTrack, setNewTrack] = useState<TrackId>('web-dev');
  const [newChannelLink, setNewChannelLink] = useState('');
  const [errors, setErrors] = useState<{ title?: string; description?: string; link?: string }>({});

  const initialTrack = route.params?.trackId;
  const [activeFilter, setActiveFilter] = useState<TrackId | 'all'>(initialTrack || 'all');

  const filteredCourses = activeFilter === 'all' ? courses : courses.filter((c) => c.trackId === activeFilter);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!newTitle.trim()) newErrors.title = 'Title is required';
    if (!newDescription.trim()) newErrors.description = 'Description is required';
    if (!newChannelLink.trim()) newErrors.link = 'Channel link is required';
    else if (!/^https?:\/\//.test(newChannelLink)) newErrors.link = 'Enter a valid URL';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = () => {
    if (!validate()) return;
    addCourse({
      title: newTitle.trim(),
      description: newDescription.trim(),
      trackId: newTrack,
      channelLink: newChannelLink.trim(),
      modules: [],
    });
    setNewTitle('');
    setNewDescription('');
    setNewTrack('web-dev');
    setNewChannelLink('');
    setShowCreateModal(false);
  };

  const handleDelete = (courseId: string, courseTitle: string) => {
    Alert.alert('Delete Course', `Are you sure you want to delete "${courseTitle}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteCourse(courseId),
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Back Button */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.secondary }]}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Courses</Text>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.secondary }]}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.addBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterPill,
              { backgroundColor: activeFilter === 'all' ? colors.secondary : theme.card },
            ]}
            onPress={() => setActiveFilter('all')}
          >
            <Text
              style={[
                styles.filterText,
                { color: activeFilter === 'all' ? colors.primaryDark : theme.textSecondary },
              ]}
            >
              All ({courses.length})
            </Text>
          </TouchableOpacity>
          {ALL_TRACK_IDS.map((id) => {
            const info = TRACK_INFO[id];
            const count = courses.filter((c) => c.trackId === id).length;
            return (
              <TouchableOpacity
                key={id}
                style={[
                  styles.filterPill,
                  { backgroundColor: activeFilter === id ? colors.secondary : theme.card },
                ]}
                onPress={() => setActiveFilter(id)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: activeFilter === id ? colors.primaryDark : theme.textSecondary },
                  ]}
                >
                  {info.icon} {getTrackShortName(id)} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Course List */}
        {filteredCourses.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: theme.card }]}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No courses yet</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Create a course to share with your learning group
            </Text>
          </View>
        ) : (
          filteredCourses.map((course) => (
            <View key={course.id} style={[styles.courseCard, { backgroundColor: theme.card }, shadows.sm]}>
              <View style={styles.courseHeader}>
                <View style={[styles.trackBadge, { backgroundColor: TRACK_INFO[course.trackId]?.color + '20' }]}>
                  <Text style={[styles.trackBadgeText, { color: TRACK_INFO[course.trackId]?.color }]}>
                    {TRACK_INFO[course.trackId]?.name}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleDelete(course.id, course.title)}
                  style={styles.deleteBtn}
                >
                  <Text style={styles.deleteBtnText}>🗑️</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.courseTitle, { color: theme.text }]}>{course.title}</Text>
              <Text style={[styles.courseDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                {course.description}
              </Text>
              <View style={styles.courseMeta}>
                <Text style={[styles.courseModules, { color: theme.textTertiary }]}>
                  {course.modules.length} modules
                </Text>
                <TouchableOpacity
                  style={[styles.joinBtn, { backgroundColor: colors.secondary + '18' }]}
                  onPress={() => Linking.openURL(course.channelLink)}
                >
                  <Text style={[styles.joinBtnText, { color: colors.secondary }]}>Join Channel →</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Create Course Modal */}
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
            <Text style={[styles.modalTitle, { color: theme.text }]}>New Course</Text>
            <TouchableOpacity onPress={handleCreate}>
              <Text
                style={[
                  styles.modalCreate,
                  {
                    color:
                      newTitle.trim() && newDescription.trim() && newChannelLink.trim()
                        ? colors.secondary
                        : theme.textTertiary,
                  },
                ]}
              >
                Create
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentInner}>
            {/* Track Selection */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Service</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {ALL_TRACK_IDS.map((id) => {
                  const info = TRACK_INFO[id];
                  return (
                    <TouchableOpacity
                      key={id}
                      style={[
                        styles.trackPill,
                        { backgroundColor: newTrack === id ? colors.secondary + '20' : theme.card },
                      ]}
                      onPress={() => setNewTrack(id)}
                    >
                      <Text
                        style={[
                          styles.trackPillText,
                          { color: newTrack === id ? colors.secondary : theme.textSecondary },
                        ]}
                      >
                        {info.icon} {getTrackShortName(id)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {/* Title */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Course Title</Text>
            <TextInput
              style={[styles.modalInput, errors.title && styles.inputError, { color: theme.text, backgroundColor: theme.card }]}
              placeholder="e.g., React Native Fundamentals"
              placeholderTextColor={theme.textTertiary}
              value={newTitle}
              onChangeText={(t) => {
                setNewTitle(t);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
            />
            {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

            {/* Description */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Description</Text>
            <TextInput
              style={[
                styles.modalInput,
                styles.modalInputBody,
                errors.description && styles.inputError,
                { color: theme.text, backgroundColor: theme.card },
              ]}
              placeholder="What will students learn?"
              placeholderTextColor={theme.textTertiary}
              value={newDescription}
              onChangeText={(t) => {
                setNewDescription(t);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              multiline
              textAlignVertical="top"
            />
            {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

            {/* Channel Link */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Channel Link (WhatsApp/Telegram)</Text>
            <TextInput
              style={[styles.modalInput, errors.link && styles.inputError, { color: theme.text, backgroundColor: theme.card }]}
              placeholder="https://chat.whatsapp.com/..."
              placeholderTextColor={theme.textTertiary}
              value={newChannelLink}
              onChangeText={(t) => {
                setNewChannelLink(t);
                if (errors.link) setErrors((prev) => ({ ...prev, link: undefined }));
              }}
              keyboardType="url"
              autoCapitalize="none"
            />
            {errors.link && <Text style={styles.errorText}>{errors.link}</Text>}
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
    paddingBottom: spacing.xxxxl,
  },
  backBtn: { marginBottom: spacing.lg },
  backText: { ...textStyles.body, fontWeight: '600' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  title: { ...textStyles.h1 },
  addBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  addBtnText: {
    ...textStyles.label,
    color: colors.primaryDark,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  filterPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  filterText: {
    ...textStyles.label,
    fontSize: 12,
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
  courseCard: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  trackBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  trackBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: spacing.xs,
  },
  deleteBtnText: {
    fontSize: 16,
  },
  courseTitle: {
    ...textStyles.h3,
    marginBottom: spacing.sm,
  },
  courseDesc: {
    ...textStyles.body,
    marginBottom: spacing.md,
  },
  courseMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  courseModules: {
    ...textStyles.caption,
  },
  joinBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  joinBtnText: {
    ...textStyles.label,
    fontSize: 12,
  },
  // Modal
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.pageHorizontal,
    paddingVertical: spacing.lg,
    borderBottomWidth: 0.5,
  },
  modalCancel: { ...textStyles.body },
  modalTitle: { ...textStyles.h3 },
  modalCreate: { ...textStyles.button },
  modalContent: { flex: 1 },
  modalContentInner: {
    padding: spacing.pageHorizontal,
    paddingTop: spacing.xl,
  },
  fieldLabel: {
    ...textStyles.label,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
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
  modalInput: {
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  inputError: {
    borderWidth: 1,
    borderColor: colors.error,
  },
  modalInputBody: {
    height: 120,
    textAlignVertical: 'top',
  },
  errorText: {
    ...textStyles.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
});
