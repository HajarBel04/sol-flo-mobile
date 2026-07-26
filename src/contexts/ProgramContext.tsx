// src/contexts/ProgramContext.tsx
import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ProgramProgress,
  PROGRAMS,
  MOCK_PROGRAM_PROGRESS,
} from '../data/programs';

const STORAGE_KEY = '@sol_flo_enrolled_programs';

interface ProgramContextType {
  enrolledPrograms: ProgramProgress[];
  enrollInProgram: (programId: string) => void;
  completeWorkout: (programId: string, weekDay: string) => void;
  unenrollFromProgram: (programId: string) => void;
  getProgress: (programId: string) => ProgramProgress | undefined;
  isEnrolled: (programId: string) => boolean;
}

const ProgramContext = createContext<ProgramContextType>({} as ProgramContextType);

export const useProgram = () => {
  const context = useContext(ProgramContext);
  if (!context) {
    throw new Error('useProgram must be used within a ProgramProvider');
  }
  return context;
};

export const ProgramProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enrolledPrograms, setEnrolledPrograms] = useState<ProgramProgress[]>(
    MOCK_PROGRAM_PROGRESS
  );
  const [loaded, setLoaded] = useState(false);

  // Load from AsyncStorage on mount
  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setEnrolledPrograms(JSON.parse(stored));
        }
      } catch {
        // Fall back to default mock data
      }
      setLoaded(true);
    };
    load();
  }, []);

  // Persist whenever enrolledPrograms changes (after initial load)
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(enrolledPrograms)).catch(() => {});
  }, [enrolledPrograms, loaded]);

  const enrollInProgram = useCallback((programId: string) => {
    setEnrolledPrograms((prev) => {
      if (prev.some((p) => p.programId === programId)) return prev;

      const newProgress: ProgramProgress = {
        programId,
        currentWeek: 1,
        completedWorkouts: [],
        startDate: new Date().toISOString(),
        isActive: true,
      };
      return [...prev, newProgress];
    });
  }, []);

  const completeWorkout = useCallback((programId: string, weekDay: string) => {
    setEnrolledPrograms((prev) =>
      prev.map((progress) => {
        if (progress.programId !== programId) return progress;
        if (progress.completedWorkouts.includes(weekDay)) return progress;

        const updatedWorkouts = [...progress.completedWorkouts, weekDay];

        const program = PROGRAMS.find((p) => p.id === programId);
        let nextWeek = progress.currentWeek;

        if (program) {
          const currentWeekSchedule = program.schedule.find(
            (w) => w.week === progress.currentWeek
          );
          if (currentWeekSchedule) {
            const nonRestDays = currentWeekSchedule.days.filter((d) => !d.isRest);
            const weekPrefix = `${progress.currentWeek}-`;
            const completedThisWeek = updatedWorkouts.filter((w) =>
              w.startsWith(weekPrefix)
            );
            if (completedThisWeek.length >= nonRestDays.length && nextWeek < program.weeks) {
              nextWeek = progress.currentWeek + 1;
            }
          }
        }

        return {
          ...progress,
          completedWorkouts: updatedWorkouts,
          currentWeek: nextWeek,
        };
      })
    );
  }, []);

  const unenrollFromProgram = useCallback((programId: string) => {
    setEnrolledPrograms((prev) => prev.filter((p) => p.programId !== programId));
  }, []);

  const getProgress = useCallback(
    (programId: string): ProgramProgress | undefined => {
      return enrolledPrograms.find((p) => p.programId === programId);
    },
    [enrolledPrograms]
  );

  const isEnrolled = useCallback(
    (programId: string): boolean => {
      return enrolledPrograms.some((p) => p.programId === programId);
    },
    [enrolledPrograms]
  );

  const value = {
    enrolledPrograms,
    enrollInProgram,
    completeWorkout,
    unenrollFromProgram,
    getProgress,
    isEnrolled,
  };

  return <ProgramContext.Provider value={value}>{children}</ProgramContext.Provider>;
};
