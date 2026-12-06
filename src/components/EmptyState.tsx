import React from 'react';
import { Text, View } from 'react-native';
import Button from './Button';

interface Props {
  title: string;
  message: string;
  emoji?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ title, message, emoji = '🫧', actionLabel, onAction }: Props) {
  return (
    <View className="items-center rounded-3xl border border-dashed border-line bg-card p-6">
      <Text className="mb-2 text-4xl">{emoji}</Text>
      <Text className="mb-1 text-base font-bold text-ink">{title}</Text>
      <Text className="mb-4 text-center text-sm text-muted">{message}</Text>
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}
