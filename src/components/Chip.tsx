import React from 'react';
import { Pressable, Text } from 'react-native';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export default function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`mb-2 mr-2 min-h-10 justify-center rounded-full border px-4 ${
        selected ? 'border-primary bg-primary' : 'border-line bg-card'
      }`}
    >
      <Text className={`text-sm font-medium ${selected ? 'text-white' : 'text-ink'}`}>{label}</Text>
    </Pressable>
  );
}
