// src/config/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAnNqAzjkO1E-i6_lTwInpRRIdIy_fJEdY",
  authDomain: "sol-flo.firebaseapp.com",
  projectId: "sol-flo",
  storageBucket: "sol-flo.firebasestorage.app",
  messagingSenderId: "1031843889261",
  appId: "1:1031843889261:web:909879f29bdffe71ed3f64",
  measurementId: "G-1C836QGF66"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

export default app;