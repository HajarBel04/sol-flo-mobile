// src/screens/main/ActiveWorkoutScreen.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';
import { WORKOUTS, Exercise } from '../../data/workouts';
import { useProgram } from '../../contexts/ProgramContext';

const { width } = Dimensions.get('window');
const TOP_PADDING = Platform.OS === 'ios' ? 60 : 40;

const formatTime = (totalSeconds: number): string => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const ActiveWorkoutScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { completeWorkout: completeProgramWorkout } = useProgram();

  const workoutId = route.params?.workoutId;
  const programId = route.params?.programId as string | undefined;
  const weekDay = route.params?.weekDay as string | undefined;
  const workout = WORKOUTS.find((w) => w.id === workoutId) || WORKOUTS[0];
  const exercises = workout.exercises;

  // State
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);

  // Refs
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const workoutTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const currentExercise: Exercise = exercises[currentExerciseIndex];
  const totalExercises = exercises.length;
  const progressPercentage =
    completedExercises.length / totalExercises;

  // Workout elapsed timer
  useEffect(() => {
    if (!isPaused && !isCompleted) {
      workoutTimerRef.current = setInterval(() => {
        setTotalElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (workoutTimerRef.current) {
        clearInterval(workoutTimerRef.current);
      }
    };
  }, [isPaused, isCompleted]);

  // Rest countdown timer
  useEffect(() => {
    if (isResting && restTimeRemaining > 0 && !isPaused) {
      restTimerRef.current = setInterval(() => {
        setRestTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsResting(false);
            if (restTimerRef.current) clearInterval(restTimerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (restTimerRef.current) {
        clearInterval(restTimerRef.current);
      }
    };
  }, [isResting, isPaused]);

  // Mark program workout as completed
  useEffect(() => {
    if (isCompleted && programId && weekDay) {
      completeProgramWorkout(programId, weekDay);
    }
  }, [isCompleted, programId, weekDay, completeProgramWorkout]);

  // Pulse animation for rest timer
  useEffect(() => {
    if (isResting) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isResting, pulseAnim]);

  const handleCompleteSet = useCallback(() => {
    if (isResting) return;

    if (currentSet < currentExercise.sets) {
      // More sets remaining for this exercise
      setCurrentSet((prev) => prev + 1);
      if (currentExercise.restSeconds > 0) {
        setIsResting(true);
        setRestTimeRemaining(currentExercise.restSeconds);
      }
    } else {
      // All sets completed for this exercise
      setCompletedExercises((prev) => [...prev, currentExercise.id]);

      if (currentExerciseIndex < totalExercises - 1) {
        // Move to next exercise
        if (currentExercise.restSeconds > 0) {
          setIsResting(true);
          setRestTimeRemaining(currentExercise.restSeconds);
        }
        setCurrentExerciseIndex((prev) => prev + 1);
        setCurrentSet(1);
      } else {
        // Workout complete
        setIsCompleted(true);
      }
    }
  }, [currentSet, currentExercise, currentExerciseIndex, totalExercises, isResting]);

  const handleSkipExercise = useCallback(() => {
    if (isResting) {
      setIsResting(false);
      setRestTimeRemaining(0);
    }

    if (currentExerciseIndex < totalExercises - 1) {
      setCompletedExercises((prev) => [...prev, currentExercise.id]);
      setCurrentExerciseIndex((prev) => prev + 1);
      setCurrentSet(1);
    } else {
      setCompletedExercises((prev) => [...prev, currentExercise.id]);
      setIsCompleted(true);
    }
  }, [currentExerciseIndex, totalExercises, currentExercise, isResting]);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleQuit = useCallback(() => {
    Alert.alert(
      'Quit Workout',
      'Are you sure you want to quit this workout? Your progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Quit',
          style: 'destructive',
          onPress: () => {
            navigation.goBack();
          },
        },
      ]
    );
  }, [navigation]);

  const handleDone = useCallback(() => {
    try {
      navigation.navigate('Tabs');
    } catch {
      navigation.goBack();
      navigation.goBack();
    }
  }, [navigation]);

  const estimatedCalories = Math.round(
    (totalElapsedSeconds / (workout.duration * 60)) * workout.calories
  );

  // Completion screen
  if (isCompleted) {
    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.completionContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.completionIconContainer}>
            <Text style={styles.completionEmoji}>{workout.icon}</Text>
          </View>

          <Text style={styles.completionTitle}>Great Job!</Text>
          <Text style={styles.completionSubtitle}>
            You completed {workout.title}
          </Text>

          <View style={styles.completionStatsContainer}>
            <View style={styles.completionStatCard}>
              <Ionicons name="time-outline" size={28} color={colors.primary} />
              <Text style={styles.completionStatValue}>
                {formatTime(totalElapsedSeconds)}
              </Text>
              <Text style={styles.completionStatLabel}>Total Time</Text>
            </View>

            <View style={styles.completionStatCard}>
              <Ionicons
                name="checkmark-circle-outline"
                size={28}
                color={colors.success}
              />
              <Text style={styles.completionStatValue}>
                {completedExercises.length}
              </Text>
              <Text style={styles.completionStatLabel}>Exercises</Text>
            </View>

            <View style={styles.completionStatCard}>
              <Ionicons
                name="flame-outline"
                size={28}
                color={colors.error}
              />
              <Text style={styles.completionStatValue}>
                {estimatedCalories}
              </Text>
              <Text style={styles.completionStatLabel}>Calories</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.doneButton} onPress={handleDone}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // Active workout screen
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleQuit} style={styles.quitButton}>
          <Ionicons name="close" size={28} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.timerContainer}>
          <Ionicons
            name="time-outline"
            size={18}
            color={colors.primary}
          />
          <Text style={styles.timerText}>
            {formatTime(totalElapsedSeconds)}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleTogglePause}
          style={styles.pauseButton}
        >
          <Ionicons
            name={isPaused ? 'play' : 'pause'}
            size={24}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progressPercentage * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {completedExercises.length} / {totalExercises} exercises
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Rest Timer Overlay */}
        {isResting ? (
          <View style={styles.restContainer}>
            <Text style={styles.restLabel}>REST</Text>
            <Animated.View
              style={[
                styles.restCircle,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <Text style={styles.restCountdown}>
                {restTimeRemaining}
              </Text>
              <Text style={styles.restSeconds}>seconds</Text>
            </Animated.View>
            <Text style={styles.restNextUp}>
              Next:{' '}
              {currentSet <= currentExercise.sets
                ? `Set ${currentSet} of ${currentExercise.sets}`
                : currentExerciseIndex < totalExercises - 1
                ? exercises[currentExerciseIndex].name
                : 'Final exercise!'}
            </Text>
            <TouchableOpacity
              style={styles.skipRestButton}
              onPress={() => {
                setIsResting(false);
                setRestTimeRemaining(0);
              }}
            >
              <Text style={styles.skipRestButtonText}>Skip Rest</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Exercise Number */}
            <Text style={styles.exerciseNumber}>
              Exercise {currentExerciseIndex + 1} of {totalExercises}
            </Text>

            {/* Exercise Icon */}
            <View style={styles.exerciseIconContainer}>
              <Text style={styles.exerciseIcon}>{currentExercise.icon}</Text>
            </View>

            {/* Exercise Name */}
            <Text style={styles.exerciseName}>{currentExercise.name}</Text>

            {/* Muscle Group Tag */}
            <View style={styles.muscleGroupTag}>
              <Text style={styles.muscleGroupText}>
                {currentExercise.muscleGroup}
              </Text>
            </View>

            {/* Sets and Reps */}
            <View style={styles.setsRepsContainer}>
              <View style={styles.setsRepsCard}>
                <Text style={styles.setsRepsLabel}>SET</Text>
                <Text style={styles.setsRepsValue}>
                  {currentSet}{' '}
                  <Text style={styles.setsRepsTotal}>
                    / {currentExercise.sets}
                  </Text>
                </Text>
              </View>
              <View style={styles.setsRepsDivider} />
              <View style={styles.setsRepsCard}>
                <Text style={styles.setsRepsLabel}>REPS</Text>
                <Text style={styles.setsRepsValue}>
                  {currentExercise.reps}
                </Text>
              </View>
            </View>

            {/* Instructions */}
            <View style={styles.instructionsContainer}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.instructionsText}>
                {currentExercise.instructions}
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      {/* Bottom Controls */}
      {!isResting && (
        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkipExercise}
          >
            <Ionicons
              name="play-skip-forward"
              size={20}
              color={colors.textSecondary}
            />
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.completeSetButton}
            onPress={handleCompleteSet}
          >
            <Ionicons
              name="checkmark-circle"
              size={24}
              color={colors.background}
            />
            <Text style={styles.completeSetButtonText}>
              {currentSet >= currentExercise.sets &&
              currentExerciseIndex >= totalExercises - 1
                ? 'Finish Workout'
                : currentSet >= currentExercise.sets
                ? 'Next Exercise'
                : 'Complete Set'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Paused Overlay */}
      {isPaused && (
        <View style={styles.pausedOverlay}>
          <Ionicons name="pause-circle" size={80} color={colors.primary} />
          <Text style={styles.pausedText}>PAUSED</Text>
          <TouchableOpacity
            style={styles.resumeButton}
            onPress={handleTogglePause}
          >
            <Ionicons name="play" size={24} color={colors.background} />
            <Text style={styles.resumeButtonText}>Resume</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: TOP_PADDING,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  quitButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundTertiary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
  },
  timerText: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    fontVariant: ['tabular-nums'],
  },
  pauseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Progress Bar
  progressBarContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    color: colors.textTertiary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    marginTop: spacing.xs,
    textAlign: 'center',
  },

  // Scroll Content
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
    alignItems: 'center',
  },

  // Exercise Display
  exerciseNumber: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: spacing.lg,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  exerciseIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  exerciseIcon: {
    fontSize: 48,
  },
  exerciseName: {
    color: colors.textPrimary,
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.extrabold,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  muscleGroupTag: {
    backgroundColor: colors.backgroundElevated,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  muscleGroupText: {
    color: colors.primary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // Sets and Reps
  setsRepsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 16,
    marginTop: spacing.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    width: '100%',
  },
  setsRepsCard: {
    flex: 1,
    alignItems: 'center',
  },
  setsRepsLabel: {
    color: colors.textTertiary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    letterSpacing: 2,
    marginBottom: spacing.xs,
  },
  setsRepsValue: {
    color: colors.textPrimary,
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.extrabold,
  },
  setsRepsTotal: {
    color: colors.textTertiary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.medium,
  },
  setsRepsDivider: {
    width: 1,
    height: 50,
    backgroundColor: colors.backgroundElevated,
    marginHorizontal: spacing.md,
  },

  // Instructions
  instructionsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.lg,
    width: '100%',
    gap: spacing.sm,
  },
  instructionsText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.regular,
    lineHeight: 20,
    flex: 1,
  },

  // Rest Timer
  restContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  restLabel: {
    color: colors.primary,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.extrabold,
    letterSpacing: 4,
    marginBottom: spacing.lg,
  },
  restCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 4,
    borderColor: colors.primary,
    backgroundColor: colors.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restCountdown: {
    color: colors.textPrimary,
    fontSize: typography.sizes['5xl'],
    fontWeight: typography.weights.extrabold,
    fontVariant: ['tabular-nums'],
  },
  restSeconds: {
    color: colors.textTertiary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: -4,
  },
  restNextUp: {
    color: colors.textSecondary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
  skipRestButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.textTertiary,
  },
  skipRestButtonText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },

  // Bottom Controls
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 40 : spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.backgroundElevated,
    gap: spacing.md,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: 14,
    backgroundColor: colors.backgroundElevated,
    gap: spacing.xs,
    minWidth: 80,
  },
  skipButtonText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  completeSetButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 14,
    backgroundColor: colors.primary,
    gap: spacing.sm,
  },
  completeSetButtonText: {
    color: colors.background,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },

  // Paused Overlay
  pausedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  pausedText: {
    color: colors.textPrimary,
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.extrabold,
    letterSpacing: 4,
    marginTop: spacing.lg,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 30,
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  resumeButtonText: {
    color: colors.background,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },

  // Completion Screen
  completionContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  completionIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
    marginBottom: spacing.lg,
  },
  completionEmoji: {
    fontSize: 56,
  },
  completionTitle: {
    color: colors.primary,
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.extrabold,
    textAlign: 'center',
  },
  completionSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  completionStatsContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  completionStatCard: {
    flex: 1,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  completionStatValue: {
    color: colors.textPrimary,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.extrabold,
  },
  completionStatLabel: {
    color: colors.textTertiary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  doneButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  doneButtonText: {
    color: colors.background,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
});
