import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type TabParamList = {
  Home: undefined;
  Groups: { mode?: 'create' | 'join' } | undefined;
  Balances: undefined;
  Analytics: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  GroupDetails: { groupId: string };
  AddExpense: { groupId: string };
  ExpenseDetails: { expenseId: string };
  EditExpense: { expenseId: string };
  SettleUp: { groupId?: string; fromUserId?: string; toUserId?: string } | undefined;
};

export type Nav = NativeStackNavigationProp<RootStackParamList>;
