// src/screens/main/PersonalRecordsScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { format, isAfter, subDays } from 'date-fns';
import { colors, spacing, typography } from '../../theme';
import { MOCK_PERSONAL_RECORDS, type PersonalRecord } from '../../data/progress';

type FilterCategory = 'All' | 'Strength' | 'Cardio' | 'Endurance';

const FILTER_TABS: FilterCategory[] = ['All', 'Strength', 'Cardio', 'Endurance'];

const CATEGORY_MAP: Record<Exclude<FilterCategory, 'All'>, string[]> = {
  Strength: ['Push-ups', 'Box Jumps', 'Burpees'],
  Cardio: ['5K Run', 'Sprint', 'Cycling'],
  Endurance: ['Plank Hold', 'Swimming'],
};

const getCategoryForExercise = (exercise: string): string => {
  for (const [category, exercises] of Object.entries(CATEGORY_MAP)) {
    if (exercises.some((ex) => exercise.toLowerCase().includes(ex.toLowerCase()))) {
      return category;
    }
  }
  return 'Other';
};

const isNewRecord = (dateString: string): boolean => {
  const sevenDaysAgo = subDays(new Date(), 7);
  return isAfter(new Date(dateString), sevenDaysAgo);
};

const getLatestPRDate = (records: PersonalRecord[]): string => {
  if (records.length === 0) return '--';
  const sorted = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return format(new Date(sorted[0].date), 'MMM d');
};

const getMostImprovedCategory = (records: PersonalRecord[]): string => {
  const counts: Record<string, number> = {};
  records.forEach((record) => {
    const category = getCategoryForExercise(record.exercise);
    counts[category] = (counts[category] || 0) + 1;
  });

  let maxCategory = '--';
  let maxCount = 0;
  for (const [category, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      maxCategory = category;
    }
  }
  return maxCategory;
};

export const PersonalRecordsScreen = () => {
  const navigation = useNavigation();
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All');

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'All') {
      return MOCK_PERSONAL_RECORDS;
    }
    const exerciseNames = CATEGORY_MAP[activeFilter];
    return MOCK_PERSONAL_RECORDS.filter((record) =>
      exerciseNames.some((ex) =>
        record.exercise.toLowerCase().includes(ex.toLowerCase())
      )
    );
  }, [activeFilter]);

  const totalPRs = MOCK_PERSONAL_RECORDS.length;
  const latestPRDate = getLatestPRDate(MOCK_PERSONAL_RECORDS);
  const mostImproved = getMostImprovedCategory(MOCK_PERSONAL_RECORDS);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Personal Records</Text>
              <Text style={styles.headerSubtitle}>Your best performances</Text>
            </View>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Stats Summary */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{totalPRs}</Text>
              <Text style={styles.statLabel}>Total PRs</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{latestPRDate}</Text>
              <Text style={styles.statLabel}>Latest PR</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{mostImproved}</Text>
              <Text style={styles.statLabel}>Top Category</Text>
            </View>
          </View>

          {/* Filter Tabs */}
          <View style={styles.filterContainer}>
            {FILTER_TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.filterTab,
                  activeFilter === tab && styles.filterTabActive,
                ]}
                onPress={() => setActiveFilter(tab)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    activeFilter === tab && styles.filterTabTextActive,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* PR List */}
          <View style={styles.listContainer}>
            {filteredRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="trophy-outline"
                  size={48}
                  color={colors.textTertiary}
                />
                <Text style={styles.emptyStateText}>
                  No records in this category yet
                </Text>
              </View>
            ) : (
              filteredRecords.map((record) => (
                <View key={record.id} style={styles.prCard}>
                  <View style={styles.prIconContainer}>
                    <Text style={styles.prIcon}>{record.icon}</Text>
                  </View>

                  <View style={styles.prContent}>
                    <View style={styles.prTopRow}>
                      <Text style={styles.prExercise}>{record.exercise}</Text>
                      {isNewRecord(record.date) && (
                        <View style={styles.newBadge}>
                          <Text style={styles.newBadgeText}>NEW</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.prValue}>
                      {record.value}{' '}
                      <Text style={styles.prUnit}>{record.unit}</Text>
                    </Text>

                    <View style={styles.prDateRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={12}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.prDate}>
                        {format(new Date(record.date), 'MMM d, yyyy')}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Add PR Button */}
          <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
            <Ionicons
              name="add-circle-outline"
              size={22}
              color={colors.primary}
            />
            <Text style={styles.addButtonText}>Add New Record</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },

  // Stats Summary
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },

  // Filter Tabs
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  filterTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  filterTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterTabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  filterTabTextActive: {
    color: colors.background,
  },

  // PR List
  listContainer: {
    paddingHorizontal: spacing.lg,
  },
  prCard: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
    alignItems: 'center',
  },
  prIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  prIcon: {
    fontSize: 28,
  },
  prContent: {
    flex: 1,
  },
  prTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  prExercise: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    flex: 1,
  },
  newBadge: {
    backgroundColor: colors.success,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: spacing.sm,
  },
  newBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  prValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  prUnit: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.primaryLight,
  },
  prDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  prDate: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  emptyStateText: {
    fontSize: typography.sizes.base,
    color: colors.textTertiary,
  },

  // Add Button
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
  },
  addButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
});
