// src/contexts/ChallengeContext.tsx
import React, { createContext, useState, useContext, useCallback, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ChallengeProgress,
  CHALLENGES,
  COMMUNITY_POSTS,
  CommunityPost,
  Achievement,
  BADGES,
  StreakData,
  getLevel,
  getLevelProgress,
  Level,
} from '../data/community';

const STORAGE_VERSION = '3'; // Bump to include streak data
const STORAGE_VERSION_KEY = '@sol_flo_version';
const STORAGE_KEY_CHALLENGES = '@sol_flo_challenges';
const STORAGE_KEY_LIKES = '@sol_flo_liked_posts';
const STORAGE_KEY_ACHIEVEMENTS = '@sol_flo_achievements';
const STORAGE_KEY_POINTS = '@sol_flo_points';
const STORAGE_KEY_STREAK = '@sol_flo_streak';

const ALL_STORAGE_KEYS = [
  STORAGE_KEY_CHALLENGES,
  STORAGE_KEY_LIKES,
  STORAGE_KEY_ACHIEVEMENTS,
  STORAGE_KEY_POINTS,
  STORAGE_KEY_STREAK,
];

const DEFAULT_STREAK: StreakData = {
  currentStreak: 0,
  bestStreak: 0,
  lastWorkoutDate: null,
  totalWorkouts: 0,
};

const getDateKey = (date: Date = new Date()): string => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

interface ChallengeContextType {
  // Challenge state
  challengeProgress: ChallengeProgress[];
  joinChallenge: (challengeId: string) => void;
  updateProgress: (challengeId: string, amount: number) => void;
  getProgress: (challengeId: string) => ChallengeProgress | undefined;
  isJoined: (challengeId: string) => boolean;

  // Feed state
  posts: CommunityPost[];
  likedPosts: Set<string>;
  toggleLike: (postId: string) => void;

  // Achievements
  achievements: Achievement[];
  earnBadge: (badgeId: string) => void;
  hasBadge: (badgeId: string) => boolean;

  // Points & Level
  totalPoints: number;
  addPoints: (amount: number) => void;
  level: Level;
  levelProgress: { current: Level; next: Level | null; percent: number };

  // Streak
  streak: StreakData;
  logWorkout: () => void;
}

const ChallengeContext = createContext<ChallengeContextType>({} as ChallengeContextType);

export const useChallenge = () => {
  const context = useContext(ChallengeContext);
  if (!context) {
    throw new Error('useChallenge must be used within a ChallengeProvider');
  }
  return context;
};

