import './global.css';
import React from 'react';
import { Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import RootNavigator from './src/navigation/RootNavigator';
import LoadingState from './src/components/LoadingState';
import Button from './src/components/Button';

// Shows a loading screen while the saved file is read,
// and an error screen if the file could not be read.
function AppContent() {
  const { status, loadError, retryLoading, resetData } = useApp();

  if (status === 'loading') {
    return <LoadingState message="Loading your groups..." />;
  }

  if (status === 'error') {
    return (
      <View className="flex-1 justify-center bg-bg p-6">
        <Text className="mb-2 text-center text-4xl">😵</Text>
        <Text className="mb-2 text-center text-lg font-bold text-ink">Something went wrong</Text>
        <Text className="mb-6 text-center text-sm text-muted">{loadError}</Text>
        <Button title="Try again" onPress={retryLoading} />
        <Button className="mt-3" variant="outline" title="Start fresh with demo data" onPress={resetData} />
      </View>
    );
  }

  return <RootNavigator />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppContent />
        <StatusBar style="dark" />
      </AppProvider>
    </SafeAreaProvider>
  );
}
