// src/screens/auth/SignInScreen.tsx
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';
import { ActivityIndicator, Alert } from 'react-native';
import { useGoogleSignIn } from '../../hooks/useGoogleSignIn';
import { useAppleSignIn } from '../../hooks/useAppleSignIn';
import { useFacebookSignIn } from '../../hooks/useFacebookSignIn';


const { width, height } = Dimensions.get('window');

export const SignInScreen = () => {
  const navigation = useNavigation();
  const videoRef = useRef<Video>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signIn } = useAuth();
  const { signInWithGoogle, loading: googleLoading } = useGoogleSignIn();
  const { signInWithApple, loading: appleLoading } = useAppleSignIn();
  const { signInWithFacebook, loading: facebookLoading } = useFacebookSignIn();
  const [loading, setLoading] = useState(false);
  

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Please enter email and password');
      return;
    }
    setLoading(true);
      try {
        await signIn(email, password);
        // Navigation happens automatically via RootNavigator
      } catch (error: any) {
        console.error('Sign in error:', error);
        Alert.alert('Error', error.message || 'Failed to sign in');
      } finally {
        setLoading(false);
        }
      };

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    
    if (!result.success) {
      Alert.alert('Error', result.error || 'Google sign-in failed');
    }
    // If successful, navigation happens automatically via RootNavigator
  };


  const handleAppleSignIn = async () => {
    const result = await signInWithApple();
    
    if (!result.success) {
      Alert.alert('Error', result.error || 'Apple sign-in failed');
    }
    // If successful, navigation happens automatically via RootNavigator
  };

  const handleFacebookSignIn = async () => {
    const result = await signInWithFacebook();

    if (!result.success) {
      Alert.alert('Error', result.error || 'Facebook sign-in failed');
    }
    // If successful, navigation happens automatically via RootNavigator
  };

  return (
    <View style={styles.container}>
      {/* Background Video */}
      <Video
        ref={videoRef}
        source={require('../../assets/videos/signin.mp4')}
        style={styles.backgroundVideo}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        isMuted
        onError={(error) => {
          console.error('Video error:', error);
        }}
      />

      {/* Dark Gradient Overlay */}
      <LinearGradient
        colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.95)']}
        locations={[0, 0.3, 0.7]}
        style={styles.overlay}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {/* Back Button - only show if there's a screen to go back to */}
          {navigation.canGoBack() && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
          )}

          {/* Content */}
          <View style={styles.content}>
            {/* Title */}
            <Text style={styles.title}>Sign In</Text>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="rgba(255,255,255,0.5)"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="rgba(255,255,255,0.5)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={() => navigation.navigate('ForgotPassword' as never)}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <TouchableOpacity
              style={styles.signInButton}
              onPress={handleSignIn}
              activeOpacity={0.8}
              disabled={loading}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signInButtonGradient}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={colors.background} />
                ) : ( 
                <Text style={styles.signInButtonText}>Sign In</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Social Login Icons */}
            <View style={styles.socialIcons}>
              {/* Google */}
              <TouchableOpacity
                style={styles.socialIcon}
                onPress={handleGoogleSignIn}
                activeOpacity={0.8}
                disabled={loading || googleLoading}
              >
                {googleLoading ? (    
                  <ActivityIndicator size="small" color={colors.textPrimary} />
                ) : (
                  <AntDesign name="google" size={24} color={colors.textPrimary} />
                  )}  
              </TouchableOpacity>
                

              {/* Apple */}
              <TouchableOpacity
                style={styles.socialIcon}
                onPress={handleAppleSignIn}
                activeOpacity={0.8}
                disabled={loading || appleLoading}
              >
                {appleLoading ? (    
                  <ActivityIndicator size="small" color={colors.textPrimary} />
                ) : (
                <AntDesign name="apple" size={24} color={colors.textPrimary} />
                )}
              </TouchableOpacity>

              {/* Facebook */}
              <TouchableOpacity
                style={styles.socialIcon}
                onPress={handleFacebookSignIn}
                activeOpacity={0.8}
                disabled={loading || facebookLoading}
              >
                {facebookLoading ? (
                  <ActivityIndicator size="small" color={colors.textPrimary} />
                ) : (
                  <FontAwesome5 name="facebook" size={24} color={colors.textPrimary} />
                )}
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View style={styles.signUpContainer}>
              <Text style={styles.signUpText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('SignUp' as never)}>
                <Text style={styles.signUpLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundVideo: {
    position: 'absolute',
    width: width,
    height: height,
    top: 0,
    left: 0,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  backButtonText: {
    fontSize: 24,
    color: colors.textPrimary,
    fontWeight: typography.weights.bold,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: Platform.OS === 'ios' ? 120 : 100,
  },
  title: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  input: {
    backgroundColor: 'rgba(30, 30, 30, 0.9)',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md + 2,
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: spacing.xl,
  },
  forgotPasswordText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  signInButton: {
    marginBottom: spacing.xl,
    borderRadius: 12,
    overflow: 'hidden',
  },
  signInButtonGradient: {
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
  },
  signInButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  socialIcons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  socialIcon: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(30, 30, 30, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.lg,
  },
  signUpText: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
  },
  signUpLink: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
});