export const ChallengeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [challengeProgress, setChallengeProgress] = useState<ChallengeProgress[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>(COMMUNITY_POSTS);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState<StreakData>(DEFAULT_STREAK);
  const [loaded, setLoaded] = useState(false);

  // Derived level state
  const level = useMemo(() => getLevel(totalPoints), [totalPoints]);
  const levelProgress = useMemo(() => getLevelProgress(totalPoints), [totalPoints]);

  // Load persisted state (with version migration to clear stale data)
  useEffect(() => {
    const load = async () => {
      try {
        const version = await AsyncStorage.getItem(STORAGE_VERSION_KEY);
        if (version !== STORAGE_VERSION) {
          await AsyncStorage.multiRemove(ALL_STORAGE_KEYS);
          await AsyncStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
        } else {
          const [storedChallenges, storedLikes, storedAchievements, storedPoints, storedStreak] = await Promise.all([
            AsyncStorage.getItem(STORAGE_KEY_CHALLENGES),
            AsyncStorage.getItem(STORAGE_KEY_LIKES),
            AsyncStorage.getItem(STORAGE_KEY_ACHIEVEMENTS),
            AsyncStorage.getItem(STORAGE_KEY_POINTS),
            AsyncStorage.getItem(STORAGE_KEY_STREAK),
          ]);
          if (storedChallenges) setChallengeProgress(JSON.parse(storedChallenges));
          if (storedLikes) setLikedPosts(new Set(JSON.parse(storedLikes)));
          if (storedAchievements) setAchievements(JSON.parse(storedAchievements));
          if (storedPoints) setTotalPoints(JSON.parse(storedPoints));
          if (storedStreak) setStreak(JSON.parse(storedStreak));
        }
      } catch {
        // Fall back to defaults
      }
      setLoaded(true);
    };
    load();
  }, []);

  // Persist state
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY_CHALLENGES, JSON.stringify(challengeProgress)).catch(() => {});
  }, [challengeProgress, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY_LIKES, JSON.stringify([...likedPosts])).catch(() => {});
  }, [likedPosts, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY_ACHIEVEMENTS, JSON.stringify(achievements)).catch(() => {});
  }, [achievements, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY_POINTS, JSON.stringify(totalPoints)).catch(() => {});
  }, [totalPoints, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY_STREAK, JSON.stringify(streak)).catch(() => {});
  }, [streak, loaded]);

  // ── Helper to earn a badge (used internally) ──
  const earnBadgeInternal = useCallback((badgeId: string) => {
    setAchievements((prev) => {
      if (prev.some((a) => a.badgeId === badgeId)) return prev;
      const badge = BADGES.find((b) => b.id === badgeId);
      if (badge) {
        setTotalPoints((pts) => pts + badge.points);
      }
      return [...prev, { badgeId, earnedAt: new Date().toISOString() }];
    });
  }, []);

  // ── Challenge actions ──
  const joinChallenge = useCallback((challengeId: string) => {
    setChallengeProgress((prev) => {
      if (prev.some((p) => p.challengeId === challengeId)) return prev;

      // Award "Challenger" badge on first join
      if (prev.length === 0) {
        earnBadgeInternal('b4');
      }

      const newProgress: ChallengeProgress = {
        challengeId,
        progress: 0,
        joinedAt: new Date().toISOString(),
        isCompleted: false,
      };
      return [...prev, newProgress];
    });
  }, [earnBadgeInternal]);

  const updateProgress = useCallback((challengeId: string, amount: number) => {
    setChallengeProgress((prev) =>
      prev.map((p) => {
        if (p.challengeId !== challengeId || p.isCompleted) return p;
        const challenge = CHALLENGES.find((c) => c.id === challengeId);
        const newProgress = Math.min(p.progress + amount, challenge?.total ?? p.progress + amount);
        const justCompleted = challenge ? newProgress >= challenge.total : false;

        if (justCompleted && challenge) {
          setTotalPoints((pts) => pts + challenge.reward);
          earnBadgeInternal('b8');
        }

        return { ...p, progress: newProgress, isCompleted: justCompleted };
      })
    );
  }, [earnBadgeInternal]);

  const getProgress = useCallback(
    (challengeId: string): ChallengeProgress | undefined => {
      return challengeProgress.find((p) => p.challengeId === challengeId);
    },
    [challengeProgress]
  );

  const isJoined = useCallback(
    (challengeId: string): boolean => {
      return challengeProgress.some((p) => p.challengeId === challengeId);
    },
    [challengeProgress]
  );

  // ── Feed actions ──
  const toggleLike = useCallback((postId: string) => {
    setLikedPosts((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          likes: likedPosts.has(postId) ? post.likes - 1 : post.likes + 1,
        };
      })
    );
  }, [likedPosts]);

  // ── Achievement actions ──
  const earnBadge = useCallback((badgeId: string) => {
    earnBadgeInternal(badgeId);
  }, [earnBadgeInternal]);

  const hasBadge = useCallback(
    (badgeId: string): boolean => {
      return achievements.some((a) => a.badgeId === badgeId);
    },
    [achievements]
  );

  // ── Points ──
  const addPoints = useCallback((amount: number) => {
    setTotalPoints((prev) => prev + amount);
  }, []);

  // ── Streak + Workout logging ──
  const logWorkout = useCallback(() => {
    const todayKey = getDateKey();

    setStreak((prev) => {
      // Already logged today — skip
      if (prev.lastWorkoutDate === todayKey) return prev;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = getDateKey(yesterday);

      const isConsecutive = prev.lastWorkoutDate === yesterdayKey;
      const newStreak = isConsecutive ? prev.currentStreak + 1 : 1;
      const newBest = Math.max(prev.bestStreak, newStreak);
      const newTotal = prev.totalWorkouts + 1;

      // Auto-award streak badges
      if (newStreak >= 7) earnBadgeInternal('b2'); // Week Warrior
      if (newStreak >= 30) earnBadgeInternal('b6'); // Flame Keeper
      if (newStreak >= 100) earnBadgeInternal('b12'); // Unstoppable

      // Auto-award workout milestone badges
      if (newTotal === 1) earnBadgeInternal('b1'); // First Workout
      if (newTotal >= 30) earnBadgeInternal('b3'); // Iron Will
      if (newTotal >= 100) earnBadgeInternal('b7'); // Century Club

      return {
        currentStreak: newStreak,
        bestStreak: newBest,
        lastWorkoutDate: todayKey,
        totalWorkouts: newTotal,
      };
    });

    // Award points for completing a workout
    setTotalPoints((prev) => prev + 25);
  }, [earnBadgeInternal]);

  const value: ChallengeContextType = {
    challengeProgress,
    joinChallenge,
    updateProgress,
    getProgress,
    isJoined,
    posts,
    likedPosts,
    toggleLike,
    achievements,
    earnBadge,
    hasBadge,
    totalPoints,
    addPoints,
    level,
    levelProgress,
    streak,
    logWorkout,
  };

  return <ChallengeContext.Provider value={value}>{children}</ChallengeContext.Provider>;
};
