import React from 'react';
import { Text, View } from 'react-native';
import Card from './Card';
import { useApp } from '../context/AppContext';
import { CATEGORY_EMOJI, Expense } from '../types';
import { formatEGP } from '../utils/money';

export default function ExpenseRow({ expense, onPress }: { expense: Expense; onPress: () => void }) {
  const { userName } = useApp();
  return (
    <Card onPress={onPress}>
      <View className="flex-row items-center">
        <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft">
          <Text className="text-xl">{CATEGORY_EMOJI[expense.category]}</Text>
        </View>
        <View className="mr-3 flex-1">
          <Text className="text-base font-bold text-ink">{expense.description}</Text>
          <Text className="mt-1 text-xs text-muted">
            {userName(expense.paidById)} paid · {expense.date}
          </Text>
        </View>
        <Text className="text-base font-extrabold text-ink">{formatEGP(expense.amountPiastres)}</Text>
      </View>
    </Card>
  );
}
