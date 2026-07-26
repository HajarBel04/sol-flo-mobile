// src/data/community.ts
// Mock community data - will be replaced with Firestore collections

export interface Challenge {
  id: string;
  title: string;
  description: string;
  total: number;
  unit: string;
  participants: number;
  daysLeft: number;
  startDate: string;
  endDate: string;
  reward: number; // points
  icon: string;
  gradient: readonly [string, string];
  type: 'workout_count' | 'distance' | 'streak' | 'calories' | 'custom';
  rules: string[];
  isUpcoming: boolean;
}

export interface CommunityPost {
  id: string;
  userId: string;
  user: string;
  avatar: string;
  time: string;
  text: string;
  likes: number;
  comments: number;
  type: 'milestone' | 'pr' | 'workout' | 'announcement' | 'challenge';
  challengeId?: string;
  image?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  points: number;
  avatar: string;
  change: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'workout' | 'challenge' | 'streak' | 'social' | 'milestone';
  requirement: string;
  points: number;
  gradient: readonly [string, string];
}

export interface Achievement {
  badgeId: string;
  earnedAt: string;
}

// ── Active Challenges ──
export const CHALLENGES: Challenge[] = [
  {
    id: 'ch1',
    title: '30-Day Fitness Challenge',
    description: 'Complete 30 workouts in 30 days. Any workout counts — just show up every day!',
    total: 30,
    unit: 'workouts',
    participants: 2543,
    daysLeft: 12,
    startDate: '2026-01-11',
    endDate: '2026-02-10',
    reward: 500,
    icon: '🔥',
    gradient: ['#FF6B6B', '#C92A2A'],
    type: 'workout_count',
    rules: [
      'Complete at least 1 workout per day',
      'Any workout type counts',
      'Rest days do not count',
      'Must be logged in the app',
    ],
    isUpcoming: false,
  },
  {
    id: 'ch2',
    title: 'Run 100K This Month',
    description: 'Accumulate 100 kilometers of running distance throughout the month.',
    total: 100,
    unit: 'km',
    participants: 1876,
    daysLeft: 8,
    startDate: '2026-02-01',
    endDate: '2026-02-28',
    reward: 750,
    icon: '🏃',
    gradient: ['#4ECDC4', '#1098AD'],
    type: 'distance',
    rules: [
      'Only running workouts count',
      'Distance tracked automatically',
      'Indoor treadmill runs included',
      'Minimum 1km per session',
    ],
    isUpcoming: false,
  },
  {
    id: 'ch3',
    title: 'Morning Warrior',
    description: 'Complete a workout before 7 AM for 7 consecutive days.',
    total: 7,
    unit: 'days',
    participants: 987,
    daysLeft: 3,
    startDate: '2026-02-03',
    endDate: '2026-02-10',
    reward: 300,
    icon: '🌅',
    gradient: ['#FFA726', '#F57C00'],
    type: 'streak',
    rules: [
      'Workout must start before 7:00 AM',
      'Must be 7 consecutive days',
      'Any workout type counts',
      'Missing a day resets the streak',
    ],
    isUpcoming: false,
  },
  {
    id: 'ch4',
    title: 'Summer Body Challenge',
    description: '8-week transformation program with structured workouts and nutrition goals.',
    total: 56,
    unit: 'workouts',
    participants: 543,
    daysLeft: 0,
    startDate: '2026-03-01',
    endDate: '2026-04-26',
    reward: 1000,
    icon: '💪',
    gradient: ['#9C27B0', '#6A1B9A'],
    type: 'workout_count',
    rules: [
      'Follow the prescribed workout plan',
      'Minimum 6 workouts per week',
      'Log progress photos weekly',
      'Share at least 2 updates in the feed',
    ],
    isUpcoming: true,
  },
  {
    id: 'ch5',
    title: 'Cycling Marathon',
    description: 'Cycle 500km in one month. Indoor or outdoor, every pedal counts!',
    total: 500,
    unit: 'km',
    participants: 321,
    daysLeft: 0,
    startDate: '2026-03-15',
    endDate: '2026-04-15',
    reward: 850,
    icon: '🚴',
    gradient: ['#66BB6A', '#388E3C'],
    type: 'distance',
    rules: [
      'Cycling workouts only',
      'Indoor cycling counts',
      'Minimum 5km per session',
      'Distance tracked automatically',
    ],
    isUpcoming: true,
  },
  {
    id: 'ch6',
    title: 'Burn 10K Calories',
    description: 'Burn a total of 10,000 calories through workouts this month.',
    total: 10000,
    unit: 'cal',
    participants: 1245,
    daysLeft: 0,
    startDate: '2026-03-01',
    endDate: '2026-03-31',
    reward: 600,
    icon: '🔋',
    gradient: ['#FF7043', '#D84315'],
    type: 'calories',
    rules: [
      'All workout types count',
      'Calories estimated from workout data',
      'Minimum 15 min workout to count',
    ],
    isUpcoming: true,
  },
];

