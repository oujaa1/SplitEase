import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface Props {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function SectionHeader({ title, actionLabel, onAction }: Props) {
  return (
    <View className="mb-2 mt-4 flex-row items-center justify-between">
      <Text className="text-lg font-bold text-ink">{title}</Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} onPress={onAction} className="min-h-10 justify-center">
          <Text className="text-sm font-semibold text-primary">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
