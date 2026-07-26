// src/screens/main/AchievementsScreen.tsx
import React, { useState, useMemo } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius } from '../../theme';
import { BADGES, Badge } from '../../data/community';
import { useChallenge } from '../../contexts/ChallengeContext';

type FilterTab = 'all' | 'workout' | 'challenge' | 'streak' | 'social' | 'milestone';

export const AchievementsScreen = () => {
  const navigation = useNavigation<any>();
  const { achievements, hasBadge, totalPoints } = useChallenge();
  const [selectedTab, setSelectedTab] = useState<FilterTab>('all');

  const earnedCount = achievements.length;
  const totalBadges = BADGES.length;

  const filteredBadges = useMemo(() => {
    if (selectedTab === 'all') return BADGES;
    return BADGES.filter((b) => b.category === selectedTab);
  }, [selectedTab]);

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'workout', label: 'Workout' },
    { key: 'streak', label: 'Streak' },
    { key: 'challenge', label: 'Challenge' },
    { key: 'social', label: 'Social' },
    { key: 'milestone', label: 'Milestone' },
  ];

  const renderBadge = (badge: Badge) => {
    const earned = hasBadge(badge.id);
    const achievement = achievements.find((a) => a.badgeId === badge.id);

    return (
      <View
        key={badge.id}
        style={[styles.badgeCard, !earned && styles.badgeCardLocked]}
      >
        <LinearGradient
          colors={
            earned
              ? (badge.gradient as readonly [string, string, ...string[]])
              : (['#333', '#222'] as readonly [string, string, ...string[]])
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.badgeIconBg}
        >
          <Text style={[styles.badgeIcon, !earned && styles.badgeIconLocked]}>
            {badge.icon}
          </Text>
          {!earned && (
            <View style={styles.lockOverlay}>
              <Ionicons name="lock-closed" size={16} color="rgba(255,255,255,0.5)" />
            </View>
          )}
        </LinearGradient>

        <View style={styles.badgeInfo}>
          <Text style={[styles.badgeName, !earned && styles.textLocked]}>
            {badge.name}
          </Text>
          <Text style={[styles.badgeDescription, !earned && styles.textLocked]}>
            {badge.description}
          </Text>

          <View style={styles.badgeMeta}>
            <View style={styles.badgePoints}>
              <Ionicons
                name="star"
                size={12}
                color={earned ? colors.primary : colors.textTertiary}
              />
              <Text style={[styles.badgePointsText, earned && { color: colors.primary }]}>
                {badge.points} pts
              </Text>
            </View>

            {earned && achievement ? (
              <Text style={styles.earnedDate}>
                Earned {new Date(achievement.earnedAt).toLocaleDateString()}
              </Text>
            ) : (
              <Text style={styles.requirementText}>{badge.requirement}</Text>
            )}
          </View>
        </View>

        {earned && (
          <Ionicons name="checkmark-circle" size={24} color={colors.success} />
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Achievements</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Points Summary */}
      <View style={styles.summarySection}>
        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.summaryCard}
        >
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalPoints.toLocaleString()}</Text>
            <Text style={styles.summaryLabel}>Total Points</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{earnedCount}/{totalBadges}</Text>
            <Text style={styles.summaryLabel}>Badges Earned</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {Math.round((earnedCount / totalBadges) * 100)}%
            </Text>
            <Text style={styles.summaryLabel}>Complete</Text>
          </View>
        </LinearGradient>
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContainer}
      >
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, selectedTab === tab.key && styles.tabActive]}
            onPress={() => setSelectedTab(tab.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, selectedTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Badges List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Earned badges first, then locked */}
        {filteredBadges
          .sort((a, b) => {
            const aEarned = hasBadge(a.id) ? 0 : 1;
            const bEarned = hasBadge(b.id) ? 0 : 1;
            return aEarned - bEarned;
          })
          .map(renderBadge)}
      </ScrollView>
    </View>
  );
};

const TOP_PADDING = Platform.OS === 'ios' ? 60 : 40;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: TOP_PADDING,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.backgroundElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  headerRight: {
    width: 44,
  },

  // Summary
  summarySection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  summaryCard: {
    flexDirection: 'row',
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.extrabold,
    color: colors.background,
    marginBottom: spacing.xs,
  },
  summaryLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    color: 'rgba(0, 0, 0, 0.6)',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },

  // Tabs
  tabsScroll: {
    marginBottom: spacing.md,
    flexGrow: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  tab: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 12,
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
    color: colors.textPrimary,
  },
  tabTextActive: {
    color: colors.background,
  },

  // Badges List
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  badgeCardLocked: {
    borderColor: 'rgba(255, 255, 255, 0.05)',
    opacity: 0.7,
  },
  badgeIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  badgeIcon: {
    fontSize: 28,
  },
  badgeIconLocked: {
    opacity: 0.3,
  },
  lockOverlay: {
    position: 'absolute',
  },
  badgeInfo: {
    flex: 1,
  },
  badgeName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  badgeDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  badgeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badgePoints: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgePointsText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textTertiary,
  },
  earnedDate: {
    fontSize: typography.sizes.xs,
    color: colors.success,
    fontWeight: typography.weights.medium,
  },
  requirementText: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
  },
  textLocked: {
    color: colors.textTertiary,
  },
});
