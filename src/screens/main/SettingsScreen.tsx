// src/screens/main/SettingsScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';
import { MainStackNavigationProp } from '../../navigation/types';

export default function SettingsScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();

  // Preferences
  const [isMetric, setIsMetric] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);

  // Notifications
  const [workoutReminders, setWorkoutReminders] = useState(true);
  const [streakReminders, setStreakReminders] = useState(true);
  const [achievementAlerts, setAchievementAlerts] = useState(true);

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement account deletion
          },
        },
      ]
    );
  };

  const renderSwitchRow = (
    label: string,
    value: boolean,
    onValueChange: (val: boolean) => void,
    disabled?: boolean
  ) => (
    <View style={styles.menuRow}>
      <Text style={[styles.menuLabel, disabled && styles.menuLabelDisabled]}>
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{
          false: 'rgba(255,255,255,0.1)',
          true: 'rgba(255, 215, 0, 0.3)',
        }}
        thumbColor={value ? colors.primary : colors.textSecondary}
      />
    </View>
  );

  const renderNavRow = (label: string, onPress: () => void) => (
    <TouchableOpacity style={styles.menuRow} onPress={onPress}>
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  const renderInfoRow = (label: string, value: string) => (
    <View style={styles.menuRow}>
      <Text style={styles.menuLabel}>{label}</Text>
      <Text style={styles.menuValue}>{value}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Preferences */}
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          <View style={styles.menuRow}>
            <Text style={styles.menuLabel}>Units</Text>
            <View style={styles.unitToggle}>
              <TouchableOpacity
                style={[
                  styles.unitOption,
                  isMetric && styles.unitOptionActive,
                ]}
                onPress={() => setIsMetric(true)}
              >
                <Text
                  style={[
                    styles.unitOptionText,
                    isMetric && styles.unitOptionTextActive,
                  ]}
                >
                  Metric
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitOption,
                  !isMetric && styles.unitOptionActive,
                ]}
                onPress={() => setIsMetric(false)}
              >
                <Text
                  style={[
                    styles.unitOptionText,
                    !isMetric && styles.unitOptionTextActive,
                  ]}
                >
                  Imperial
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.separator} />
          {renderSwitchRow('Dark Mode', true, () => {}, true)}
          <View style={styles.separator} />
          {renderSwitchRow('Sound Effects', soundEffects, setSoundEffects)}
        </View>

        {/* Notifications */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          {renderSwitchRow(
            'Workout Reminders',
            workoutReminders,
            setWorkoutReminders
          )}
          <View style={styles.separator} />
          {renderSwitchRow(
            'Streak Reminders',
            streakReminders,
            setStreakReminders
          )}
          <View style={styles.separator} />
          {renderSwitchRow(
            'Achievement Alerts',
            achievementAlerts,
            setAchievementAlerts
          )}
        </View>

        {/* Account */}
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          {renderNavRow('Change Password', () =>
            navigation.navigate('EditProfile')
          )}
          <View style={styles.separator} />
          <TouchableOpacity
            style={styles.menuRow}
            onPress={handleDeleteAccount}
          >
            <Text style={styles.menuLabelDanger}>Delete Account</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>

        {/* About */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          {renderInfoRow('App Version', '1.0.0')}
          <View style={styles.separator} />
          {renderNavRow('Terms of Service', () => {
            // TODO: Navigate to Terms of Service
          })}
          <View style={styles.separator} />
          {renderNavRow('Privacy Policy', () => {
            // TODO: Navigate to Privacy Policy
          })}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 52,
  },
  menuLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
  },
  menuLabelDisabled: {
    color: colors.textSecondary,
  },
  menuLabelDanger: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.error,
  },
  menuValue: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.regular,
    color: colors.textSecondary,
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginHorizontal: spacing.md,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 2,
  },
  unitOption: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 10,
  },
  unitOptionActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
  },
  unitOptionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  unitOptionTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  bottomSpacer: {
    height: 100,
  },
});
