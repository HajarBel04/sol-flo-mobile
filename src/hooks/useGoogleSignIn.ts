// src/hooks/useGoogleSignIn.ts
import { useState, useEffect } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import { makeRedirectUri } from 'expo-auth-session';
import Constants from 'expo-constants';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CONFIG = {
  webClientId: '1031843889261-tv8h69t1rqap7phjma9dpl8gtdpik7o2.apps.googleusercontent.com',
  iosClientId: '1031843889261-1dohkdrdsg1ftqte2dcr6fmkkonpm17i.apps.googleusercontent.com',
  androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
};

export const useGoogleSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Use Expo auth proxy for Expo Go, native scheme for standalone builds
  const isExpoGo = Constants.appOwnership === 'expo';
  const redirectUri = isExpoGo
    ? 'https://auth.expo.io/@hajarbel/sol-flo-mobile'
    : makeRedirectUri({ scheme: 'solflo', path: 'auth' });

  console.log('Google redirect URI:', redirectUri);

  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: GOOGLE_CONFIG.iosClientId,
    androidClientId: GOOGLE_CONFIG.androidClientId,
    webClientId: GOOGLE_CONFIG.webClientId,
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      if (authentication?.idToken) {
        handleGoogleAuth(authentication.idToken);
      } else if (authentication?.accessToken) {
        handleGoogleAuthWithAccessToken(authentication.accessToken);
      }
    } else if (response?.type === 'error') {
      console.error('Google auth error:', response.error);
      setError(response.error?.message || 'Google sign-in failed');
    }
  }, [response]);

  const handleGoogleAuth = async (idToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, credential);
      console.log('Google Sign-In successful!');
    } catch (error: any) {
      console.error('Firebase auth error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuthWithAccessToken = async (accessToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const credential = GoogleAuthProvider.credential(null, accessToken);
      await signInWithCredential(auth, credential);
      console.log('Google Sign-In successful!');
    } catch (error: any) {
      console.error('Firebase auth error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    if (!request) {
      return { success: false, error: 'Google Sign-In is not ready. Please try again.' };
    }

    setLoading(true);
    setError(null);
    try {
      const result = await promptAsync();
      if (result.type === 'success') {
        return { success: true };
      } else if (result.type === 'cancel') {
        return { success: false, error: 'Sign-in cancelled' };
      } else {
        return { success: false, error: 'Google sign-in failed' };
      }
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return {
    signInWithGoogle,
    loading,
    error,
    isReady: !!request,
  };
};
