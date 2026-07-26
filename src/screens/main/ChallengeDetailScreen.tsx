// src/screens/main/ChallengeDetailScreen.tsx
import React from 'react';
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
import { CHALLENGES } from '../../data/community';
import { useChallenge } from '../../contexts/ChallengeContext';

type ChallengeDetailRouteParams = {
  ChallengeDetail: { challengeId: string };
};

export const ChallengeDetailScreen = () => {
  const route = useRoute<RouteProp<ChallengeDetailRouteParams, 'ChallengeDetail'>>();
  const navigation = useNavigation<any>();
  const { isJoined, joinChallenge, getProgress } = useChallenge();

  const challengeId = route.params?.challengeId;
  const challenge = CHALLENGES.find((c) => c.id === challengeId);
  const joined = isJoined(challengeId);
  const progress = getProgress(challengeId);

  if (!challenge) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Challenge not found</Text>
      </View>
    );
  }

  const progressPercent = progress
    ? Math.round((progress.progress / challenge.total) * 100)
    : 0;

  const handleJoin = () => {
    joinChallenge(challengeId);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header Gradient */}
        <LinearGradient
          colors={challenge.gradient as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          {/* Nav Bar */}
          <View style={styles.navBar}>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.navButton} activeOpacity={0.7}>
              <Ionicons name="share-outline" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Icon */}
          <View style={styles.iconContainer}>
            <Text style={styles.iconText}>{challenge.icon}</Text>
          </View>

          <Text style={styles.title}>{challenge.title}</Text>

          {/* Status Badge */}
          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>
              {challenge.isUpcoming
                ? `Starts ${challenge.startDate}`
                : joined
                ? 'Joined'
                : 'Open'}
            </Text>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="people" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{challenge.participants.toLocaleString()}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="time" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>
                {challenge.isUpcoming ? 'Upcoming' : `${challenge.daysLeft}d left`}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="trophy" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{challenge.reward} pts</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.descriptionText}>{challenge.description}</Text>
        </View>

        {/* Progress (if joined) */}
        {joined && progress && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressValue}>
                  {progress.progress}
                  <Text style={styles.progressUnit}> / {challenge.total} {challenge.unit}</Text>
                </Text>
                <Text style={styles.progressPercent}>{progressPercent}%</Text>
              </View>
              <View style={styles.progressBarBg}>
                <LinearGradient
                  colors={challenge.gradient as readonly [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressBarFill, { width: `${progressPercent}%` }]}
                />
              </View>
              {progress.isCompleted && (
                <View style={styles.completedBanner}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                  <Text style={styles.completedText}>Challenge Completed!</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Goal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Goal</Text>
          <View style={styles.goalCard}>
            <View style={styles.goalRow}>
              <View style={styles.goalIconBg}>
                <Ionicons name="flag" size={20} color={colors.primary} />
              </View>
              <View style={styles.goalInfo}>
                <Text style={styles.goalLabel}>Target</Text>
                <Text style={styles.goalValue}>
                  {challenge.total} {challenge.unit}
                </Text>
              </View>
            </View>
            <View style={styles.goalRow}>
              <View style={styles.goalIconBg}>
                <Ionicons name="calendar" size={20} color={colors.primary} />
              </View>
              <View style={styles.goalInfo}>
                <Text style={styles.goalLabel}>Duration</Text>
                <Text style={styles.goalValue}>
                  {challenge.startDate} — {challenge.endDate}
                </Text>
              </View>
            </View>
            <View style={styles.goalRow}>
              <View style={styles.goalIconBg}>
                <Ionicons name="star" size={20} color={colors.primary} />
              </View>
              <View style={styles.goalInfo}>
                <Text style={styles.goalLabel}>Reward</Text>
                <Text style={styles.goalValue}>{challenge.reward} points</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Rules */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rules</Text>
          <View style={styles.rulesCard}>
            {challenge.rules.map((rule, index) => (
              <View key={index} style={styles.ruleRow}>
                <View style={styles.ruleBullet}>
                  <Text style={styles.ruleBulletText}>{index + 1}</Text>
                </View>
                <Text style={styles.ruleText}>{rule}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action */}
      {!joined && !challenge.isUpcoming && (
        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity
            style={styles.joinButton}
            onPress={handleJoin}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={challenge.gradient as readonly [string, string, ...string[]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.joinButtonGradient}
            >
              <Ionicons name="flash" size={24} color={colors.background} />
              <Text style={styles.joinButtonText}>Join Challenge</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      {joined && progress && !progress.isCompleted && (
        <View style={styles.bottomButtonContainer}>
          <View style={styles.bottomProgressRow}>
            <View style={styles.bottomProgressInfo}>
              <Text style={styles.bottomProgressLabel}>Your Progress</Text>
              <Text style={styles.bottomProgressValue}>
                {progress.progress} / {challenge.total} {challenge.unit}
              </Text>
            </View>
            <Text style={styles.bottomProgressPercent}>{progressPercent}%</Text>
          </View>
        </View>
      )}

      {joined && progress?.isCompleted && (
        <View style={styles.bottomButtonContainer}>
          <View style={styles.completedBottomRow}>
            <Ionicons name="trophy" size={24} color={colors.primary} />
            <View style={styles.completedBottomInfo}>
              <Text style={styles.completedBottomTitle}>Challenge Complete!</Text>
              <Text style={styles.completedBottomReward}>+{challenge.reward} points earned</Text>
            </View>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
          </View>
        </View>
      )}

      {challenge.isUpcoming && (
        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity style={styles.joinButton} activeOpacity={0.9}>
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.joinButtonGradient}
            >
              <Ionicons name="notifications" size={24} color={colors.background} />
              <Text style={styles.joinButtonText}>Notify Me When It Starts</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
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
  errorText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.base,
    textAlign: 'center',
    marginTop: 100,
  },

  // Header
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
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconText: {
    fontSize: 40,
  },
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.extrabold,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  statusBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
  },
  statusBadgeText: {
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

  // Sections
  section: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  descriptionText: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    lineHeight: 24,
  },

  // Progress
  progressCard: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  progressValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  progressUnit: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.regular,
    color: colors.textSecondary,
  },
  progressPercent: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  completedText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.success,
  },

  // Goal
  goalCard: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
    gap: spacing.md,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  goalIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalInfo: {
    flex: 1,
  },
  goalLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  goalValue: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },

  // Rules
  rulesCard: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
    gap: spacing.sm,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  ruleBullet: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ruleBulletText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  ruleText: {
    flex: 1,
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
  joinButton: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  joinButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  joinButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },

  // Bottom progress (joined, in progress)
  bottomProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  bottomProgressInfo: {
    flex: 1,
  },
  bottomProgressLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  bottomProgressValue: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  bottomProgressPercent: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },

  // Bottom completed
  completedBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  completedBottomInfo: {
    flex: 1,
  },
  completedBottomTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  completedBottomReward: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
});
