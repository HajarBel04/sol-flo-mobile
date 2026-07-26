// src/screens/main/WorkoutDetailScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius } from '../../theme';
import { WORKOUTS, Exercise } from '../../data/workouts';

type WorkoutDetailRouteParams = {
  WorkoutDetail: {
    workoutId: string;
    programId?: string;
    weekDay?: string;
  };
};

export const WorkoutDetailScreen = () => {
  const route = useRoute<RouteProp<WorkoutDetailRouteParams, 'WorkoutDetail'>>();
  const navigation = useNavigation<any>();

  const workoutId = route.params?.workoutId;
  const programId = route.params?.programId;
  const weekDay = route.params?.weekDay;
  const workout = WORKOUTS.find((w) => w.id === workoutId) || WORKOUTS[0];

  const [isFavorite, setIsFavorite] = useState(false);
  const [expandedExerciseIds, setExpandedExerciseIds] = useState<Set<string>>(new Set());

  const toggleExercise = (exerciseId: string) => {
    setExpandedExerciseIds((prev) => {
      const next = new Set(prev);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return next;
    });
  };

  const handleStartWorkout = () => {
    navigation.navigate('ActiveWorkout', {
      workoutId: workout.id,
      ...(programId && weekDay ? { programId, weekDay } : {}),
    });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner':
        return colors.success;
      case 'Intermediate':
        return colors.warning;
      case 'Advanced':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const formatRestTime = (seconds: number) => {
    if (seconds === 0) return 'No rest';
    if (seconds < 60) return `${seconds}s rest`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}m ${secs}s rest` : `${mins}m rest`;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Gradient */}
        <LinearGradient
          colors={workout.gradient as readonly [string, string, ...string[]]}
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
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => setIsFavorite(!isFavorite)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={24}
                color={isFavorite ? colors.error : colors.textPrimary}
              />
            </TouchableOpacity>
          </View>

          {/* Workout Icon */}
          <View style={styles.workoutIconContainer}>
            <Text style={styles.workoutIcon}>{workout.icon}</Text>
          </View>

          {/* Workout Title */}
          <Text style={styles.workoutTitle}>{workout.title}</Text>

          {/* Category Badge */}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{workout.category}</Text>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="speedometer-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{workout.level}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{workout.duration} min</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="flame-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{workout.calories} cal</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Description */}
        <View style={styles.descriptionSection}>
          <Text style={styles.descriptionText}>{workout.description}</Text>
        </View>

        {/* Exercises Section */}
        <View style={styles.exercisesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Exercises</Text>
            <Text style={styles.exerciseCount}>
              {workout.exercises.length} exercises
            </Text>
          </View>

          {workout.exercises.map((exercise: Exercise, index: number) => {
            const isExpanded = expandedExerciseIds.has(exercise.id);

            return (
              <TouchableOpacity
                key={exercise.id}
                style={styles.exerciseCard}
                onPress={() => toggleExercise(exercise.id)}
                activeOpacity={0.8}
              >
                <View style={styles.exerciseRow}>
                  {/* Exercise Number */}
                  <View style={styles.exerciseNumberContainer}>
                    <Text style={styles.exerciseNumber}>{index + 1}</Text>
                  </View>

                  {/* Exercise Info */}
                  <View style={styles.exerciseInfo}>
                    <View style={styles.exerciseNameRow}>
                      <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
                      <Text style={styles.exerciseName}>{exercise.name}</Text>
                    </View>

                    <View style={styles.exerciseDetails}>
                      <View style={styles.exerciseDetail}>
                        <Ionicons
                          name="repeat-outline"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={styles.exerciseDetailText}>
                          {exercise.sets} x {exercise.reps}
                        </Text>
                      </View>

                      <View style={styles.exerciseDetail}>
                        <Ionicons
                          name="body-outline"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={styles.exerciseDetailText}>
                          {exercise.muscleGroup}
                        </Text>
                      </View>

                      <View style={styles.exerciseDetail}>
                        <Ionicons
                          name="timer-outline"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={styles.exerciseDetailText}>
                          {formatRestTime(exercise.restSeconds)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Expand Icon */}
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.textTertiary}
                  />
                </View>

                {/* Expanded Instructions */}
                {isExpanded && (
                  <View style={styles.instructionsContainer}>
                    <View style={styles.instructionsDivider} />
                    <Text style={styles.instructionsLabel}>Instructions</Text>
                    <Text style={styles.instructionsText}>
                      {exercise.instructions}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bottom spacer for the fixed button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Fixed Start Workout Button */}
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleStartWorkout}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.startButtonGradient}
          >
            <Ionicons name="play-circle" size={24} color={colors.background} />
            <Text style={styles.startButtonText}>Start Workout</Text>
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
  workoutIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  workoutIcon: {
    fontSize: 40,
  },
  workoutTitle: {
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

  // Exercises
  exercisesSection: {
    paddingHorizontal: spacing.lg,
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
  },
  exerciseCount: {
    fontSize: typography.sizes.sm,
    color: colors.textTertiary,
  },
  exerciseCard: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.08)',
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseNumberContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  exerciseNumber: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  exerciseIcon: {
    fontSize: 18,
  },
  exerciseName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  exerciseDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  exerciseDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  exerciseDetailText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },

  // Instructions (expanded)
  instructionsContainer: {
    marginTop: spacing.sm,
  },
  instructionsDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: spacing.sm,
  },
  instructionsLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  instructionsText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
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
