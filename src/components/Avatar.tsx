import React from 'react';
import { Text, View } from 'react-native';

const COLORS = ['#FFE0B2', '#C7F9CC', '#BDE0FE', '#FFC8DD', '#E4D4FF', '#FEF3A3'];

// A round badge with the person's first letter. Same name = same color.
export default function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return (
    <View
      accessibilityLabel={name}
      className="items-center justify-center"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: COLORS[sum % COLORS.length] }}
    >
      <Text className="font-bold text-ink" style={{ fontSize: size * 0.42 }}>
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}
