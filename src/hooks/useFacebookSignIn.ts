// src/hooks/useFacebookSignIn.ts
import { useState, useEffect } from 'react';
import * as Facebook from 'expo-auth-session/providers/facebook';
import * as WebBrowser from 'expo-web-browser';
import { FacebookAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import { makeRedirectUri } from 'expo-auth-session';
import Constants from 'expo-constants';

WebBrowser.maybeCompleteAuthSession();

const FACEBOOK_APP_ID = '932344365880377';

export const useFacebookSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isExpoGo = Constants.appOwnership === 'expo';
  const redirectUri = isExpoGo
    ? 'https://auth.expo.io/@hajarbel/sol-flo-mobile'
    : makeRedirectUri({ scheme: 'solflo', path: 'auth' });

  console.log('Facebook redirect URI:', redirectUri);

  const [request, response, promptAsync] = Facebook.useAuthRequest({
    clientId: FACEBOOK_APP_ID,
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      if (authentication?.accessToken) {
        handleFacebookAuth(authentication.accessToken);
      }
    } else if (response?.type === 'error') {
      console.error('Facebook auth error:', response.error);
      setError(response.error?.message || 'Facebook sign-in failed');
    }
  }, [response]);

  const handleFacebookAuth = async (accessToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const credential = FacebookAuthProvider.credential(accessToken);
      await signInWithCredential(auth, credential);
      console.log('Facebook Sign-In successful!');
    } catch (error: any) {
      console.error('Firebase auth error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const signInWithFacebook = async () => {
    if (!request) {
      return { success: false, error: 'Facebook Sign-In is not ready. Please try again.' };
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
        return { success: false, error: 'Facebook sign-in failed' };
      }
    } catch (error: any) {
      console.error('Facebook sign-in error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return {
    signInWithFacebook,
    loading,
    error,
    isReady: !!request,
  };
};