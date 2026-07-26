// src/screens/main/ProgressScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Modal,
  TextInput,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { format, addDays } from 'date-fns';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, typography } from '../../theme';
import { MainStackNavigationProp } from '../../navigation/types';
import {
  MOCK_WEIGHT_DATA,
  MOCK_MEASUREMENTS,
  MOCK_PROGRESS_PHOTOS,
  MOCK_PERSONAL_RECORDS,
  MOCK_WEEKLY_SUMMARIES,
  type WeightEntry,
  type MeasurementEntry,
  type ProgressPhoto,
  type PersonalRecord,
  type WeeklySummary,
} from '../../data/progress';

const { width } = Dimensions.get('window');

const TABS = ['Weight', 'Body', 'Photos', 'Analytics', 'PRs'] as const;
type TabType = (typeof TABS)[number];

const CARD_BORDER_COLOR = 'rgba(255, 215, 0, 0.1)';
const CARD_BORDER_RADIUS = 16;
const BAR_MAX_HEIGHT = 150;
const BAR_WIDTH = 30;

// -- Weight Tab --

const WeightTab = ({ data, onLogWeight }: { data: WeightEntry[]; onLogWeight: () => void }) => {
  const latestWeight = data[data.length - 1]?.weight ?? 0;
  const firstWeight = data[0]?.weight ?? 0;
  const weightChange = latestWeight - firstWeight;
  const changeSign = weightChange >= 0 ? '+' : '';

  const minWeight = Math.min(...data.map((d) => d.weight));
  const maxWeight = Math.max(...data.map((d) => d.weight));
  const range = maxWeight - minWeight || 1;

  return (
    <View>
      {/* Current Weight Card */}
      <View style={styles.card}>
        <LinearGradient
          colors={['rgba(255, 215, 0, 0.08)', 'rgba(255, 215, 0, 0.02)']}
          style={styles.currentWeightGradient}
        >
          <Text style={styles.cardLabel}>Current Weight</Text>
          <View style={styles.currentWeightRow}>
            <Text style={styles.currentWeightValue}>{latestWeight}</Text>
            <Text style={styles.currentWeightUnit}>kg</Text>
          </View>
          <View style={styles.weightChangeRow}>
            <Ionicons
              name={weightChange <= 0 ? 'trending-down' : 'trending-up'}
              size={18}
              color={weightChange <= 0 ? colors.success : colors.error}
            />
            <Text
              style={[
                styles.weightChangeText,
                { color: weightChange <= 0 ? colors.success : colors.error },
              ]}
            >
              {changeSign}
              {weightChange.toFixed(1)} kg since start
            </Text>
          </View>
        </LinearGradient>
      </View>

      {/* Bar Chart */}
      <View style={styles.card}>
        <Text style={[styles.cardTitle, styles.cardPadded]}>Weight Trend</Text>
        <View style={styles.chartContainer}>
          {data.map((entry, index) => {
            const normalized = (entry.weight - minWeight) / range;
            const barHeight = Math.max(normalized * BAR_MAX_HEIGHT, 8);
            const isLatest = index === data.length - 1;
            return (
              <View key={entry.id} style={styles.barColumn}>
                <Text style={styles.barValue}>{entry.weight}</Text>
                <View style={styles.barWrapper}>
                  <LinearGradient
                    colors={
                      isLatest
                        ? [colors.primary, colors.primaryDark]
                        : ['rgba(255, 215, 0, 0.6)', 'rgba(255, 215, 0, 0.3)']
                    }
                    style={[
                      styles.bar,
                      {
                        height: barHeight,
                        width: BAR_WIDTH,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>
                  {format(new Date(entry.date), 'd/M')}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Log Weight Button */}
      <TouchableOpacity style={styles.outlineButton} activeOpacity={0.7} onPress={onLogWeight}>
        <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
        <Text style={styles.outlineButtonText}>Log Weight</Text>
      </TouchableOpacity>
    </View>
  );
};

// -- Body (Measurements) Tab --

type MeasurementKey = 'chest' | 'waist' | 'hips' | 'biceps' | 'thighs';
const MEASUREMENT_LABELS: Record<MeasurementKey, string> = {
  chest: 'Chest',
  waist: 'Waist',
  hips: 'Hips',
  biceps: 'Biceps',
  thighs: 'Thighs',
};

const MeasurementRow = ({
  label,
  previous,
  current,
}: {
  label: string;
  previous: number | null;
  current: number | null;
}) => {
  const diff =
    current != null && previous != null ? current - previous : null;
  const isPositive = diff != null && diff > 0;
  const isNegative = diff != null && diff < 0;

  return (
    <View style={styles.measurementRow}>
      <Text style={styles.measurementLabel}>{label}</Text>
      <View style={styles.measurementValues}>
        <Text style={styles.measurementPrevious}>
          {previous != null ? `${previous} cm` : '--'}
        </Text>
        <Ionicons
          name="arrow-forward"
          size={14}
          color={colors.textTertiary}
          style={styles.measurementArrow}
        />
        <Text style={styles.measurementCurrent}>
          {current != null ? `${current} cm` : '--'}
        </Text>
      </View>
      {diff != null && (
        <View style={styles.measurementChangeContainer}>
          <Ionicons
            name={isPositive ? 'caret-up' : isNegative ? 'caret-down' : 'remove'}
            size={12}
            color={
              label === 'Waist'
                ? isNegative
                  ? colors.success
                  : isPositive
                    ? colors.error
                    : colors.textTertiary
                : isPositive
                  ? colors.success
                  : isNegative
                    ? colors.error
                    : colors.textTertiary
            }
          />
          <Text
            style={[
              styles.measurementChange,
              {
                color:
                  label === 'Waist'
                    ? isNegative
                      ? colors.success
                      : isPositive
                        ? colors.error
                        : colors.textTertiary
                    : isPositive
                      ? colors.success
                      : isNegative
                        ? colors.error
                        : colors.textTertiary,
              },
            ]}
          >
            {Math.abs(diff).toFixed(1)}
          </Text>
        </View>
      )}
    </View>
  );
};

const BodyTab = ({ data, onAddMeasurement }: { data: MeasurementEntry[]; onAddMeasurement: () => void }) => {
  const previous = data.length >= 2 ? data[data.length - 2] : null;
  const current = data.length >= 1 ? data[data.length - 1] : null;

  const keys: MeasurementKey[] = ['chest', 'waist', 'hips', 'biceps', 'thighs'];

  return (
    <View>
      <View style={styles.card}>
        <View style={styles.cardPaddedSection}>
          <Text style={styles.cardTitle}>Latest vs Previous</Text>
          <Text style={styles.cardSubtitle}>
            {previous
              ? `${format(new Date(previous.date), 'MMM d')} vs ${format(new Date(current!.date), 'MMM d, yyyy')}`
              : 'No comparison data'}
          </Text>
        </View>
        <View style={styles.measurementsList}>
          {keys.map((key) => (
            <MeasurementRow
              key={key}
              label={MEASUREMENT_LABELS[key]}
              previous={previous ? previous[key] : null}
              current={current ? current[key] : null}
            />
          ))}
        </View>
      </View>

      {/* Add Measurement Button */}
      <TouchableOpacity style={styles.outlineButton} activeOpacity={0.7} onPress={onAddMeasurement}>
        <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
        <Text style={styles.outlineButtonText}>Add Measurements</Text>
      </TouchableOpacity>
    </View>
  );
};

// -- Photos Tab --

const PhotoCard = ({ photo }: { photo: ProgressPhoto }) => {
  return (
    <View style={styles.photoCard}>
      {photo.uri ? (
        <Image source={{ uri: photo.uri }} style={styles.photoImage} />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Ionicons name="camera-outline" size={36} color={colors.textTertiary} />
        </View>
      )}
      <View style={styles.photoInfo}>
        <Text style={styles.photoLabel}>{photo.label}</Text>
        <Text style={styles.photoDate}>
          {format(new Date(photo.date), 'MMM d, yyyy')}
        </Text>
      </View>
    </View>
  );
};

const PhotosTab = ({ data, onAddPhoto }: { data: ProgressPhoto[]; onAddPhoto: () => void }) => {
  return (
    <View>
      <View style={styles.photosGrid}>
        {data.map((photo) => (
          <PhotoCard key={photo.id} photo={photo} />
        ))}
      </View>

      {/* Add Photo Button */}
      <TouchableOpacity style={styles.outlineButton} activeOpacity={0.7} onPress={onAddPhoto}>
        <Ionicons name="camera-outline" size={20} color={colors.primary} />
        <Text style={styles.outlineButtonText}>Add Photo</Text>
      </TouchableOpacity>
    </View>
  );
};

// -- Analytics Tab --

const AnalyticsTab = ({ data }: { data: WeeklySummary[] }) => {
  const totals = useMemo(() => {
    return data.reduce(
      (acc, week) => ({
        workouts: acc.workouts + week.workoutsCompleted,
        duration: acc.duration + week.totalDuration,
        calories: acc.calories + week.caloriesBurned,
      }),
      { workouts: 0, duration: 0, calories: 0 },
    );
  }, [data]);

  const formatDuration = (mins: number): string => {
    const hours = Math.floor(mins / 60);
    const remaining = mins % 60;
    if (hours === 0) return `${remaining}m`;
    return remaining > 0 ? `${hours}h ${remaining}m` : `${hours}h`;
  };

  return (
    <View>
      {/* Total Stats Summary */}
      <View style={styles.card}>
        <LinearGradient
          colors={['rgba(255, 215, 0, 0.1)', 'rgba(255, 215, 0, 0.02)']}
          style={styles.totalStatsGradient}
        >
          <Text style={styles.cardTitle}>Overall Summary</Text>
          <View style={styles.totalStatsRow}>
            <View style={styles.totalStatItem}>
              <Ionicons name="barbell-outline" size={22} color={colors.primary} />
              <Text style={styles.totalStatValue}>{totals.workouts}</Text>
              <Text style={styles.totalStatLabel}>Workouts</Text>
            </View>
            <View style={styles.totalStatDivider} />
            <View style={styles.totalStatItem}>
              <Ionicons name="time-outline" size={22} color={colors.primary} />
              <Text style={styles.totalStatValue}>
                {formatDuration(totals.duration)}
              </Text>
              <Text style={styles.totalStatLabel}>Duration</Text>
            </View>
            <View style={styles.totalStatDivider} />
            <View style={styles.totalStatItem}>
              <Ionicons name="flame-outline" size={22} color={colors.primary} />
              <Text style={styles.totalStatValue}>
                {totals.calories.toLocaleString()}
              </Text>
              <Text style={styles.totalStatLabel}>Calories</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Weekly Summary Cards */}
      <Text style={styles.sectionLabel}>Weekly Breakdown</Text>
      {data.map((week, index) => {
        const weekStartDate = new Date(week.weekStart);
        const weekEndDate = addDays(weekStartDate, 6);
        const progressWidth = (week.workoutsCompleted / 7) * 100;

        return (
          <View key={index} style={styles.card}>
            <View style={styles.weekHeader}>
              <Text style={styles.weekDateRange}>
                {format(weekStartDate, 'MMM d')} -{' '}
                {format(weekEndDate, 'MMM d')}
              </Text>
              <View style={styles.weekBadge}>
                <Text style={styles.weekBadgeText}>
                  {week.workoutsCompleted}/7
                </Text>
              </View>
            </View>

            <View style={styles.weekStatsRow}>
              <View style={styles.weekStatItem}>
                <Ionicons
                  name="barbell-outline"
                  size={16}
                  color={colors.textSecondary}
                />
                <Text style={styles.weekStatValue}>
                  {week.workoutsCompleted}
                </Text>
                <Text style={styles.weekStatLabel}>Workouts</Text>
              </View>
              <View style={styles.weekStatItem}>
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={colors.textSecondary}
                />
                <Text style={styles.weekStatValue}>
                  {formatDuration(week.totalDuration)}
                </Text>
                <Text style={styles.weekStatLabel}>Duration</Text>
              </View>
              <View style={styles.weekStatItem}>
                <Ionicons
                  name="flame-outline"
                  size={16}
                  color={colors.textSecondary}
                />
                <Text style={styles.weekStatValue}>
                  {week.caloriesBurned.toLocaleString()}
                </Text>
                <Text style={styles.weekStatLabel}>Calories</Text>
              </View>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.progressBarFill,
                    { width: `${Math.min(progressWidth, 100)}%` },
                  ]}
                />
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

// -- PRs Tab --

const PRCard = ({ record }: { record: PersonalRecord }) => {
  return (
    <View style={styles.prCard}>
      <View style={styles.prIconContainer}>
        <Text style={styles.prIcon}>{record.icon}</Text>
      </View>
      <View style={styles.prContent}>
        <Text style={styles.prExercise}>{record.exercise}</Text>
        <Text style={styles.prDate}>
          {format(new Date(record.date), 'MMM d, yyyy')}
        </Text>
      </View>
      <View style={styles.prValueContainer}>
        <Text style={styles.prValue}>{record.value}</Text>
        <Text style={styles.prUnit}>{record.unit}</Text>
      </View>
    </View>
  );
};

const PRsTab = ({
  data,
  onViewAll,
}: {
  data: PersonalRecord[];
  onViewAll: () => void;
}) => {
  return (
    <View>
      {data.map((record) => (
        <PRCard key={record.id} record={record} />
      ))}

      {/* View All Button */}
      <TouchableOpacity
        style={styles.outlineButton}
        activeOpacity={0.7}
        onPress={onViewAll}
      >
        <Ionicons name="trophy-outline" size={20} color={colors.primary} />
        <Text style={styles.outlineButtonText}>View All PRs</Text>
      </TouchableOpacity>
    </View>
  );
};

// -- Main Screen --

export const ProgressScreen = () => {
  const navigation = useNavigation<MainStackNavigationProp>();
  const [activeTab, setActiveTab] = useState<TabType>('Weight');

  // Lifted state for data
  const [weightData, setWeightData] = useState<WeightEntry[]>(MOCK_WEIGHT_DATA);
  const [measurementsData, setMeasurementsData] = useState<MeasurementEntry[]>(MOCK_MEASUREMENTS);
  const [photosData, setPhotosData] = useState<ProgressPhoto[]>(MOCK_PROGRESS_PHOTOS);

  // Modal states
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [weightInput, setWeightInput] = useState('');

  const [showMeasurementsModal, setShowMeasurementsModal] = useState(false);
  const [measurementInputs, setMeasurementInputs] = useState({
    chest: '',
    waist: '',
    hips: '',
    biceps: '',
    thighs: '',
  });

  const handleViewAllPRs = () => {
    navigation.navigate('PersonalRecords');
  };

  const handleLogWeight = () => {
    setWeightInput('');
    setShowWeightModal(true);
  };

  const handleSaveWeight = () => {
    const weight = parseFloat(weightInput);
    if (isNaN(weight) || weight <= 0) {
      Alert.alert('Invalid', 'Please enter a valid weight.');
      return;
    }
    const newEntry: WeightEntry = {
      id: `w${weightData.length + 1}`,
      date: new Date().toISOString(),
      weight: Math.round(weight * 10) / 10,
    };
    setWeightData((prev) => [...prev, newEntry]);
    setShowWeightModal(false);
    Alert.alert('Saved', `Weight ${weight} kg logged successfully!`);
  };

  const handleAddMeasurement = () => {
    const latest = measurementsData[measurementsData.length - 1];
    setMeasurementInputs({
      chest: latest?.chest?.toString() || '',
      waist: latest?.waist?.toString() || '',
      hips: latest?.hips?.toString() || '',
      biceps: latest?.biceps?.toString() || '',
      thighs: latest?.thighs?.toString() || '',
    });
    setShowMeasurementsModal(true);
  };

  const handleSaveMeasurements = () => {
    const parse = (v: string) => {
      const n = parseFloat(v);
      return isNaN(n) ? null : n;
    };
    const newEntry: MeasurementEntry = {
      id: `m${measurementsData.length + 1}`,
      date: new Date().toISOString(),
      chest: parse(measurementInputs.chest),
      waist: parse(measurementInputs.waist),
      hips: parse(measurementInputs.hips),
      biceps: parse(measurementInputs.biceps),
      thighs: parse(measurementInputs.thighs),
    };
    setMeasurementsData((prev) => [...prev, newEntry]);
    setShowMeasurementsModal(false);
    Alert.alert('Saved', 'Measurements updated successfully!');
  };

  const handleAddPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      Alert.alert('Photo Label', 'Choose a label for this photo:', [
        { text: 'Front', onPress: () => addPhoto(result.assets[0].uri, 'Front') },
        { text: 'Side', onPress: () => addPhoto(result.assets[0].uri, 'Side') },
        { text: 'Back', onPress: () => addPhoto(result.assets[0].uri, 'Back') },
      ]);
    }
  };

  const addPhoto = (uri: string, label: string) => {
    const newPhoto: ProgressPhoto = {
      id: `pp${photosData.length + 1}`,
      date: new Date().toISOString(),
      uri,
      label,
    };
    setPhotosData((prev) => [...prev, newPhoto]);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Weight':
        return <WeightTab data={weightData} onLogWeight={handleLogWeight} />;
      case 'Body':
        return <BodyTab data={measurementsData} onAddMeasurement={handleAddMeasurement} />;
      case 'Photos':
        return <PhotosTab data={photosData} onAddPhoto={handleAddPhoto} />;
      case 'Analytics':
        return <AnalyticsTab data={MOCK_WEEKLY_SUMMARIES} />;
      case 'PRs':
        return (
          <PRsTab data={MOCK_PERSONAL_RECORDS} onViewAll={handleViewAllPRs} />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Progress</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.accentLine} />

        {/* Tab Selector */}
        <View style={styles.tabSelectorContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabScrollContent}
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.tabPill,
                    isActive ? styles.tabPillActive : styles.tabPillInactive,
                  ]}
                  onPress={() => setActiveTab(tab)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.tabPillText,
                      isActive
                        ? styles.tabPillTextActive
                        : styles.tabPillTextInactive,
                    ]}
                  >
                    {tab}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Tab Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderTabContent()}
      </ScrollView>

      {/* Log Weight Modal */}
      <Modal visible={showWeightModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Weight</Text>
              <TouchableOpacity onPress={() => setShowWeightModal(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Enter your weight (kg)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 72.5"
              placeholderTextColor={colors.textTertiary}
              keyboardType="decimal-pad"
              value={weightInput}
              onChangeText={setWeightInput}
              autoFocus
            />
            <TouchableOpacity style={styles.modalSaveButton} onPress={handleSaveWeight} activeOpacity={0.8}>
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                style={styles.modalSaveGradient}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Measurements Modal */}
      <Modal visible={showMeasurementsModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Body Measurements</Text>
              <TouchableOpacity onPress={() => setShowMeasurementsModal(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {(['chest', 'waist', 'hips', 'biceps', 'thighs'] as const).map((key) => (
                <View key={key} style={styles.modalInputRow}>
                  <Text style={styles.modalInputLabel}>
                    {key.charAt(0).toUpperCase() + key.slice(1)} (cm)
                  </Text>
                  <TextInput
                    style={styles.modalInputSmall}
                    placeholder="--"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="decimal-pad"
                    value={measurementInputs[key]}
                    onChangeText={(v) =>
                      setMeasurementInputs((prev) => ({ ...prev, [key]: v }))
                    }
                  />
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalSaveButton} onPress={handleSaveMeasurements} activeOpacity={0.8}>
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                style={styles.modalSaveGradient}
              >
                <Text style={styles.modalSaveText}>Save Measurements</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

// -- Styles --

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    backgroundColor: colors.background,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  accentLine: {
    height: 2,
    backgroundColor: colors.primary,
    marginHorizontal: spacing.xxl,
    borderRadius: 1,
    opacity: 0.5,
  },

  // Tab Selector
  tabSelectorContainer: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  tabScrollContent: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  tabPill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: 20,
  },
  tabPillActive: {
    backgroundColor: colors.primary,
  },
  tabPillInactive: {
    backgroundColor: colors.backgroundElevated,
  },
  tabPillText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  tabPillTextActive: {
    color: colors.background,
  },
  tabPillTextInactive: {
    color: colors.textSecondary,
  },

  // Scroll
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl + spacing.xl,
  },

  // Card
  card: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
    borderColor: CARD_BORDER_COLOR,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  cardSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  cardLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  cardPadded: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  cardPaddedSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },

  // Outline Button
  outlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: CARD_BORDER_RADIUS,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  outlineButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },

  // Section Label
  sectionLabel: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },

  // -- Weight Tab Styles --
  currentWeightGradient: {
    padding: spacing.lg,
  },
  currentWeightRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.sm,
  },
  currentWeightValue: {
    fontSize: typography.sizes['5xl'],
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    lineHeight: typography.sizes['5xl'] + 4,
  },
  currentWeightUnit: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginBottom: 6,
    marginLeft: spacing.xs,
  },
  weightChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  weightChangeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },

  // Bar Chart
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    minHeight: BAR_MAX_HEIGHT + 60,
  },
  barColumn: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  barValue: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  barWrapper: {
    justifyContent: 'flex-end',
  },
  bar: {
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 10,
    color: colors.textTertiary,
    fontWeight: typography.weights.medium,
  },

  // -- Body (Measurements) Tab Styles --
  measurementsList: {
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.md,
  },
  measurementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  measurementLabel: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  measurementValues: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  measurementPrevious: {
    fontSize: typography.sizes.sm,
    color: colors.textTertiary,
  },
  measurementArrow: {
    marginHorizontal: spacing.sm,
  },
  measurementCurrent: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  measurementChangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
    minWidth: 40,
    justifyContent: 'flex-end',
  },
  measurementChange: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginLeft: 2,
  },

  // -- Photos Tab Styles --
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  photoCard: {
    width: (width - spacing.md * 2 - spacing.md) / 2,
    backgroundColor: colors.backgroundElevated,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
    borderColor: CARD_BORDER_COLOR,
    overflow: 'hidden',
  },
  photoPlaceholder: {
    height: 160,
    backgroundColor: colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoInfo: {
    padding: spacing.sm,
  },
  photoLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  photoDate: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },

  // -- Analytics Tab Styles --
  totalStatsGradient: {
    padding: spacing.lg,
  },
  totalStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  totalStatItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  totalStatValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  totalStatLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  totalStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    marginBottom: spacing.sm,
  },
  weekDateRange: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  weekBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 10,
  },
  weekBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  weekStatsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  weekStatItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  weekStatValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  weekStatLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  progressBarContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },

  // -- PRs Tab Styles --
  prCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
    borderColor: CARD_BORDER_COLOR,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  prIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  prIcon: {
    fontSize: 22,
  },
  prContent: {
    flex: 1,
  },
  prExercise: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  prDate: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  prValueContainer: {
    alignItems: 'flex-end',
  },
  prValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  prUnit: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // -- Photo Image Style --
  photoImage: {
    height: 160,
    width: '100%',
    resizeMode: 'cover',
  },

  // -- Modal Styles --
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    backgroundColor: colors.backgroundElevated,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  modalLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  modalInput: {
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.primary,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
    marginBottom: spacing.lg,
  },
  modalScroll: {
    maxHeight: 300,
    marginBottom: spacing.md,
  },
  modalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  modalInputLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    flex: 1,
  },
  modalInputSmall: {
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 10,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    textAlign: 'center',
    width: 100,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
  },
  modalSaveButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  modalSaveGradient: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
});
