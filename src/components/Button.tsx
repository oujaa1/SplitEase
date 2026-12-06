import React from 'react';
import { Pressable, Text } from 'react-native';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  disabled?: boolean;
  className?: string;
}

export default function Button({ title, onPress, variant = 'primary', disabled = false, className = '' }: Props) {
  const look = variant === 'primary' ? 'bg-primary' : 'border border-primary bg-card';
  const textLook = variant === 'primary' ? 'text-white' : 'text-primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-12 items-center justify-center rounded-2xl px-4 ${look} ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      <Text className={`text-base font-bold ${textLook}`}>{title}</Text>
    </Pressable>
  );
}
