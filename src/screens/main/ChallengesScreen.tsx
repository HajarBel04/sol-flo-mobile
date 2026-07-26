// src/screens/main/ChallengesScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';
import { CHALLENGES, LEADERBOARD } from '../../data/community';
import { useChallenge } from '../../contexts/ChallengeContext';
import { MainStackNavigationProp } from '../../navigation/types';

export const ChallengesScreen = () => {
  const navigation = useNavigation<MainStackNavigationProp>();
  const { posts, likedPosts, toggleLike, getProgress, isJoined, joinChallenge, totalPoints } = useChallenge();
  const [selectedTab, setSelectedTab] = useState<'feed' | 'active' | 'upcoming' | 'leaderboard'>('feed');

  const activeChallenges = useMemo(
    () => CHALLENGES.filter((c) => !c.isUpcoming),
    []
  );
  const upcomingChallenges = useMemo(
    () => CHALLENGES.filter((c) => c.isUpcoming),
    []
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Community</Text>
          <Text style={styles.headerSubtitle}>Challenge together, grow together</Text>
        </View>
        <TouchableOpacity
          style={styles.rewardsButton}
          onPress={() => navigation.navigate('Achievements')}
          activeOpacity={0.7}
        >
          <Ionicons name="trophy" size={20} color={colors.primary} />
          <Text style={styles.rewardsText}>{totalPoints.toLocaleString()}</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContainer}
      >
        {(['feed', 'active', 'upcoming', 'leaderboard'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, selectedTab === tab && styles.tabActive]}
            onPress={() => setSelectedTab(tab)}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, selectedTab === tab && styles.tabTextActive]}>
              {tab === 'feed' ? 'Feed' : tab === 'active' ? 'Challenges' : tab === 'upcoming' ? 'Upcoming' : 'Rankings'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Community Feed */}
        {selectedTab === 'feed' && (
          <View style={styles.section}>
            {posts.map((post) => {
              const liked = likedPosts.has(post.id);
              return (
                <View key={post.id} style={styles.feedCard}>
                  <View style={styles.feedHeader}>
                    <View style={styles.feedAvatarContainer}>
                      <Text style={styles.feedAvatarText}>{post.avatar}</Text>
                    </View>
                    <View style={styles.feedUserInfo}>
                      <Text style={styles.feedUserName}>{post.user}</Text>
                      <Text style={styles.feedTime}>{post.time}</Text>
                    </View>
                    {post.type === 'announcement' && (
                      <View style={styles.feedBadge}>
                        <Text style={styles.feedBadgeText}>Coach</Text>
                      </View>
                    )}
                    {post.type === 'pr' && (
                      <View style={[styles.feedBadge, { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
                        <Text style={[styles.feedBadgeText, { color: colors.success }]}>PR</Text>
                      </View>
                    )}
                    {post.type === 'challenge' && (
                      <View style={[styles.feedBadge, { backgroundColor: 'rgba(156, 39, 176, 0.2)' }]}>
                        <Text style={[styles.feedBadgeText, { color: '#CE93D8' }]}>Challenge</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.feedText}>{post.text}</Text>
                  <View style={styles.feedActions}>
                    <TouchableOpacity
                      style={styles.feedAction}
                      onPress={() => toggleLike(post.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={liked ? 'heart' : 'heart-outline'}
                        size={20}
                        color={liked ? colors.error : colors.textSecondary}
                      />
                      <Text style={[styles.feedActionText, liked && { color: colors.error }]}>
                        {post.likes}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.feedAction} activeOpacity={0.7}>
                      <Ionicons name="chatbubble-outline" size={18} color={colors.textSecondary} />
                      <Text style={styles.feedActionText}>{post.comments}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.feedAction} activeOpacity={0.7}>
                      <Ionicons name="share-outline" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Active Challenges */}
        {selectedTab === 'active' && (
          <View style={styles.section}>
            {activeChallenges.map((challenge) => {
              const progress = getProgress(challenge.id);
              const joined = isJoined(challenge.id);
              const currentProgress = progress?.progress ?? 0;
              const progressPercent = (currentProgress / challenge.total) * 100;

              return (
                <TouchableOpacity
                  key={challenge.id}
                  style={styles.challengeCard}
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate('ChallengeDetail', { challengeId: challenge.id })}
                >
                  <LinearGradient
                    colors={challenge.gradient as readonly [string, string, ...string[]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.challengeGradient}
                  >
                    <View style={styles.challengeHeader}>
                      <View style={styles.challengeIconContainer}>
                        <Text style={styles.challengeIcon}>{challenge.icon}</Text>
                      </View>
                      <View style={styles.challengeHeaderRight}>
                        {joined && (
                          <View style={styles.joinedBadge}>
                            <Ionicons name="checkmark-circle" size={14} color={colors.background} />
                            <Text style={styles.joinedBadgeText}>Joined</Text>
                          </View>
                        )}
                        <View style={styles.daysLeftBadge}>
                          <Ionicons name="time" size={14} color={colors.background} />
                          <Text style={styles.daysLeftText}>{challenge.daysLeft}d left</Text>
                        </View>
                      </View>
                    </View>

                    <Text style={styles.challengeTitle}>{challenge.title}</Text>
                    <Text style={styles.challengeDescription}>{challenge.description}</Text>

                    {/* Progress Bar (only when joined) */}
                    {joined ? (
                      <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                          <View
                            style={[
                              styles.progressFill,
                              { width: `${progressPercent}%` },
                            ]}
                          />
                        </View>
                        <Text style={styles.progressText}>
                          {currentProgress}/{challenge.total}
                        </Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.cardJoinButton}
                        activeOpacity={0.8}
                        onPress={(e) => {
                          e.stopPropagation();
                          joinChallenge(challenge.id);
                        }}
                      >
                        <Ionicons name="flash" size={16} color={colors.background} />
                        <Text style={styles.cardJoinText}>Tap to Join</Text>
                      </TouchableOpacity>
                    )}

                    {/* Stats */}
                    <View style={styles.challengeStats}>
                      <View style={styles.statItem}>
                        <Ionicons name="people" size={16} color={colors.background} />
                        <Text style={styles.statText}>{challenge.participants.toLocaleString()}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="trophy" size={16} color={colors.background} />
                        <Text style={styles.statText}>{challenge.reward} pts</Text>
                      </View>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}

            {/* Browse More */}
            <TouchableOpacity
              style={styles.joinMoreButton}
              activeOpacity={0.8}
              onPress={() => setSelectedTab('upcoming')}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.joinMoreGradient}
              >
                <Ionicons name="add-circle" size={24} color={colors.background} />
                <Text style={styles.joinMoreText}>Browse Upcoming Challenges</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Upcoming Challenges */}
        {selectedTab === 'upcoming' && (
          <View style={styles.section}>
            {upcomingChallenges.map((challenge) => (
              <TouchableOpacity
                key={challenge.id}
                style={styles.upcomingCard}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('ChallengeDetail', { challengeId: challenge.id })}
              >
                <LinearGradient
                  colors={challenge.gradient as readonly [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.upcomingGradient}
                >
                  <Text style={styles.upcomingIcon}>{challenge.icon}</Text>
                </LinearGradient>

                <View style={styles.upcomingInfo}>
                  <Text style={styles.upcomingTitle}>{challenge.title}</Text>
                  <Text style={styles.upcomingDescription}>{challenge.description}</Text>

                  <View style={styles.upcomingStats}>
                    <View style={styles.upcomingStat}>
                      <Ionicons name="calendar" size={14} color={colors.textSecondary} />
                      <Text style={styles.upcomingStatText}>{challenge.startDate}</Text>
                    </View>
                    <View style={styles.upcomingStat}>
                      <Ionicons name="people" size={14} color={colors.textSecondary} />
                      <Text style={styles.upcomingStatText}>{challenge.participants} joined</Text>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.notifyButton} activeOpacity={0.8}>
                    <Ionicons name="notifications" size={16} color={colors.primary} />
                    <Text style={styles.notifyButtonText}>Notify Me</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Leaderboard */}
        {selectedTab === 'leaderboard' && (
          <View style={styles.section}>
            {/* Top 3 Podium */}
            <View style={styles.podium}>
              {/* 2nd Place */}
              <View style={styles.podiumPosition}>
                <View style={[styles.podiumAvatar, styles.secondPlace]}>
                  <Text style={styles.podiumAvatarText}>{LEADERBOARD[1].avatar}</Text>
                </View>
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>2</Text>
                </View>
                <Text style={styles.podiumName}>{LEADERBOARD[1].name}</Text>
                <Text style={styles.podiumPoints}>{LEADERBOARD[1].points.toLocaleString()}</Text>
              </View>

              {/* 1st Place */}
              <View style={[styles.podiumPosition, styles.firstPlaceContainer]}>
                <Text style={styles.crown}>👑</Text>
                <View style={[styles.podiumAvatar, styles.firstPlace]}>
                  <Text style={styles.podiumAvatarText}>{LEADERBOARD[0].avatar}</Text>
                </View>
                <View style={[styles.rankBadge, styles.firstBadge]}>
                  <Text style={styles.rankText}>1</Text>
                </View>
                <Text style={styles.podiumName}>{LEADERBOARD[0].name}</Text>
                <Text style={styles.podiumPoints}>{LEADERBOARD[0].points.toLocaleString()}</Text>
              </View>

              {/* 3rd Place */}
              <View style={styles.podiumPosition}>
                <View style={[styles.podiumAvatar, styles.thirdPlace]}>
                  <Text style={styles.podiumAvatarText}>{LEADERBOARD[2].avatar}</Text>
                </View>
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>3</Text>
                </View>
                <Text style={styles.podiumName}>{LEADERBOARD[2].name}</Text>
                <Text style={styles.podiumPoints}>{LEADERBOARD[2].points.toLocaleString()}</Text>
              </View>
            </View>

            {/* Rest of Leaderboard */}
            <View style={styles.leaderboardList}>
              {LEADERBOARD.slice(3).map((user) => (
                <View
                  key={user.rank}
                  style={[
                    styles.leaderboardItem,
                    user.name === 'You' && styles.leaderboardItemYou,
                  ]}
                >
                  <View style={styles.leaderboardLeft}>
                    <Text style={styles.leaderboardRank}>{user.rank}</Text>
                    <View style={styles.leaderboardAvatar}>
                      <Text style={styles.leaderboardAvatarText}>{user.avatar}</Text>
                    </View>
                    <Text style={styles.leaderboardName}>{user.name}</Text>
                  </View>
                  <View style={styles.leaderboardRight}>
                    <Text style={styles.leaderboardPoints}>
                      {user.points.toLocaleString()}
                    </Text>
                    {user.change !== 0 && (
                      <View style={styles.changeIndicator}>
                        <Ionicons
                          name={user.change > 0 ? 'arrow-up' : 'arrow-down'}
                          size={12}
                          color={user.change > 0 ? '#4CAF50' : '#FF5252'}
                        />
                        <Text
                          style={[
                            styles.changeText,
                            { color: user.change > 0 ? '#4CAF50' : '#FF5252' },
                          ]}
                        >
                          {Math.abs(user.change)}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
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
  rewardsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.backgroundElevated,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  rewardsText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  tabsScroll: {
    marginBottom: spacing.lg,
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
    color: colors.textPrimary,
  },
  tabTextActive: {
    color: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  section: {
    paddingHorizontal: spacing.lg,
  },
  challengeCard: {
    borderRadius: 20,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  challengeGradient: {
    padding: spacing.lg,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  challengeHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  challengeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeIcon: {
    fontSize: 32,
  },
  joinedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  joinedBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  daysLeftBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  daysLeftText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  challengeTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.background,
    marginBottom: spacing.xs,
  },
  challengeDescription: {
    fontSize: typography.sizes.sm,
    color: 'rgba(0, 0, 0, 0.7)',
    marginBottom: spacing.md,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.background,
    borderRadius: 4,
  },
  progressText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  cardJoinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingVertical: spacing.sm,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  cardJoinText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  challengeStats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.background,
  },
  joinMoreButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  joinMoreGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  joinMoreText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  upcomingCard: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  upcomingGradient: {
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  upcomingIcon: {
    fontSize: 48,
  },
  upcomingInfo: {
    flex: 1,
    padding: spacing.md,
  },
  upcomingTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  upcomingDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  upcomingStats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  upcomingStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  upcomingStatText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  notifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  notifyButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  podium: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: spacing.xl,
    paddingVertical: spacing.lg,
  },
  podiumPosition: {
    flex: 1,
    alignItems: 'center',
  },
  firstPlaceContainer: {
    marginBottom: spacing.lg,
  },
  crown: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  podiumAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
    borderWidth: 3,
  },
  firstPlace: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  secondPlace: {
    backgroundColor: '#C0C0C0',
    borderColor: '#C0C0C0',
  },
  thirdPlace: {
    backgroundColor: '#CD7F32',
    borderColor: '#CD7F32',
  },
  podiumAvatarText: {
    fontSize: 32,
  },
  rankBadge: {
    backgroundColor: colors.backgroundElevated,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
    borderWidth: 2,
    borderColor: colors.background,
  },
  firstBadge: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rankText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  podiumName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  podiumPoints: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  leaderboardList: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  leaderboardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.xs,
  },
  leaderboardItemYou: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  leaderboardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  leaderboardRank: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    width: 24,
  },
  leaderboardAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderboardAvatarText: {
    fontSize: 20,
  },
  leaderboardName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  leaderboardRight: {
    alignItems: 'flex-end',
  },
  leaderboardPoints: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  changeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  changeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },

  // Feed styles
  feedCard: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  feedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  feedAvatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  feedAvatarText: {
    fontSize: 22,
  },
  feedUserInfo: {
    flex: 1,
  },
  feedUserName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  feedTime: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
  },
  feedBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  feedBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  feedText: {
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  feedActions: {
    flexDirection: 'row',
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: spacing.sm,
  },
  feedAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  feedActionText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
});
