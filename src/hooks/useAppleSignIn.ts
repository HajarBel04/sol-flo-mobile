// src/hooks/useAppleSignIn.ts
import { useState } from 'react';
import * as AppleAuthentication from 'expo-apple-authentication';
import { OAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';

export const useAppleSignIn = () => {
  const [loading, setLoading] = useState(false);

  const signInWithApple = async () => {
    if (Platform.OS !== 'ios') {
      return {
        success: false,
        error: 'Apple Sign-In is only available on iOS devices',
      };
    }

    setLoading(true);
    try {
      // Generate a nonce for security
      const rawNonce = Math.random().toString(36).substring(2, 10) +
        Math.random().toString(36).substring(2, 10);
      const hashedNonce = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        rawNonce
      );

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });

      const { identityToken, fullName } = credential;

      if (!identityToken) {
        throw new Error('No identity token returned');
      }

      // Create OAuth credential for Firebase with the raw nonce
      const provider = new OAuthProvider('apple.com');
      const firebaseCredential = provider.credential({
        idToken: identityToken,
        rawNonce: rawNonce,
      });

      // Sign in to Firebase
      const userCredential = await signInWithCredential(auth, firebaseCredential);

      // If this is a new user and we have their name, update their profile
      if (fullName && fullName.givenName) {
        const { updateProfile } = await import('firebase/auth');
        const displayName = `${fullName.givenName} ${fullName.familyName || ''}`.trim();
        await updateProfile(userCredential.user, { displayName });
      }

      console.log('Apple Sign-In successful!');
      return { success: true };
    } catch (error: any) {
      if (error.code === 'ERR_REQUEST_CANCELED') {
        return { success: false, error: 'Sign-in cancelled' };
      }

      console.error('Apple sign-in error:', error.code, error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const isAppleAuthAvailable = async () => {
    return await AppleAuthentication.isAvailableAsync();
  };

  return {
    signInWithApple,
    isAppleAuthAvailable,
    loading,
  };
};