// src/screens/main/EditProfileScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { colors, spacing, typography } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';
import { db, storage } from '../../config/firebase';

export const EditProfileScreen = () => {
  const navigation = useNavigation();
  const { user, updateUserProfile, updateUserEmail, changePassword, deleteAccount, deleteAccountSocial } = useAuth();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState('');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [localImageUri, setLocalImageUri] = useState('');
  const [loading, setLoading] = useState(false);

  // Change password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Delete account
  const [deletePassword, setDeletePassword] = useState('');

  // Email change password (cross-platform)
  const [emailChangePassword, setEmailChangePassword] = useState('');
  const [showEmailPasswordField, setShowEmailPasswordField] = useState(false);

  // Section visibility
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showDeleteSection, setShowDeleteSection] = useState(false);

  // Check if user signed in with email/password (not social)
  const isEmailUser = user?.providerData?.some(p => p.providerId === 'password');

  // Load bio from Firestore
  React.useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setBio(data.bio || '');
        }
      } catch (error) {
        // Profile not saved yet
      }
    };
    loadProfile();
  }, [user]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      if (asset.uri) {
        setLocalImageUri(asset.uri);
        setPhotoURL(asset.uri);
      }
    }
  };

  const uploadProfileImage = async (uri: string): Promise<string> => {
    if (!user) throw new Error('No user');
    const response = await fetch(uri);
    const blob = await response.blob();
    const imageRef = ref(storage, `profile_photos/${user.uid}`);
    await uploadBytes(imageRef, blob);
    return await getDownloadURL(imageRef);
  };

  const handleSaveProfile = async () => {
    if (!displayName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    setLoading(true);
    try {
      let finalPhotoURL = photoURL;

      // Upload new image to Firebase Storage if user picked a new one
      if (localImageUri) {
        finalPhotoURL = await uploadProfileImage(localImageUri);
        setLocalImageUri('');
      }

      // Update Firebase Auth profile
      await updateUserProfile({
        displayName: displayName.trim(),
        photoURL: finalPhotoURL || undefined,
      });

      // Save full profile to Firestore
      if (user) {
        await setDoc(doc(db, 'users', user.uid), {
          displayName: displayName.trim(),
          email: user.email,
          bio: bio.trim(),
          photoURL: finalPhotoURL || '',
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      }

      setPhotoURL(finalPhotoURL);
      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEmail = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Email cannot be empty');
      return;
    }

    if (!showEmailPasswordField) {
      setShowEmailPasswordField(true);
      return;
    }

    if (!emailChangePassword) {
      Alert.alert('Error', 'Please enter your password to confirm email change');
      return;
    }

    setLoading(true);
    try {
      await updateUserEmail(email.trim(), emailChangePassword);
      setShowEmailPasswordField(false);
      setEmailChangePassword('');
      Alert.alert('Success', 'Email updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordSection(false);
      Alert.alert('Success', 'Password changed successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = () => {
      Alert.alert(
        'Delete Account',
        'This action is permanent and cannot be undone. All your data will be lost.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete Forever',
            style: 'destructive',
            onPress: async () => {
              setLoading(true);
              try {
                if (isEmailUser) {
                  await deleteAccount(deletePassword);
                } else {
                  await deleteAccountSocial();
                }
              } catch (error: any) {
                Alert.alert('Error', error.message);
                setLoading(false);
              }
            },
          },
        ]
      );
    };

    if (isEmailUser) {
      if (!deletePassword) {
        Alert.alert('Error', 'Please enter your password to confirm');
        return;
      }
      confirmDelete();
    } else {
      confirmDelete();
    }
  };

  const initial = (displayName || 'U').charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSaveProfile} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={styles.saveButton}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Profile Picture */}
        <TouchableOpacity style={styles.avatarContainer} onPress={pickImage}>
          {photoURL ? (
            <Image source={{ uri: photoURL }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>{initial}</Text>
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Ionicons name="camera" size={18} color={colors.background} />
          </View>
        </TouchableOpacity>
        <Text style={styles.changePhotoText}>Tap to change photo</Text>

        {/* Profile Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your name"
            placeholderTextColor={colors.textTertiary}
          />

          <Text style={styles.label}>Email</Text>
          <View style={styles.emailRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={email}
              onChangeText={setEmail}
              placeholder="Your email"
              placeholderTextColor={colors.textTertiary}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={isEmailUser}
            />
            {isEmailUser && email !== user?.email && (
              <TouchableOpacity style={styles.updateEmailButton} onPress={handleChangeEmail}>
                <Text style={styles.updateEmailText}>Update</Text>
              </TouchableOpacity>
            )}
          </View>
          {!isEmailUser && (
            <Text style={styles.hintText}>Email cannot be changed for social login accounts</Text>
          )}

          {/* Inline password for email change (cross-platform) */}
          {showEmailPasswordField && (
            <View>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                value={emailChangePassword}
                onChangeText={setEmailChangePassword}
                placeholder="Enter your password"
                placeholderTextColor={colors.textTertiary}
                secureTextEntry
              />
              <View style={styles.emailConfirmRow}>
                <TouchableOpacity
                  style={styles.emailConfirmCancel}
                  onPress={() => {
                    setShowEmailPasswordField(false);
                    setEmailChangePassword('');
                  }}
                >
                  <Text style={styles.emailConfirmCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.emailConfirmButton}
                  onPress={handleChangeEmail}
                  disabled={loading}
                >
                  <Text style={styles.emailConfirmButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={bio}
            onChangeText={setBio}
            placeholder="Tell us about yourself..."
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Change Password Section */}
        {isEmailUser && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => setShowPasswordSection(!showPasswordSection)}
            >
              <View style={styles.sectionHeaderLeft}>
                <Ionicons name="lock-closed" size={20} color={colors.primary} />
                <Text style={styles.sectionTitle}>Change Password</Text>
              </View>
              <Ionicons
                name={showPasswordSection ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {showPasswordSection && (
              <View>
                <Text style={styles.label}>Current Password</Text>
                <TextInput
                  style={styles.input}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Enter current password"
                  placeholderTextColor={colors.textTertiary}
                  secureTextEntry
                />

                <Text style={styles.label}>New Password</Text>
                <TextInput
                  style={styles.input}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Enter new password"
                  placeholderTextColor={colors.textTertiary}
                  secureTextEntry
                />

                <Text style={styles.label}>Confirm New Password</Text>
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm new password"
                  placeholderTextColor={colors.textTertiary}
                  secureTextEntry
                />

                <TouchableOpacity
                  style={styles.changePasswordButton}
                  onPress={handleChangePassword}
                  disabled={loading}
                >
                  <Text style={styles.changePasswordText}>Change Password</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Delete Account Section - shown for all users */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setShowDeleteSection(!showDeleteSection)}
          >
            <View style={styles.sectionHeaderLeft}>
              <Ionicons name="trash" size={20} color="#FF4444" />
              <Text style={[styles.sectionTitle, { color: '#FF4444' }]}>Delete Account</Text>
            </View>
            <Ionicons
              name={showDeleteSection ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {showDeleteSection && (
            <View>
              <Text style={styles.deleteWarning}>
                This will permanently delete your account and all associated data. This action cannot be undone.
              </Text>

              {isEmailUser && (
                <>
                  <Text style={styles.label}>Enter your password to confirm</Text>
                  <TextInput
                    style={styles.input}
                    value={deletePassword}
                    onChangeText={setDeletePassword}
                    placeholder="Your password"
                    placeholderTextColor={colors.textTertiary}
                    secureTextEntry
                  />
                </>
              )}

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDeleteAccount}
                disabled={loading}
              >
                <Ionicons name="trash" size={18} color="#FFFFFF" />
                <Text style={styles.deleteButtonText}>Delete My Account</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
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
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  saveButton: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  avatarContainer: {
    alignSelf: 'center',
    marginTop: spacing.lg,
    position: 'relative',
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.backgroundElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
  },
  avatarInitial: {
    fontSize: 44,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.background,
  },
  changePhotoText: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  section: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  bioInput: {
    minHeight: 80,
    paddingTop: spacing.md,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  updateEmailButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  updateEmailText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  hintText: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },
  emailConfirmRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  emailConfirmCancel: {
    flex: 1,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  emailConfirmCancelText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  emailConfirmButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
  },
  emailConfirmButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  changePasswordButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  changePasswordText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  deleteWarning: {
    fontSize: typography.sizes.sm,
    color: '#FF4444',
    marginTop: spacing.md,
    lineHeight: 20,
  },
  deleteButton: {
    backgroundColor: '#FF4444',
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  deleteButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
});
