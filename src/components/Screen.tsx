import React, { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import ErrorMessage from './ErrorMessage';
import { useApp } from '../context/AppContext';

export default function Screen({ children }: { children: ReactNode }) {
  const { saveError } = useApp();
  return (
    <View className="flex-1 bg-bg">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="p-4 pb-12">
        {/* Shown on every screen if the last change could not be saved */}
        <ErrorMessage message={saveError} />
        {children}
      </ScrollView>
    </View>
  );
}
