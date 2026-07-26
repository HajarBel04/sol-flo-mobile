// src/screens/main/HomeScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';
import { MainStackNavigationProp } from '../../navigation/types';
import { useAuth } from '../../contexts/AuthContext';
import { useProgram } from '../../contexts/ProgramContext';
import { useChallenge } from '../../contexts/ChallengeContext';
import { WORKOUT_HISTORY } from '../../data/workouts';
import { PROGRAMS } from '../../data/programs';

const { width } = Dimensions.get('window');
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const HomeScreen = () => {
  const { user } = useAuth();
  const navigation = useNavigation<MainStackNavigationProp>();
  const { enrolledPrograms } = useProgram();
  const { streak, level, levelProgress, totalPoints } = useChallenge();
  const firstName = user?.displayName?.split(' ')[0] || 'Champion';

  // Active program (first enrolled)
  const activeProgram = useMemo(() => {
    if (enrolledPrograms.length === 0) return null;
    const progress = enrolledPrograms[0];
    const program = PROGRAMS.find(p => p.id === progress.programId);
    if (!program) return null;
    const completedCount = progress.completedWorkouts.length;
    const percent = program.totalWorkouts > 0
      ? Math.round((completedCount / program.totalWorkouts) * 100)
      : 0;
    return { program, progress, completedCount, percent };
  }, [enrolledPrograms]);

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);

  // Weekly progress state
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);

  // Build a set of workout date keys for quick lookup
  const workoutsByDate = useMemo(() => {
    const map: Record<string, typeof WORKOUT_HISTORY> = {};
    WORKOUT_HISTORY.forEach(w => {
      const d = new Date(w.date);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(w);
    });
    return map;
  }, []);

  // Weekly progress data from WORKOUT_HISTORY
  const weekData = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) + weekOffset * 7);
    startOfWeek.setHours(0, 0, 0, 0);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      const dayWorkouts = workoutsByDate[key] || [];
      const calories = dayWorkouts.reduce((sum, w) => sum + w.calories, 0);
      return {
        day,
        calories,
        completed: dayWorkouts.length > 0,
        date,
        workouts: dayWorkouts,
      };
    });
  }, [weekOffset, workoutsByDate]);

  const weekMaxCal = Math.max(...weekData.map(d => d.calories), 1);
  const weekTotalCal = weekData.reduce((s, d) => s + d.calories, 0);
  const weekDaysActive = weekData.filter(d => d.completed).length;
  const weekAvgCal = weekDaysActive > 0 ? Math.round(weekTotalCal / weekDaysActive) : 0;

  const weekLabel = useMemo(() => {
    if (weekOffset === 0) return 'This Week';
    if (weekOffset === -1) return 'Last Week';
    const start = weekData[0]?.date;
    const end = weekData[6]?.date;
    if (!start || !end) return '';
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  }, [weekOffset, weekData]);

  // Month calendar grid
  const monthGrid = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = (firstDay.getDay() + 6) % 7; // Mon=0
    const daysInMonth = lastDay.getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < startDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [calendarMonth]);

  const today = new Date();
  const isCurrentMonth = calendarMonth.year === today.getFullYear() && calendarMonth.month === today.getMonth();

  const getWorkoutsForDay = (day: number) => {
    const key = `${calendarMonth.year}-${calendarMonth.month}-${day}`;
    return workoutsByDate[key] || [];
  };

  const isDayToday = (day: number) =>
    isCurrentMonth && day === today.getDate();

  const isDayFuture = (day: number) => {
    const d = new Date(calendarMonth.year, calendarMonth.month, day);
    d.setHours(23, 59, 59);
    return d > today;
  };

  const goToPrevMonth = () => {
    setCalendarMonth(prev => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { ...prev, month: prev.month - 1 };
    });
    setSelectedCalendarDay(null);
  };

  const goToNextMonth = () => {
    setCalendarMonth(prev => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { ...prev, month: prev.month + 1 };
    });
    setSelectedCalendarDay(null);
  };

  const selectedDayWorkouts = selectedCalendarDay ? getWorkoutsForDay(selectedCalendarDay) : [];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{firstName}!</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color={colors.textPrimary} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        {/* Streak + Level Row */}
        <View style={styles.streakLevelRow}>
          {/* Streak */}
          <View style={styles.streakCard}>
            <LinearGradient
              colors={['rgba(255, 215, 0, 0.15)', 'rgba(255, 215, 0, 0.05)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.streakGradient}
            >
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={styles.streakCount}>{streak.currentStreak}</Text>
              <Text style={styles.streakLabel}>Day Streak</Text>
            </LinearGradient>
          </View>

          {/* Level */}
          <View style={styles.levelCard}>
            <LinearGradient
              colors={['rgba(255, 215, 0, 0.15)', 'rgba(255, 215, 0, 0.05)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.levelGradient}
            >
              <Text style={styles.levelIcon}>{level.icon}</Text>
              <Text style={styles.levelName}>{level.name}</Text>
              <View style={styles.levelBarBg}>
                <View style={[styles.levelBarFill, { width: `${levelProgress.percent}%` }]} />
              </View>
              <Text style={styles.levelPoints}>{totalPoints} pts</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Active Program Widget */}
        {activeProgram && (
          <TouchableOpacity
            style={styles.activeProgramCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('ProgramDetail', { programId: activeProgram.program.id })}
          >
            <LinearGradient
              colors={activeProgram.program.gradient as readonly [string, string, ...string[]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.activeProgramGradient}
            >
              <View style={styles.activeProgramHeader}>
                <View style={styles.activeProgramBadge}>
                  <Ionicons name="flash" size={12} color={colors.background} />
                  <Text style={styles.activeProgramBadgeText}>Active Program</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.8)" />
              </View>
              <View style={styles.activeProgramContent}>
                <Text style={styles.activeProgramIcon}>{activeProgram.program.icon}</Text>
                <View style={styles.activeProgramInfo}>
                  <Text style={styles.activeProgramTitle}>{activeProgram.program.title}</Text>
                  <Text style={styles.activeProgramMeta}>
                    Week {activeProgram.progress.currentWeek} of {activeProgram.program.weeks} · {activeProgram.completedCount}/{activeProgram.program.totalWorkouts} workouts
                  </Text>
                </View>
              </View>
              <View style={styles.activeProgramProgressBg}>
                <View style={[styles.activeProgramProgressFill, { width: `${activeProgram.percent}%` }]} />
              </View>
              <Text style={styles.activeProgramPercent}>{activeProgram.percent}% Complete</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="flame" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>{weekTotalCal.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="time" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>
              {Math.round(WORKOUT_HISTORY.reduce((s, w) => s + w.duration, 0) / WORKOUT_HISTORY.length)}m
            </Text>
            <Text style={styles.statLabel}>Avg Duration</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="trending-up" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>{WORKOUT_HISTORY.length}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
        </View>

        {/* Weekly Progress Chart */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Weekly Progress</Text>
            <View style={styles.weekNavigation}>
              <TouchableOpacity onPress={() => { setWeekOffset(prev => prev - 1); setSelectedBarIndex(null); }} style={styles.weekArrow}>
                <Ionicons name="chevron-back" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
              <Text style={styles.weekLabel}>{weekLabel}</Text>
              <TouchableOpacity
                onPress={() => { if (weekOffset < 0) { setWeekOffset(prev => prev + 1); setSelectedBarIndex(null); } }}
                style={styles.weekArrow}
                disabled={weekOffset >= 0}
              >
                <Ionicons name="chevron-forward" size={18} color={weekOffset >= 0 ? 'rgba(255,255,255,0.15)' : colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.chartContainer}>
            <View style={styles.chartBars}>
              {weekData.map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.chartBarColumn}
                  activeOpacity={0.7}
                  onPress={() => setSelectedBarIndex(selectedBarIndex === index ? null : index)}
                >
                  {selectedBarIndex === index && day.calories > 0 && (
                    <View style={styles.barTooltip}>
                      <Text style={styles.barTooltipText}>{day.calories} cal</Text>
                    </View>
                  )}
                  <View style={styles.chartBarWrapper}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: day.calories > 0
                            ? `${(day.calories / weekMaxCal) * 100}%`
                            : '4%',
                          backgroundColor: day.completed
                            ? selectedBarIndex === index ? '#FFEA00' : colors.primary
                            : 'rgba(255, 255, 255, 0.1)',
                        },
                      ]}
                    />
                  </View>
                  <Text style={[
                    styles.chartDayLabel,
                    day.date.toDateString() === today.toDateString() && styles.chartDayLabelActive,
                  ]}>
                    {day.day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.chartSummary}>
              <View style={styles.chartSummaryItem}>
                <Text style={styles.chartSummaryValue}>{weekTotalCal.toLocaleString()}</Text>
                <Text style={styles.chartSummaryLabel}>Total Cal</Text>
              </View>
              <View style={styles.chartSummaryDivider} />
              <View style={styles.chartSummaryItem}>
                <Text style={styles.chartSummaryValue}>{weekDaysActive}/7</Text>
                <Text style={styles.chartSummaryLabel}>Days Active</Text>
              </View>
              <View style={styles.chartSummaryDivider} />
              <View style={styles.chartSummaryItem}>
                <Text style={styles.chartSummaryValue}>{weekAvgCal}</Text>
                <Text style={styles.chartSummaryLabel}>Avg Cal</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Activity Calendar - Full Month */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Activity Calendar</Text>
          </View>
          <View style={styles.monthCalendarContainer}>
            {/* Month Navigation */}
            <View style={styles.monthHeader}>
              <TouchableOpacity onPress={goToPrevMonth} style={styles.monthArrow}>
                <Ionicons name="chevron-back" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
              <Text style={styles.monthTitle}>
                {MONTH_NAMES[calendarMonth.month]} {calendarMonth.year}
              </Text>
              <TouchableOpacity onPress={goToNextMonth} style={styles.monthArrow}>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Day Headers */}
            <View style={styles.monthDayHeaders}>
              {DAY_LABELS.map((label, i) => (
                <View key={i} style={styles.monthDayHeaderCell}>
                  <Text style={styles.monthDayHeaderText}>{label}</Text>
                </View>
              ))}
            </View>

            {/* Day Grid */}
            <View style={styles.monthGrid}>
              {monthGrid.map((day, index) => {
                if (day === null) {
                  return <View key={`empty-${index}`} style={styles.monthDayCell} />;
                }
                const dayWorkouts = getWorkoutsForDay(day);
                const hasWorkout = dayWorkouts.length > 0;
                const isToday = isDayToday(day);
                const isFuture = isDayFuture(day);
                const isSelected = selectedCalendarDay === day;

                return (
                  <TouchableOpacity
                    key={`day-${day}`}
                    style={styles.monthDayCell}
                    activeOpacity={0.7}
                    onPress={() => setSelectedCalendarDay(isSelected ? null : day)}
                  >
                    <View style={[
                      styles.monthDayCellInner,
                      isToday && styles.monthDayToday,
                      hasWorkout && !isToday && styles.monthDayActive,
                      isSelected && styles.monthDaySelected,
                    ]}>
                      <Text style={[
                        styles.monthDayText,
                        isToday && styles.monthDayTextToday,
                        hasWorkout && !isToday && styles.monthDayTextActive,
                        isFuture && !isToday && styles.monthDayTextFuture,
                        isSelected && styles.monthDayTextSelected,
                      ]}>
                        {day}
                      </Text>
                    </View>
                    {hasWorkout && (
                      <View style={[styles.monthDayDot, isToday && styles.monthDayDotToday]} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Selected Day Details */}
            {selectedCalendarDay !== null && selectedDayWorkouts.length > 0 && (
              <View style={styles.selectedDayDetails}>
                <View style={styles.selectedDayDivider} />
                <Text style={styles.selectedDayTitle}>
                  {new Date(calendarMonth.year, calendarMonth.month, selectedCalendarDay).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </Text>
                {selectedDayWorkouts.map(w => (
                  <TouchableOpacity
                    key={w.id}
                    style={styles.selectedDayWorkout}
                    onPress={() => navigation.navigate('WorkoutDetail', { workoutId: w.workoutId })}
                  >
                    <Text style={styles.selectedDayIcon}>{w.icon}</Text>
                    <View style={styles.selectedDayInfo}>
                      <Text style={styles.selectedDayName}>{w.title}</Text>
                      <Text style={styles.selectedDaySub}>{w.duration}min  •  {w.calories} cal</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {selectedCalendarDay !== null && selectedDayWorkouts.length === 0 && (
              <View style={styles.selectedDayDetails}>
                <View style={styles.selectedDayDivider} />
                <Text style={styles.selectedDayEmpty}>No workouts on this day</Text>
              </View>
            )}
          </View>
        </View>

        {/* Today's Workout */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Workout</Text>
          <TouchableOpacity
            style={styles.workoutCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('WorkoutDetail', { workoutId: 'w1' })}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.workoutGradient}
            >
              <View style={styles.workoutContent}>
                <View style={styles.workoutInfo}>
                  <Text style={styles.workoutTitle}>HIIT Training</Text>
                  <Text style={styles.workoutSubtitle}>30 min • Intermediate</Text>
                  <View style={styles.workoutStats}>
                    <View style={styles.workoutStat}>
                      <Ionicons name="flame" size={16} color={colors.background} />
                      <Text style={styles.workoutStatText}>350 cal</Text>
                    </View>
                    <View style={styles.workoutStat}>
                      <Ionicons name="barbell" size={16} color={colors.background} />
                      <Text style={styles.workoutStatText}>12 exercises</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.playButton}>
                  <Ionicons name="play" size={28} color={colors.background} />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => (navigation as any).navigate('Programs')}
            >
              <View style={styles.actionIconContainer}>
                <Ionicons name="fitness" size={28} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Programs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => (navigation as any).navigate('Community')}
            >
              <View style={styles.actionIconContainer}>
                <Ionicons name="trophy" size={28} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Challenges</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Progress')}
            >
              <View style={styles.actionIconContainer}>
                <Ionicons name="stats-chart" size={28} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Progress</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => (navigation as any).navigate('Community')}
            >
              <View style={styles.actionIconContainer}>
                <Ionicons name="people" size={28} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Community</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Workouts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Workouts</Text>
            <TouchableOpacity onPress={() => (navigation as any).navigate('Workouts')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {WORKOUT_HISTORY.slice(0, 3).map(workout => (
            <TouchableOpacity
              key={workout.id}
              style={styles.recentCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('WorkoutDetail', { workoutId: workout.workoutId })}
            >
              <View style={styles.recentIconContainer}>
                <Text style={{ fontSize: 24 }}>{workout.icon}</Text>
              </View>
              <View style={styles.recentInfo}>
                <Text style={styles.recentTitle}>{workout.title}</Text>
                <Text style={styles.recentSubtitle}>
                  {(() => {
                    const d = new Date(workout.date);
                    const now = new Date();
                    const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
                    if (diff === 0) return `Today • ${workout.duration} min`;
                    if (diff === 1) return `Yesterday • ${workout.duration} min`;
                    return `${diff} days ago • ${workout.duration} min`;
                  })()}
                </Text>
              </View>
              <Text style={styles.recentCalories}>{workout.calories} cal</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.md,
  },
  greeting: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  userName: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.backgroundElevated,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.background,
  },
  // Streak + Level Row
  streakLevelRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  streakCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
  },
  streakGradient: {
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.xs,
  },
  streakEmoji: {
    fontSize: 28,
  },
  streakCount: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
  },
  streakLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  levelCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
  },
  levelGradient: {
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.xs,
  },
  levelIcon: {
    fontSize: 28,
  },
  levelName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  levelBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  levelBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  levelPoints: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  // Stats
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  // Sections
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  seeAllText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  // Weekly Progress
  weekNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  weekArrow: {
    padding: 4,
  },
  weekLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    minWidth: 80,
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    marginBottom: spacing.lg,
  },
  chartBarColumn: {
    flex: 1,
    alignItems: 'center',
  },
  chartBarWrapper: {
    width: 28,
    height: 100,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  chartBar: {
    width: 28,
    borderRadius: 14,
    minHeight: 4,
  },
  barTooltip: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 4,
  },
  barTooltipText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  chartDayLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
    marginTop: spacing.sm,
    fontWeight: typography.weights.medium,
  },
  chartDayLabelActive: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  chartSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: spacing.md,
  },
  chartSummaryItem: {
    alignItems: 'center',
  },
  chartSummaryValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  chartSummaryLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  chartSummaryDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  // Month Calendar
  monthCalendarContainer: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  monthArrow: {
    padding: 6,
  },
  monthTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  monthDayHeaders: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  monthDayHeaderCell: {
    flex: 1,
    alignItems: 'center',
  },
  monthDayHeaderText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textTertiary,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  monthDayCell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    paddingVertical: 4,
  },
  monthDayCellInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthDayToday: {
    backgroundColor: colors.primary,
  },
  monthDayActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  monthDaySelected: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  monthDayText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  monthDayTextToday: {
    color: colors.background,
    fontWeight: typography.weights.bold,
  },
  monthDayTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  monthDayTextFuture: {
    color: 'rgba(255, 255, 255, 0.2)',
  },
  monthDayTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  monthDayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.primary,
    marginTop: 2,
  },
  monthDayDotToday: {
    backgroundColor: colors.background,
  },
  // Selected Day Details
  selectedDayDetails: {
    marginTop: spacing.sm,
  },
  selectedDayDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: spacing.md,
  },
  selectedDayTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  selectedDayWorkout: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.05)',
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.xs,
  },
  selectedDayIcon: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  selectedDayInfo: {
    flex: 1,
  },
  selectedDayName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  selectedDaySub: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  selectedDayEmpty: {
    fontSize: typography.sizes.sm,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  // Today's Workout
  workoutCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  workoutGradient: {
    padding: spacing.lg,
  },
  workoutContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutInfo: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.background,
    marginBottom: spacing.xs,
  },
  workoutSubtitle: {
    fontSize: typography.sizes.base,
    color: 'rgba(0, 0, 0, 0.7)',
    marginBottom: spacing.md,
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
    fontSize: typography.sizes.sm,
    color: colors.background,
    fontWeight: typography.weights.semibold,
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionCard: {
    width: (width - spacing.lg * 2 - spacing.md) / 2,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  actionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  // Recent Workouts
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  recentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  recentInfo: {
    flex: 1,
  },
  recentTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  recentSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  recentCalories: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  // Active Program Widget
  activeProgramCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: 20,
    overflow: 'hidden',
  },
  activeProgramGradient: {
    padding: spacing.lg,
  },
  activeProgramHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  activeProgramBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 10,
  },
  activeProgramBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  activeProgramContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  activeProgramIcon: {
    fontSize: 36,
    marginRight: spacing.md,
  },
  activeProgramInfo: {
    flex: 1,
  },
  activeProgramTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  activeProgramMeta: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  activeProgramProgressBg: {
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  activeProgramProgressFill: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 4,
  },
  activeProgramPercent: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'right',
  },
});