// ── Community Posts ──
export const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'f1',
    userId: 'u1',
    user: 'Sarah J.',
    avatar: '👩',
    time: '2h ago',
    text: 'Just finished my 30-day challenge! Feeling amazing! 🎉💪',
    likes: 42,
    comments: 8,
    type: 'milestone',
  },
  {
    id: 'f2',
    userId: 'u2',
    user: 'Mike C.',
    avatar: '👨',
    time: '4h ago',
    text: 'New PR on 5K run - 22:15! Training is paying off. 🏃‍♂️',
    likes: 31,
    comments: 5,
    type: 'pr',
  },
  {
    id: 'f3',
    userId: 'u3',
    user: 'Emma W.',
    avatar: '👩',
    time: '6h ago',
    text: 'Morning workout done before sunrise. Who else is up early? ☀️',
    likes: 56,
    comments: 12,
    type: 'workout',
  },
  {
    id: 'f4',
    userId: 'coach1',
    user: 'Coach Ali',
    avatar: '🏋️',
    time: '1d ago',
    text: 'New boxing fundamentals session dropping this week. Stay tuned! 🥊',
    likes: 128,
    comments: 34,
    type: 'announcement',
  },
  {
    id: 'f5',
    userId: 'u4',
    user: 'James R.',
    avatar: '👨',
    time: '1d ago',
    text: 'Week 3 of the 30-day challenge done. 21 workouts in and feeling stronger every day!',
    likes: 24,
    comments: 6,
    type: 'challenge',
    challengeId: 'ch1',
  },
  {
    id: 'f6',
    userId: 'u5',
    user: 'Priya K.',
    avatar: '👩',
    time: '2d ago',
    text: 'Hit 50K on the running challenge! Halfway there 🏃‍♀️🔥',
    likes: 67,
    comments: 15,
    type: 'challenge',
    challengeId: 'ch2',
  },
];

// ── Leaderboard ──
export const LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, userId: 'u1', name: 'Sarah Johnson', points: 12450, avatar: '👩', change: 0 },
  { rank: 2, userId: 'u2', name: 'Mike Chen', points: 11230, avatar: '👨', change: 1 },
  { rank: 3, userId: 'u3', name: 'Emma Wilson', points: 10890, avatar: '👩', change: -1 },
  { rank: 4, userId: 'me', name: 'You', points: 8750, avatar: '🏅', change: 2 },
  { rank: 5, userId: 'u6', name: 'John Smith', points: 8340, avatar: '👨', change: -1 },
  { rank: 6, userId: 'u7', name: 'Lisa Brown', points: 7890, avatar: '👩', change: 0 },
  { rank: 7, userId: 'u8', name: 'David Lee', points: 7234, avatar: '👨', change: 1 },
  { rank: 8, userId: 'u9', name: 'Anna Taylor', points: 6890, avatar: '👩', change: -2 },
];

