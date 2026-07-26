// src/navigation/types.ts
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type MainStackParamList = {
  Tabs: undefined;
  EditProfile: undefined;
  Settings: undefined;
  WorkoutDetail: { workoutId: string; programId?: string; weekDay?: string };
  ActiveWorkout: { workoutId: string; programId?: string; weekDay?: string };
  ProgramDetail: { programId: string };
  Progress: undefined;
  PersonalRecords: undefined;
  ChallengeDetail: { challengeId: string };
  Achievements: undefined;
};

export type MainStackNavigationProp = NativeStackNavigationProp<MainStackParamList>;
