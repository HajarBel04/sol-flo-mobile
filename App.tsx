// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { ProgramProvider } from './src/contexts/ProgramContext';
import { ChallengeProvider } from './src/contexts/ChallengeContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProgramProvider>
          <ChallengeProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </ChallengeProvider>
        </ProgramProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}