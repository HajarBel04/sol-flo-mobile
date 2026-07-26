// src/screens/main/WorkoutsScreen.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';
import { MainStackNavigationProp } from '../../navigation/types';
import { WORKOUTS, WORKOUT_HISTORY } from '../../data/workouts';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const weekStats = [
  { day: 'Mon', completed: true, workouts: 2 },
  { day: 'Tue', completed: true, workouts: 1 },
  { day: 'Wed', completed: true, workouts: 2 },
  { day: 'Thu', completed: false, workouts: 0 },
  { day: 'Fri', completed: true, workouts: 1 },
  { day: 'Sat', completed: true, workouts: 2 },
  { day: 'Sun', completed: false, workouts: 0 },
];

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

const CATEGORY_COLORS: Record<string, [string, string]> = {
  HIIT: ['#FF6B6B', '#C92A2A'],
  Boxing: ['#F59E0B', '#D97706'],
  Running: ['#10B981', '#059669'],
  Yoga: ['#8B5CF6', '#7C3AED'],
  Cycling: ['#3B82F6', '#2563EB'],
  Swimming: ['#06B6D4', '#0891B2'],
};

export const WorkoutsScreen = () => {
  const [activeTab, setActiveTab] = useState<'history' | 'favorites' | 'browse'>('history');
  const navigation = useNavigation<MainStackNavigationProp>();
  const route = useRoute();
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Switch tab when navigating from Profile with a tab param
  useEffect(() => {
    const tab = (route.params as any)?.tab;
    if (tab === 'history' || tab === 'favorites' || tab === 'browse') {
      setActiveTab(tab);
    }
  }, [(route.params as any)?.tab]);

  const favorites = WORKOUT_HISTORY.filter(w => w.isFavorite);

  // Workout dates lookup
  const workoutDateKeys = useMemo(() => {
    const set = new Set<string>();
    WORKOUT_HISTORY.forEach(w => {
      const d = new Date(w.date);
      set.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    });
    return set;
  }, []);

  // Month calendar grid
  const monthGrid = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = (firstDay.getDay() + 6) % 7;
    const daysInMonth = lastDay.getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < startDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [calendarMonth]);

  const today = new Date();

  // Filter history by selected date
  const filteredHistory = useMemo(() => {
    if (!selectedDate) return WORKOUT_HISTORY;
    return WORKOUT_HISTORY.filter(w => {
      const d = new Date(w.date);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === selectedDate;
    });
  }, [selectedDate]);

  const filteredGroupedHistory = useMemo(() => {
    return filteredHistory.reduce((groups, item) => {
      const dateLabel = formatDate(item.date);
      if (!groups[dateLabel]) groups[dateLabel] = [];
      groups[dateLabel].push(item);
      return groups;
    }, {} as Record<string, typeof WORKOUT_HISTORY>);
  }, [filteredHistory]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Workouts</Text>
          <Text style={styles.headerSubtitle}>Track your fitness journey</Text>
        </View>
        <TouchableOpacity
          style={[styles.calendarButton, calendarVisible && { backgroundColor: colors.primary }]}
          onPress={() => setCalendarVisible(!calendarVisible)}
        >
          <Ionicons name="calendar" size={24} color={calendarVisible ? colors.background : colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {(['history', 'favorites', 'browse'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'history' ? 'History' : tab === 'favorites' ? 'Favorites' : 'Browse'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Calendar Modal */}
      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setCalendarVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.calendarModal}>
            {/* Month Navigation */}
            <View style={styles.calModalHeader}>
              <TouchableOpacity onPress={() => setCalendarMonth(prev => prev.month === 0 ? { year: prev.year - 1, month: 11 } : { ...prev, month: prev.month - 1 })}>
                <Ionicons name="chevron-back" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
              <Text style={styles.calModalTitle}>
                {MONTH_NAMES[calendarMonth.month]} {calendarMonth.year}
              </Text>
              <TouchableOpacity onPress={() => setCalendarMonth(prev => prev.month === 11 ? { year: prev.year + 1, month: 0 } : { ...prev, month: prev.month + 1 })}>
                <Ionicons name="chevron-forward" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Day Labels */}
            <View style={styles.calDayLabels}>
              {DAY_LABELS.map((label, i) => (
                <View key={i} style={styles.calDayLabelCell}>
                  <Text style={styles.calDayLabelText}>{label}</Text>
                </View>
              ))}
            </View>

            {/* Day Grid */}
            <View style={styles.calGrid}>
              {monthGrid.map((day, index) => {
                if (day === null) {
                  return <View key={`e-${index}`} style={styles.calDayCell} />;
                }
                const key = `${calendarMonth.year}-${calendarMonth.month}-${day}`;
                const hasWorkout = workoutDateKeys.has(key);
                const isToday = calendarMonth.year === today.getFullYear() && calendarMonth.month === today.getMonth() && day === today.getDate();
                const isSelected = selectedDate === key;

                return (
                  <TouchableOpacity
                    key={`d-${day}`}
                    style={styles.calDayCell}
                    onPress={() => {
                      if (isSelected) {
                        setSelectedDate(null);
                      } else {
                        setSelectedDate(key);
                        setActiveTab('history');
                      }
                      setCalendarVisible(false);
                    }}
                  >
                    <View style={[
                      styles.calDayInner,
                      isToday && styles.calDayToday,
                      hasWorkout && !isToday && styles.calDayHasWorkout,
                      isSelected && styles.calDaySelected,
                    ]}>
                      <Text style={[
                        styles.calDayText,
                        isToday && styles.calDayTextToday,
                        hasWorkout && !isToday && styles.calDayTextWorkout,
                      ]}>
                        {day}
                      </Text>
                    </View>
                    {hasWorkout && <View style={[styles.calDayDot, isToday && { backgroundColor: colors.background }]} />}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Clear filter button */}
            {selectedDate && (
              <TouchableOpacity
                style={styles.calClearButton}
                onPress={() => { setSelectedDate(null); setCalendarVisible(false); }}
              >
                <Text style={styles.calClearText}>Show All Workouts</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {activeTab === 'history' && (
          <>
            {/* Date filter chip */}
            {selectedDate && (
              <View style={styles.filterChipRow}>
                <View style={styles.filterChip}>
                  <Ionicons name="calendar" size={14} color={colors.background} />
                  <Text style={styles.filterChipText}>
                    {(() => {
                      const [y, m, d] = selectedDate.split('-').map(Number);
                      return new Date(y, m, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                    })()}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedDate(null)}>
                    <Ionicons name="close-circle" size={18} color={colors.background} />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Weekly Stats */}
            <View style={styles.weeklyStatsCard}>
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.weeklyGradient}
              >
                <Text style={styles.weeklyTitle}>This Week</Text>
                <View style={styles.weeklyStats}>
                  <View style={styles.weeklyStat}>
                    <Text style={styles.weeklyStatValue}>{WORKOUT_HISTORY.length}</Text>
                    <Text style={styles.weeklyStatLabel}>Workouts</Text>
                  </View>
                  <View style={styles.weeklyStatDivider} />
                  <View style={styles.weeklyStat}>
                    <Text style={styles.weeklyStatValue}>
                      {Math.floor(WORKOUT_HISTORY.reduce((s, w) => s + w.duration, 0) / 60)}h {WORKOUT_HISTORY.reduce((s, w) => s + w.duration, 0) % 60}m
                    </Text>
                    <Text style={styles.weeklyStatLabel}>Duration</Text>
                  </View>
                  <View style={styles.weeklyStatDivider} />
                  <View style={styles.weeklyStat}>
                    <Text style={styles.weeklyStatValue}>{WORKOUT_HISTORY.reduce((s, w) => s + w.calories, 0).toLocaleString()}</Text>
                    <Text style={styles.weeklyStatLabel}>Calories</Text>
                  </View>
                </View>

                <View style={styles.weekProgress}>
                  {weekStats.map((day, index) => (
                    <View key={index} style={styles.dayContainer}>
                      <View
                        style={[
                          styles.dayCircle,
                          day.completed && styles.dayCircleCompleted,
                        ]}
                      >
                        {day.completed && (
                          <Ionicons name="checkmark" size={16} color={colors.background} />
                        )}
                      </View>
                      <Text style={styles.dayLabel}>{day.day}</Text>
                    </View>
                  ))}
                </View>
              </LinearGradient>
            </View>

            {/* Workout History */}
            <View style={styles.historySection}>
              {Object.keys(filteredGroupedHistory).length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>{selectedDate ? '📅' : '🏋️'}</Text>
                  <Text style={styles.emptyTitle}>
                    {selectedDate ? 'No Workouts on This Day' : 'No Workouts Yet'}
                  </Text>
                  <Text style={styles.emptyText}>
                    {selectedDate
                      ? 'Try selecting a different date or clear the filter'
                      : 'Start your first workout to see your history here'}
                  </Text>
                </View>
              ) : (
                Object.entries(filteredGroupedHistory).map(([date, workouts]) => (
                  <View key={date} style={styles.daySection}>
                    <Text style={styles.dateTitle}>{date}</Text>
                    {workouts.map((workout) => (
                      <TouchableOpacity
                        key={workout.id}
                        style={styles.workoutCard}
                        activeOpacity={0.9}
                        onPress={() => navigation.navigate('WorkoutDetail', { workoutId: workout.workoutId })}
                      >
                        <LinearGradient
                          colors={CATEGORY_COLORS[workout.category] || ['#666', '#444']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.workoutIconContainer}
                        >
                          <Text style={styles.workoutIcon}>{workout.icon}</Text>
                        </LinearGradient>

                        <View style={styles.workoutInfo}>
                          <Text style={styles.workoutTitle}>{workout.title}</Text>
                          <Text style={styles.workoutTime}>{formatTime(workout.date)}</Text>
                          <View style={styles.workoutStats}>
                            <View style={styles.workoutStat}>
                              <Ionicons name="time" size={14} color={colors.textSecondary} />
                              <Text style={styles.workoutStatText}>{workout.duration}min</Text>
                            </View>
                            <View style={styles.workoutStat}>
                              <Ionicons name="flame" size={14} color={colors.textSecondary} />
                              <Text style={styles.workoutStatText}>{workout.calories} cal</Text>
                            </View>
                            <View style={styles.workoutStat}>
                              <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                              <Text style={styles.workoutStatText}>{workout.exercisesCompleted}/{workout.totalExercises}</Text>
                            </View>
                          </View>
                        </View>

                        {workout.isFavorite && (
                          <Ionicons name="heart" size={20} color={colors.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                ))
              )}
            </View>
          </>
        )}

        {activeTab === 'favorites' && (
          <View style={styles.historySection}>
            {favorites.length > 0 ? (
              favorites.map((workout) => (
                <TouchableOpacity
                  key={workout.id}
                  style={styles.workoutCard}
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate('WorkoutDetail', { workoutId: workout.workoutId })}
                >
                  <LinearGradient
                    colors={CATEGORY_COLORS[workout.category] || ['#666', '#444']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.workoutIconContainer}
                  >
                    <Text style={styles.workoutIcon}>{workout.icon}</Text>
                  </LinearGradient>

                  <View style={styles.workoutInfo}>
                    <Text style={styles.workoutTitle}>{workout.title}</Text>
                    <Text style={styles.workoutTime}>{workout.category} • {workout.duration}min</Text>
                    <View style={styles.workoutStats}>
                      <View style={styles.workoutStat}>
                        <Ionicons name="flame" size={14} color={colors.textSecondary} />
                        <Text style={styles.workoutStatText}>{workout.calories} cal</Text>
                      </View>
                    </View>
                  </View>

                  <Ionicons name="heart" size={20} color={colors.primary} />
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>❤️</Text>
                <Text style={styles.emptyTitle}>No Favorites Yet</Text>
                <Text style={styles.emptyText}>Tap the heart icon on workouts to save them here</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'browse' && (
          <View style={styles.browseSection}>
            {WORKOUTS.map((workout) => (
              <TouchableOpacity
                key={workout.id}
                style={styles.browseCard}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('WorkoutDetail', { workoutId: workout.id })}
              >
                <LinearGradient
                  colors={workout.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.browseGradient}
                >
                  <Text style={styles.browseIcon}>{workout.icon}</Text>
                  <View style={styles.browseInfo}>
                    <Text style={styles.browseTitle}>{workout.title}</Text>
                    <Text style={styles.browseCategory}>{workout.category} • {workout.level}</Text>
                    <View style={styles.browseStats}>
                      <View style={styles.workoutStat}>
                        <Ionicons name="time" size={14} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.browseStatText}>{workout.duration}min</Text>
                      </View>
                      <View style={styles.workoutStat}>
                        <Ionicons name="flame" size={14} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.browseStatText}>{workout.calories} cal</Text>
                      </View>
                      <View style={styles.workoutStat}>
                        <Ionicons name="barbell" size={14} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.browseStatText}>{workout.exercises.length} ex</Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.6)" />
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Start Workout Button */}
        <TouchableOpacity
          style={styles.startWorkoutButton}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('WorkoutDetail', { workoutId: WORKOUTS[0].id })}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.startWorkoutGradient}
          >
            <Ionicons name="add-circle" size={24} color={colors.background} />
            <Text style={styles.startWorkoutText}>Start New Workout</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
  },
  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.backgroundElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
  },
  // Tabs
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  // Weekly Stats
  weeklyStatsCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: 20,
    overflow: 'hidden',
  },
  weeklyGradient: {
    padding: spacing.lg,
  },
  weeklyTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.background,
    marginBottom: spacing.md,
  },
  weeklyStats: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  weeklyStat: {
    flex: 1,
    alignItems: 'center',
  },
  weeklyStatDivider: {
    width: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  weeklyStatValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.background,
    marginBottom: spacing.xs,
  },
  weeklyStatLabel: {
    fontSize: typography.sizes.sm,
    color: 'rgba(0, 0, 0, 0.7)',
  },
  weekProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayContainer: {
    alignItems: 'center',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  dayCircleCompleted: {
    backgroundColor: colors.background,
  },
  dayLabel: {
    fontSize: typography.sizes.xs,
    color: colors.background,
    fontWeight: typography.weights.semibold,
  },
  // History
  historySection: {
    paddingHorizontal: spacing.lg,
  },
  daySection: {
    marginBottom: spacing.xl,
  },
  dateTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  workoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  workoutIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  workoutIcon: {
    fontSize: 28,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  workoutTime: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  workoutStats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  workoutStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  workoutStatText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  // Browse
  browseSection: {
    paddingHorizontal: spacing.lg,
  },
  browseCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  browseGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  browseIcon: {
    fontSize: 36,
    marginRight: spacing.md,
  },
  browseInfo: {
    flex: 1,
  },
  browseTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  browseCategory: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: spacing.sm,
  },
  browseStats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  browseStatText: {
    fontSize: typography.sizes.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  // Empty
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
    paddingHorizontal: spacing.lg,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  // Start Button
  startWorkoutButton: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: 16,
    overflow: 'hidden',
  },
  startWorkoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  startWorkoutText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  // Calendar Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  calendarModal: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 20,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.15)',
  },
  calModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  calModalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  calDayLabels: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  calDayLabelCell: {
    flex: 1,
    alignItems: 'center',
  },
  calDayLabelText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textTertiary,
  },
  calGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calDayCell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    paddingVertical: 4,
  },
  calDayInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calDayToday: {
    backgroundColor: colors.primary,
  },
  calDayHasWorkout: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  calDaySelected: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  calDayText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  calDayTextToday: {
    color: colors.background,
    fontWeight: typography.weights.bold,
  },
  calDayTextWorkout: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  calDayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.primary,
    marginTop: 2,
  },
  calClearButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  calClearText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  // Filter chip
  filterChipRow: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: 20,
  },
  filterChipText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.background,
  },
});
