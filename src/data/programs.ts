// src/data/programs.ts
// Program data with weekly schedules linked to workouts

export interface ProgramWeekDay {
  day: number; // 1-7 (Mon-Sun)
  dayName: string;
  workoutId: string | null; // null = rest day
  title: string;
  isRest: boolean;
}

export interface ProgramWeek {
  week: number;
  focus: string;
  days: ProgramWeekDay[];
}

export interface Program {
  id: string;
  title: string;
  category: string;
  duration: string;
  weeks: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  totalWorkouts: number;
  icon: string;
  gradient: readonly [string, string];
  description: string;
  goals: string[];
  schedule: ProgramWeek[];
}

export interface ProgramProgress {
  programId: string;
  currentWeek: number;
  completedWorkouts: string[]; // "week-day" keys e.g. "1-1", "1-3"
  startDate: string;
  isActive: boolean;
}

const REST_DAY: (day: number, dayName: string) => ProgramWeekDay = (day, dayName) => ({
  day,
  dayName,
  workoutId: null,
  title: 'Rest Day',
  isRest: true,
});

export const PROGRAMS: Program[] = [
  {
    id: 'p1',
    title: 'Boxing Fundamentals',
    category: 'Boxing',
    duration: '4 weeks',
    weeks: 4,
    level: 'Beginner',
    totalWorkouts: 12,
    icon: '🥊',
    gradient: ['#FF6B6B', '#C92A2A'],
    description: 'Master the fundamentals of boxing with this structured 4-week program. Learn proper stance, basic combinations, footwork, and conditioning drills used by professional fighters.',
    goals: ['Learn proper boxing stance and guard', 'Master jab, cross, hook, and uppercut', 'Build boxing-specific conditioning', 'Develop footwork and head movement'],
    schedule: Array.from({ length: 4 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: ['Stance & Jab', 'Combinations', 'Footwork & Defense', 'Sparring Prep'][weekIdx],
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w2', title: 'Boxing Blast', isRest: false },
        { day: 2, dayName: 'Tue', workoutId: 'w1', title: 'HIIT Training', isRest: false },
        REST_DAY(3, 'Wed'),
        { day: 4, dayName: 'Thu', workoutId: 'w2', title: 'Boxing Blast', isRest: false },
        { day: 5, dayName: 'Fri', workoutId: 'w4', title: 'Yoga Flow', isRest: false },
        REST_DAY(6, 'Sat'),
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
  {
    id: 'p2',
    title: 'Marathon Training',
    category: 'Running',
    duration: '12 weeks',
    weeks: 12,
    level: 'Advanced',
    totalWorkouts: 36,
    icon: '🏃',
    gradient: ['#4ECDC4', '#1098AD'],
    description: 'A comprehensive marathon preparation program building from base mileage to race-ready fitness. Includes speed work, tempo runs, long runs, and recovery sessions.',
    goals: ['Build aerobic base to 50+ miles/week', 'Complete a full marathon distance', 'Improve running economy', 'Master pacing strategy'],
    schedule: Array.from({ length: 12 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: weekIdx < 4 ? 'Base Building' : weekIdx < 8 ? 'Speed Development' : 'Race Prep',
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w3', title: 'Morning Run', isRest: false },
        REST_DAY(2, 'Tue'),
        { day: 3, dayName: 'Wed', workoutId: 'w3', title: 'Morning Run', isRest: false },
        REST_DAY(4, 'Thu'),
        { day: 5, dayName: 'Fri', workoutId: 'w3', title: 'Morning Run', isRest: false },
        { day: 6, dayName: 'Sat', workoutId: 'w4', title: 'Yoga Flow', isRest: false },
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
  {
    id: 'p3',
    title: 'Cycling Endurance',
    category: 'Cycling',
    duration: '8 weeks',
    weeks: 8,
    level: 'Intermediate',
    totalWorkouts: 24,
    icon: '🚴',
    gradient: ['#95E1D3', '#38ADA9'],
    description: 'Build cycling endurance and power with progressive training. Mix of steady-state rides, intervals, and hill climbs designed to improve your FTP and stamina.',
    goals: ['Increase FTP by 10-15%', 'Build endurance for 100km+ rides', 'Improve climbing ability', 'Develop sprint power'],
    schedule: Array.from({ length: 8 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: weekIdx < 3 ? 'Endurance Base' : weekIdx < 6 ? 'Power Building' : 'Peak Performance',
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w5', title: 'Cycling Power', isRest: false },
        { day: 2, dayName: 'Tue', workoutId: 'w1', title: 'HIIT Training', isRest: false },
        REST_DAY(3, 'Wed'),
        { day: 4, dayName: 'Thu', workoutId: 'w5', title: 'Cycling Power', isRest: false },
        REST_DAY(5, 'Fri'),
        { day: 6, dayName: 'Sat', workoutId: 'w5', title: 'Cycling Power', isRest: false },
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
  {
    id: 'p4',
    title: 'Swimming Basics',
    category: 'Swimming',
    duration: '6 weeks',
    weeks: 6,
    level: 'Beginner',
    totalWorkouts: 18,
    icon: '🏊',
    gradient: ['#5F9DF7', '#1746A2'],
    description: 'Learn to swim confidently with this beginner-friendly program. Focus on proper technique for freestyle, backstroke, and breaststroke with gradual distance increases.',
    goals: ['Swim 500m continuously', 'Learn 3 different strokes', 'Build water confidence', 'Develop proper breathing technique'],
    schedule: Array.from({ length: 6 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: weekIdx < 2 ? 'Water Comfort' : weekIdx < 4 ? 'Stroke Technique' : 'Distance Building',
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w6', title: 'Swim & Tone', isRest: false },
        REST_DAY(2, 'Tue'),
        { day: 3, dayName: 'Wed', workoutId: 'w6', title: 'Swim & Tone', isRest: false },
        REST_DAY(4, 'Thu'),
        { day: 5, dayName: 'Fri', workoutId: 'w6', title: 'Swim & Tone', isRest: false },
        REST_DAY(6, 'Sat'),
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
  {
    id: 'p5',
    title: 'HIIT Burn',
    category: 'HIIT',
    duration: '4 weeks',
    weeks: 4,
    level: 'Intermediate',
    totalWorkouts: 16,
    icon: '🔥',
    gradient: ['#FA8072', '#DC143C'],
    description: 'Torch calories and build lean muscle with this intense 4-week HIIT program. Short, explosive workouts designed for maximum fat burn and metabolic boost.',
    goals: ['Increase metabolic rate', 'Burn fat while preserving muscle', 'Improve anaerobic capacity', 'Build total-body strength'],
    schedule: Array.from({ length: 4 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: ['Foundation', 'Intensity', 'Endurance', 'Peak Week'][weekIdx],
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w1', title: 'HIIT Training', isRest: false },
        { day: 2, dayName: 'Tue', workoutId: 'w2', title: 'Boxing Blast', isRest: false },
        REST_DAY(3, 'Wed'),
        { day: 4, dayName: 'Thu', workoutId: 'w1', title: 'HIIT Training', isRest: false },
        { day: 5, dayName: 'Fri', workoutId: 'w3', title: 'Morning Run', isRest: false },
        REST_DAY(6, 'Sat'),
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
  {
    id: 'p6',
    title: 'Yoga Flow',
    category: 'Yoga',
    duration: '6 weeks',
    weeks: 6,
    level: 'Beginner',
    totalWorkouts: 18,
    icon: '🧘',
    gradient: ['#B983FF', '#8E44AD'],
    description: 'Develop flexibility, balance, and inner calm with this progressive yoga program. From basic poses to flowing sequences, suitable for complete beginners.',
    goals: ['Master 20+ yoga poses', 'Improve flexibility by 30%', 'Build core stability', 'Develop a daily mindfulness practice'],
    schedule: Array.from({ length: 6 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: weekIdx < 2 ? 'Foundation Poses' : weekIdx < 4 ? 'Flow Sequences' : 'Advanced Practice',
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w4', title: 'Yoga Flow', isRest: false },
        REST_DAY(2, 'Tue'),
        { day: 3, dayName: 'Wed', workoutId: 'w4', title: 'Yoga Flow', isRest: false },
        REST_DAY(4, 'Thu'),
        { day: 5, dayName: 'Fri', workoutId: 'w4', title: 'Yoga Flow', isRest: false },
        REST_DAY(6, 'Sat'),
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
  {
    id: 'p7',
    title: 'Advanced Boxing',
    category: 'Boxing',
    duration: '8 weeks',
    weeks: 8,
    level: 'Advanced',
    totalWorkouts: 32,
    icon: '🥊',
    gradient: ['#FF6B6B', '#C92A2A'],
    description: 'Take your boxing to the next level with advanced combinations, counter-punching, ring strategy, and fight-specific conditioning.',
    goals: ['Master advanced combinations', 'Develop counter-punching skills', 'Build fight-level conditioning', 'Improve ring IQ and strategy'],
    schedule: Array.from({ length: 8 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: weekIdx < 3 ? 'Advanced Combos' : weekIdx < 6 ? 'Counter & Defense' : 'Fight Prep',
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w2', title: 'Boxing Blast', isRest: false },
        { day: 2, dayName: 'Tue', workoutId: 'w1', title: 'HIIT Training', isRest: false },
        { day: 3, dayName: 'Wed', workoutId: 'w3', title: 'Morning Run', isRest: false },
        { day: 4, dayName: 'Thu', workoutId: 'w2', title: 'Boxing Blast', isRest: false },
        REST_DAY(5, 'Fri'),
        REST_DAY(6, 'Sat'),
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
  {
    id: 'p8',
    title: '5K Running Plan',
    category: 'Running',
    duration: '8 weeks',
    weeks: 8,
    level: 'Beginner',
    totalWorkouts: 24,
    icon: '🏃',
    gradient: ['#4ECDC4', '#1098AD'],
    description: 'Go from zero to 5K with this beginner-friendly running plan. Gradual walk-run intervals build you up safely to running 5km without stopping.',
    goals: ['Run 5km without stopping', 'Build a consistent running habit', 'Improve cardiovascular health', 'Learn proper running form'],
    schedule: Array.from({ length: 8 }, (_, weekIdx) => ({
      week: weekIdx + 1,
      focus: weekIdx < 3 ? 'Walk-Run Intervals' : weekIdx < 6 ? 'Building Distance' : 'Race Ready',
      days: [
        { day: 1, dayName: 'Mon', workoutId: 'w3', title: 'Morning Run', isRest: false },
        REST_DAY(2, 'Tue'),
        { day: 3, dayName: 'Wed', workoutId: 'w3', title: 'Morning Run', isRest: false },
        REST_DAY(4, 'Thu'),
        { day: 5, dayName: 'Fri', workoutId: 'w3', title: 'Morning Run', isRest: false },
        REST_DAY(6, 'Sat'),
        REST_DAY(7, 'Sun'),
      ],
    })),
  },
];

// Mock program progress - user has started Boxing Fundamentals
export const MOCK_PROGRAM_PROGRESS: ProgramProgress[] = [
  {
    programId: 'p1',
    currentWeek: 2,
    completedWorkouts: ['1-1', '1-2', '1-4', '1-5', '2-1'],
    startDate: new Date(Date.now() - 86400000 * 10).toISOString(),
    isActive: true,
  },
];