import React, { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

interface Props {
  children: ReactNode;
  onPress?: () => void;
  className?: string;
}

export default function Card({ children, onPress, className = '' }: Props) {
  const style = `mb-3 rounded-3xl border border-line bg-card p-4 ${className}`;
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} className={style}>
        {children}
      </Pressable>
    );
  }
  return <View className={style}>{children}</View>;
}
