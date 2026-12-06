import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

export default function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <ActivityIndicator size="large" color="#6D3AEA" />
      <Text className="mt-3 text-sm text-muted">{message}</Text>
    </View>
  );
}
