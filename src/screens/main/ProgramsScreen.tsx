// src/screens/main/ProgramsScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';
import { MainStackNavigationProp } from '../../navigation/types';
import { PROGRAMS } from '../../data/programs';
import { useProgram } from '../../contexts/ProgramContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - spacing.lg * 3) / 2;

const categories = ['All', 'Boxing', 'Running', 'Cycling', 'Swimming', 'HIIT', 'Yoga'];

export const ProgramsScreen = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const navigation = useNavigation<MainStackNavigationProp>();
  const { isEnrolled, getProgress } = useProgram();

  const myPrograms = PROGRAMS.filter((p) => isEnrolled(p.id));

  const filteredPrograms = PROGRAMS.filter((program) => {
    const matchesCategory = selectedCategory === 'All' || program.category === selectedCategory;
    const matchesSearch = program.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Training Programs</Text>
          <Text style={styles.headerSubtitle}>Choose your path to greatness</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search programs..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategory(category)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Programs Grid */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.programsContainer}
      >
        {/* My Programs Section */}
        {myPrograms.length > 0 && (
          <View style={styles.myProgramsSection}>
            <Text style={styles.sectionTitle}>My Programs</Text>
            {myPrograms.map((program) => {
              const progress = getProgress(program.id);
              const completedCount = progress ? progress.completedWorkouts.length : 0;
              const progressPercent = program.totalWorkouts > 0
                ? Math.round((completedCount / program.totalWorkouts) * 100)
                : 0;

              return (
                <TouchableOpacity
                  key={program.id}
                  style={styles.myProgramCard}
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate('ProgramDetail', { programId: program.id })}
                >
                  <LinearGradient
                    colors={program.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.myProgramGradient}
                  >
                    <Text style={styles.myProgramIcon}>{program.icon}</Text>
                  </LinearGradient>
                  <View style={styles.myProgramInfo}>
                    <Text style={styles.myProgramTitle} numberOfLines={1}>{program.title}</Text>
                    <Text style={styles.myProgramMeta}>
                      Week {progress?.currentWeek || 1} of {program.weeks} · {completedCount}/{program.totalWorkouts} workouts
                    </Text>
                    <View style={styles.myProgramProgressBarBg}>
                      <View style={[styles.myProgramProgressBarFill, { width: `${progressPercent}%` }]} />
                    </View>
                  </View>
                  <View style={styles.myProgramPercent}>
                    <Text style={styles.myProgramPercentText}>{progressPercent}%</Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <Text style={[styles.sectionTitle, { paddingHorizontal: 0, marginBottom: spacing.md }]}>
          All Programs
        </Text>
        <View style={styles.programsGrid}>
          {filteredPrograms.map((program) => (
            <TouchableOpacity
              key={program.id}
              style={styles.programCard}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('ProgramDetail', { programId: program.id })}
            >
              <LinearGradient
                colors={program.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.programGradient}
              >
                {/* Icon */}
                <View style={styles.programIconContainer}>
                  <Text style={styles.programIcon}>{program.icon}</Text>
                </View>

                {/* Level Badge */}
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>{program.level}</Text>
                </View>
              </LinearGradient>

              {/* Program Info */}
              <View style={styles.programInfo}>
                <Text style={styles.programTitle} numberOfLines={2}>
                  {program.title}
                </Text>

                <View style={styles.programDetails}>
                  <View style={styles.detailItem}>
                    <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.detailText}>{program.duration}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Ionicons name="barbell-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.detailText}>{program.totalWorkouts} workouts</Text>
                  </View>
                </View>

                {/* Start Button */}
                <TouchableOpacity
                  style={styles.startButton}
                  activeOpacity={0.8}
                  onPress={() => navigation.navigate('ProgramDetail', { programId: program.id })}
                >
                  <Text style={styles.startButtonText}>
                    {isEnrolled(program.id) ? 'Continue' : 'Start Program'}
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Empty State */}
        {filteredPrograms.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>No programs found</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting your search or category filter
            </Text>
          </View>
        )}

        {/* Featured Section */}
        <View style={styles.featuredSection}>
          <Text style={styles.sectionTitle}>Featured This Week</Text>
          
          <TouchableOpacity style={styles.featuredCard} activeOpacity={0.9} onPress={() => navigation.navigate('ProgramDetail', { programId: 'p5' })}>
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.featuredGradient}
            >
              <View style={styles.featuredContent}>
                <View style={styles.featuredInfo}>
                  <Text style={styles.featuredBadge}>⭐ FEATURED</Text>
                  <Text style={styles.featuredTitle}>30-Day Challenge</Text>
                  <Text style={styles.featuredDescription}>
                    Transform your body in just one month with our intensive program
                  </Text>
                  <View style={styles.featuredStats}>
                    <View style={styles.featuredStat}>
                      <Ionicons name="people" size={16} color={colors.background} />
                      <Text style={styles.featuredStatText}>2.5k joined</Text>
                    </View>
                    <View style={styles.featuredStat}>
                      <Ionicons name="star" size={16} color={colors.background} />
                      <Text style={styles.featuredStatText}>4.9 rating</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.featuredIconContainer}>
                  <Text style={styles.featuredIcon}>🏆</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
  },
  categoriesContainer: {
    marginBottom: spacing.md,
  },
  categoriesContent: {
    paddingHorizontal: spacing.lg,
  },
  categoryChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 12,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
    alignItems: 'center',
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  categoryTextActive: {
    color: colors.background,
  },
  programsContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  programsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  programCard: {
    width: CARD_WIDTH,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 20,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  programGradient: {
    height: 140,
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  programIconContainer: {
    alignSelf: 'flex-start',
  },
  programIcon: {
    fontSize: 48,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  levelText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  programInfo: {
    padding: spacing.md,
  },
  programTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    minHeight: 40,
  },
  programDetails: {
    marginBottom: spacing.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  detailText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderRadius: 10,
  },
  startButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  featuredSection: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  featuredCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  featuredGradient: {
    padding: spacing.lg,
  },
  featuredContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  featuredInfo: {
    flex: 1,
  },
  featuredBadge: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.background,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
  },
  featuredTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.background,
    marginBottom: spacing.sm,
  },
  featuredDescription: {
    fontSize: typography.sizes.sm,
    color: 'rgba(0, 0, 0, 0.7)',
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  featuredStats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  featuredStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  featuredStatText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.background,
  },
  featuredIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredIcon: {
    fontSize: 64,
  },

  // My Programs
  myProgramsSection: {
    marginBottom: spacing.lg,
  },
  myProgramCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  myProgramGradient: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  myProgramIcon: {
    fontSize: 26,
  },
  myProgramInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  myProgramTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  myProgramMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  myProgramProgressBarBg: {
    height: 6,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  myProgramProgressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  myProgramPercent: {
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  myProgramPercentText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: 2,
  },
});