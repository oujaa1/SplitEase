import React from 'react';
import { Text, View } from 'react-native';

// Red box used by every form to show what went wrong.
export default function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <View accessibilityRole="alert" className="mb-4 rounded-2xl bg-danger-soft p-3">
      <Text className="text-sm font-medium text-danger">⚠️ {message}</Text>
    </View>
  );
}
