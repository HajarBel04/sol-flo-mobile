// src/data/progress.ts
// Mock progress tracking data - will be replaced with Firestore

export interface WeightEntry {
  id: string;
  date: string;
  weight: number; // kg
}

export interface MeasurementEntry {
  id: string;
  date: string;
  chest: number | null;
  waist: number | null;
  hips: number | null;
  biceps: number | null;
  thighs: number | null;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  uri: string;
  label: string; // "Front", "Side", "Back"
}

export interface PersonalRecord {
  id: string;
  exercise: string;
  value: string;
  unit: string;
  date: string;
  icon: string;
}

export interface WeeklySummary {
  weekStart: string;
  workoutsCompleted: number;
  totalDuration: number; // minutes
  caloriesBurned: number;
  avgHeartRate: number | null;
}

// Mock weight data (last 8 weeks)
export const MOCK_WEIGHT_DATA: WeightEntry[] = Array.from({ length: 8 }, (_, i) => ({
  id: `w${i + 1}`,
  date: new Date(Date.now() - 86400000 * 7 * (7 - i)).toISOString(),
  weight: 75 - i * 0.3 + Math.random() * 0.5,
})).map(e => ({ ...e, weight: Math.round(e.weight * 10) / 10 }));

// Mock measurements
export const MOCK_MEASUREMENTS: MeasurementEntry[] = [
  {
    id: 'm1',
    date: new Date(Date.now() - 86400000 * 30).toISOString(),
    chest: 98,
    waist: 84,
    hips: 100,
    biceps: 33,
    thighs: 58,
  },
  {
    id: 'm2',
    date: new Date().toISOString(),
    chest: 100,
    waist: 81,
    hips: 99,
    biceps: 34.5,
    thighs: 59,
  },
];

// Mock progress photos
export const MOCK_PROGRESS_PHOTOS: ProgressPhoto[] = [
  { id: 'pp1', date: new Date(Date.now() - 86400000 * 30).toISOString(), uri: '', label: 'Front' },
  { id: 'pp2', date: new Date(Date.now() - 86400000 * 30).toISOString(), uri: '', label: 'Side' },
  { id: 'pp3', date: new Date().toISOString(), uri: '', label: 'Front' },
  { id: 'pp4', date: new Date().toISOString(), uri: '', label: 'Side' },
];

// Mock personal records
export const MOCK_PERSONAL_RECORDS: PersonalRecord[] = [
  { id: 'pr1', exercise: 'Plank Hold', value: '3:45', unit: 'min', date: new Date(Date.now() - 86400000 * 3).toISOString(), icon: '🧘' },
  { id: 'pr2', exercise: 'Burpees (1 min)', value: '22', unit: 'reps', date: new Date(Date.now() - 86400000 * 7).toISOString(), icon: '💪' },
  { id: 'pr3', exercise: 'Box Jumps', value: '45', unit: 'reps', date: new Date(Date.now() - 86400000 * 5).toISOString(), icon: '📦' },
  { id: 'pr4', exercise: '5K Run', value: '24:30', unit: 'min', date: new Date(Date.now() - 86400000 * 10).toISOString(), icon: '🏃' },
  { id: 'pr5', exercise: 'Sprint (100m)', value: '13.2', unit: 'sec', date: new Date(Date.now() - 86400000 * 14).toISOString(), icon: '⚡' },
  { id: 'pr6', exercise: 'Cycling Distance', value: '42', unit: 'km', date: new Date(Date.now() - 86400000 * 8).toISOString(), icon: '🚴' },
  { id: 'pr7', exercise: 'Swimming Laps', value: '40', unit: 'laps', date: new Date(Date.now() - 86400000 * 12).toISOString(), icon: '🏊' },
  { id: 'pr8', exercise: 'Push-ups (1 set)', value: '45', unit: 'reps', date: new Date(Date.now() - 86400000 * 2).toISOString(), icon: '💪' },
];

// Mock weekly summaries (last 6 weeks)
export const MOCK_WEEKLY_SUMMARIES: WeeklySummary[] = [
  { weekStart: new Date(Date.now() - 86400000 * 7 * 5).toISOString(), workoutsCompleted: 4, totalDuration: 150, caloriesBurned: 1400, avgHeartRate: 138 },
  { weekStart: new Date(Date.now() - 86400000 * 7 * 4).toISOString(), workoutsCompleted: 5, totalDuration: 185, caloriesBurned: 1750, avgHeartRate: 142 },
  { weekStart: new Date(Date.now() - 86400000 * 7 * 3).toISOString(), workoutsCompleted: 3, totalDuration: 120, caloriesBurned: 1100, avgHeartRate: 135 },
  { weekStart: new Date(Date.now() - 86400000 * 7 * 2).toISOString(), workoutsCompleted: 6, totalDuration: 210, caloriesBurned: 2100, avgHeartRate: 145 },
  { weekStart: new Date(Date.now() - 86400000 * 7).toISOString(), workoutsCompleted: 5, totalDuration: 190, caloriesBurned: 1850, avgHeartRate: 140 },
  { weekStart: new Date().toISOString(), workoutsCompleted: 3, totalDuration: 105, caloriesBurned: 980, avgHeartRate: 136 },
];