// ── Badges ──
export const BADGES: Badge[] = [
  {
    id: 'b1',
    name: 'First Workout',
    description: 'Complete your very first workout',
    icon: '🎯',
    category: 'workout',
    requirement: 'Complete 1 workout',
    points: 50,
    gradient: ['#4ECDC4', '#1098AD'],
  },
  {
    id: 'b2',
    name: 'Week Warrior',
    description: 'Work out every day for a full week',
    icon: '⚡',
    category: 'streak',
    requirement: '7-day workout streak',
    points: 200,
    gradient: ['#FFA726', '#F57C00'],
  },
  {
    id: 'b3',
    name: 'Iron Will',
    description: 'Complete 30 workouts total',
    icon: '🏋️',
    category: 'milestone',
    requirement: 'Complete 30 workouts',
    points: 300,
    gradient: ['#FF6B6B', '#C92A2A'],
  },
  {
    id: 'b4',
    name: 'Challenger',
    description: 'Join your first community challenge',
    icon: '🏆',
    category: 'challenge',
    requirement: 'Join 1 challenge',
    points: 100,
    gradient: ['#9C27B0', '#6A1B9A'],
  },
  {
    id: 'b5',
    name: 'Social Butterfly',
    description: 'Like 10 community posts',
    icon: '🦋',
    category: 'social',
    requirement: 'Like 10 posts',
    points: 75,
    gradient: ['#E91E63', '#AD1457'],
  },
  {
    id: 'b6',
    name: 'Flame Keeper',
    description: 'Maintain a 30-day workout streak',
    icon: '🔥',
    category: 'streak',
    requirement: '30-day workout streak',
    points: 500,
    gradient: ['#FF5722', '#BF360C'],
  },
  {
    id: 'b7',
    name: 'Century Club',
    description: 'Complete 100 workouts total',
    icon: '💯',
    category: 'milestone',
    requirement: 'Complete 100 workouts',
    points: 750,
    gradient: ['#FFD700', '#E8B923'],
  },
  {
    id: 'b8',
    name: 'Champion',
    description: 'Complete a community challenge',
    icon: '🥇',
    category: 'challenge',
    requirement: 'Finish 1 challenge',
    points: 400,
    gradient: ['#66BB6A', '#388E3C'],
  },
  {
    id: 'b9',
    name: 'Calorie Crusher',
    description: 'Burn 50,000 total calories',
    icon: '💥',
    category: 'milestone',
    requirement: 'Burn 50K calories',
    points: 600,
    gradient: ['#F44336', '#B71C1C'],
  },
  {
    id: 'b10',
    name: 'Early Bird',
    description: 'Complete 10 workouts before 7 AM',
    icon: '🌅',
    category: 'workout',
    requirement: '10 morning workouts',
    points: 250,
    gradient: ['#FF9800', '#E65100'],
  },
  {
    id: 'b11',
    name: 'Team Player',
    description: 'Complete a friend challenge',
    icon: '🤝',
    category: 'social',
    requirement: 'Finish 1 friend challenge',
    points: 350,
    gradient: ['#2196F3', '#0D47A1'],
  },
  {
    id: 'b12',
    name: 'Unstoppable',
    description: 'Maintain a 100-day workout streak',
    icon: '⭐',
    category: 'streak',
    requirement: '100-day workout streak',
    points: 1000,
    gradient: ['#FFD700', '#FF6F00'],
  },
];

// ── Levels ──
export interface Level {
  level: number;
  name: string;
  minPoints: number;
  icon: string;
}

export const LEVELS: Level[] = [
  { level: 1, name: 'Beginner', minPoints: 0, icon: '🌱' },
  { level: 2, name: 'Rookie', minPoints: 200, icon: '🏃' },
  { level: 3, name: 'Rising Star', minPoints: 500, icon: '⭐' },
  { level: 4, name: 'Athlete', minPoints: 1000, icon: '💪' },
  { level: 5, name: 'Warrior', minPoints: 2000, icon: '⚔️' },
  { level: 6, name: 'Champion', minPoints: 3500, icon: '🏆' },
  { level: 7, name: 'Legend', minPoints: 5500, icon: '🔥' },
  { level: 8, name: 'Elite', minPoints: 8000, icon: '💎' },
  { level: 9, name: 'Master', minPoints: 12000, icon: '👑' },
  { level: 10, name: 'Grandmaster', minPoints: 20000, icon: '🌟' },
];

export const getLevel = (points: number): Level => {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (points >= LEVELS[i].minPoints) return LEVELS[i];
  }
  return LEVELS[0];
};

export const getLevelProgress = (points: number): { current: Level; next: Level | null; percent: number } => {
  const current = getLevel(points);
  const nextIdx = LEVELS.findIndex((l) => l.level === current.level) + 1;
  const next = nextIdx < LEVELS.length ? LEVELS[nextIdx] : null;
  const percent = next
    ? Math.round(((points - current.minPoints) / (next.minPoints - current.minPoints)) * 100)
    : 100;
  return { current, next, percent };
};

// ── Streak types ──
export interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastWorkoutDate: string | null; // ISO date string (YYYY-MM-DD)
  totalWorkouts: number;
}

// ── Mock user achievements (badges earned) ──
export const MOCK_ACHIEVEMENTS: Achievement[] = [
  { badgeId: 'b1', earnedAt: '2025-12-15T10:00:00Z' },
  { badgeId: 'b2', earnedAt: '2026-01-05T08:30:00Z' },
  { badgeId: 'b4', earnedAt: '2026-01-15T14:00:00Z' },
  { badgeId: 'b5', earnedAt: '2026-01-28T20:15:00Z' },
];

// ── Mock challenge progress for the current user ──
export interface ChallengeProgress {
  challengeId: string;
  progress: number;
  joinedAt: string;
  isCompleted: boolean;
}

export const MOCK_CHALLENGE_PROGRESS: ChallengeProgress[] = [
  { challengeId: 'ch1', progress: 18, joinedAt: '2026-01-11T09:00:00Z', isCompleted: false },
  { challengeId: 'ch2', progress: 67, joinedAt: '2026-02-01T07:00:00Z', isCompleted: false },
  { challengeId: 'ch3', progress: 4, joinedAt: '2026-02-03T06:00:00Z', isCompleted: false },
];
