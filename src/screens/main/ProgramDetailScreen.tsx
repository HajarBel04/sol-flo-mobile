// src/screens/main/ProgramDetailScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius } from '../../theme';
import { PROGRAMS } from '../../data/programs';
import { useProgram } from '../../contexts/ProgramContext';

type ProgramDetailRouteParams = {
  ProgramDetail: {
    programId: string;
  };
};

export const ProgramDetailScreen = () => {
  const route = useRoute<RouteProp<ProgramDetailRouteParams, 'ProgramDetail'>>();
  const navigation = useNavigation<any>();

  const programId = route.params?.programId;
  const program = PROGRAMS.find((p) => p.id === programId) || PROGRAMS[0];
  const { getProgress, isEnrolled: checkEnrolled, enrollInProgram } = useProgram();

  const progress = getProgress(programId);
  const enrolled = checkEnrolled(programId);

  const [selectedWeek, setSelectedWeek] = useState(
    enrolled && progress ? progress.currentWeek : 1,
  );

  const currentWeekData = program.schedule.find((w) => w.week === selectedWeek);

  const completedCount = progress ? progress.completedWorkouts.length : 0;
  const progressPercent = program.totalWorkouts > 0
    ? Math.round((completedCount / program.totalWorkouts) * 100)
    : 0;

  const isWorkoutCompleted = (weekNum: number, dayNum: number): boolean => {
    if (!progress) return false;
    return progress.completedWorkouts.includes(`${weekNum}-${dayNum}`);
  };

  const handleDayPress = (workoutId: string | null, weekNum: number, dayNum: number) => {
    if (workoutId) {
      navigation.navigate('WorkoutDetail', {
        workoutId,
        programId,
        weekDay: `${weekNum}-${dayNum}`,
      });
    }
  };

  const handleStartProgram = () => {
    if (enrolled) {
      // Continue - navigate to first incomplete workout of current week
      if (currentWeekData) {
        const nextWorkout = currentWeekData.days.find(
          (d) => !d.isRest && d.workoutId && !isWorkoutCompleted(selectedWeek, d.day)
        );
        if (nextWorkout?.workoutId) {
          navigation.navigate('WorkoutDetail', {
            workoutId: nextWorkout.workoutId,
            programId,
            weekDay: `${selectedWeek}-${nextWorkout.day}`,
          });
          return;
        }
      }
      Alert.alert('All Done', 'You\'ve completed all workouts for this week!');
    } else {
      Alert.alert(
        'Start Program',
        `Begin ${program.title}? This ${program.duration} program includes ${program.totalWorkouts} workouts.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Start',
            onPress: () => {
              enrollInProgram(programId);
              Alert.alert('Enrolled!', `You've started ${program.title}. Let's go!`);
            },
          },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Gradient */}
        <LinearGradient
          colors={program.gradient as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          {/* Navigation Bar */}
          <View style={styles.navBar}>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <View style={{ width: 44 }} />
          </View>

          {/* Program Icon */}
          <View style={styles.programIconContainer}>
            <Text style={styles.programIcon}>{program.icon}</Text>
          </View>

          {/* Program Title */}
          <Text style={styles.programTitle}>{program.title}</Text>

          {/* Category Badge */}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{program.category}</Text>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="speedometer-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{program.level}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{program.duration}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="barbell-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{program.totalWorkouts} workouts</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Description Section */}
        <View style={styles.descriptionSection}>
          <Text style={styles.descriptionText}>{program.description}</Text>
        </View>

        {/* Goals Section */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Goals</Text>
          {program.goals.map((goal, index) => (
            <View key={index} style={styles.goalItem}>
              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color={colors.primary}
              />
              <Text style={styles.goalText}>{goal}</Text>
            </View>
          ))}
        </View>

        {/* Progress Section (only if enrolled) */}
        {enrolled && progress && (
          <View style={styles.progressSection}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressWeekText}>
                  Week {progress.currentWeek} of {program.weeks}
                </Text>
                <Text style={styles.progressPercentText}>{progressPercent}%</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${progressPercent}%` },
                  ]}
                />
              </View>
              <Text style={styles.progressDetailText}>
                {completedCount} of {program.totalWorkouts} workouts completed
              </Text>
            </View>
          </View>
        )}

        {/* Schedule Section */}
        <View style={styles.scheduleSection}>
          <Text style={styles.sectionTitle}>Schedule</Text>

          {/* Week Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.weekSelectorContent}
            style={styles.weekSelector}
          >
            {program.schedule.map((week) => (
              <TouchableOpacity
                key={week.week}
                style={[
                  styles.weekPill,
                  selectedWeek === week.week && styles.weekPillActive,
                ]}
                onPress={() => setSelectedWeek(week.week)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.weekPillText,
                    selectedWeek === week.week && styles.weekPillTextActive,
                  ]}
                >
                  Week {week.week}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Week Focus */}
          {currentWeekData && (
            <View style={styles.weekFocusContainer}>
              <Ionicons name="flag-outline" size={16} color={colors.primary} />
              <Text style={styles.weekFocusText}>
                Focus: {currentWeekData.focus}
              </Text>
            </View>
          )}

          {/* Day Cards */}
          {currentWeekData &&
            currentWeekData.days.map((day) => {
              const completed = isWorkoutCompleted(selectedWeek, day.day);

              if (day.isRest) {
                return (
                  <View key={day.day} style={styles.dayCard}>
                    <View style={styles.dayCardLeft}>
                      <View style={styles.dayNameContainer}>
                        <Text style={styles.dayName}>{day.dayName}</Text>
                      </View>
                      <View style={styles.dayInfo}>
                        <Text style={styles.dayTitleRest}>Rest Day</Text>
                      </View>
                    </View>
                    <Ionicons name="moon-outline" size={22} color={colors.textTertiary} />
                  </View>
                );
              }

              return (
                <TouchableOpacity
                  key={day.day}
                  style={styles.dayCard}
                  onPress={() => handleDayPress(day.workoutId, selectedWeek, day.day)}
                  activeOpacity={0.8}
                >
                  <View style={styles.dayCardLeft}>
                    <View style={styles.dayNameContainer}>
                      <Text style={styles.dayName}>{day.dayName}</Text>
                    </View>
                    <View style={styles.dayInfo}>
                      <Text style={styles.dayTitle}>{day.title}</Text>
                    </View>
                  </View>
                  {completed ? (
                    <Ionicons name="checkmark-circle" size={26} color={colors.success} />
                  ) : (
                    <View style={styles.playButton}>
                      <Ionicons name="play" size={18} color={colors.textPrimary} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
        </View>

        {/* Bottom spacer for the fixed button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Fixed Button */}
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity
          style={styles.startButton}
          activeOpacity={0.9}
          onPress={handleStartProgram}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.startButtonGradient}
          >
            <Ionicons
              name={enrolled ? 'arrow-forward-circle' : 'play-circle'}
              size={24}
              color={colors.background}
            />
            <Text style={styles.startButtonText}>
              {enrolled ? 'Continue Program' : 'Start Program'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const TOP_PADDING = Platform.OS === 'ios' ? 60 : 40;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.md,
  },

  // Header Gradient
  headerGradient: {
    paddingTop: TOP_PADDING,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.lg,
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  programIconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  programIcon: {
    fontSize: 44,
  },
  programTitle: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.extrabold,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  categoryBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
  },
  categoryBadgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  statItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  statValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },

  // Description
  descriptionSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  descriptionText: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    lineHeight: 24,
  },

  // Goals
  goalsSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  goalText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    lineHeight: 22,
  },

  // Progress
  progressSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  progressCard: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.08)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progressWeekText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  progressPercentText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
  },
  progressDetailText: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
  },

  // Schedule
  scheduleSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  weekSelector: {
    marginBottom: spacing.md,
  },
  weekSelectorContent: {
    gap: spacing.sm,
  },
  weekPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  weekPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  weekPillText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  weekPillTextActive: {
    color: colors.background,
  },
  weekFocusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  weekFocusText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },

  // Day Cards
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.08)',
  },
  dayCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dayNameContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  dayName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  dayInfo: {
    flex: 1,
  },
  dayTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  dayTitleRest: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.textTertiary,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Bottom Button
  bottomButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 215, 0, 0.1)',
  },
  startButton: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  startButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  startButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
});