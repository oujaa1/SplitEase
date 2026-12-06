import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RootStackParamList, TabParamList } from './types';
import HomeScreen from '../screens/groups/HomeScreen';
import MyGroupsScreen from '../screens/groups/MyGroupsScreen';
import GroupDetailsScreen from '../screens/groups/GroupDetailsScreen';
import AddExpenseScreen from '../screens/expenses/AddExpenseScreen';
import ExpenseDetailsScreen from '../screens/expenses/ExpenseDetailsScreen';
import EditExpenseScreen from '../screens/expenses/EditExpenseScreen';
import MyBalancesScreen from '../screens/balances/MyBalancesScreen';
import SettleUpScreen from '../screens/balances/SettleUpScreen';
import AnalyticsScreen from '../screens/balances/AnalyticsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const icon = (symbol: string) => () => <Text style={{ fontSize: 18 }}>{symbol}</Text>;

const headerOptions = {
  headerStyle: { backgroundColor: '#F6F4FB' },
  headerShadowVisible: false,
  headerTintColor: '#1B1530',
  headerTitleStyle: { fontWeight: '800' as const },
};

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ ...headerOptions, tabBarActiveTintColor: '#6D3AEA' }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'SplitEase', tabBarLabel: 'Home', tabBarIcon: icon('🏠') }} />
      <Tab.Screen name="Groups" component={MyGroupsScreen} options={{ title: 'My Groups', tabBarIcon: icon('👥') }} />
      <Tab.Screen name="Balances" component={MyBalancesScreen} options={{ title: 'My Balances', tabBarIcon: icon('⚖️') }} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Spending Analytics', tabBarLabel: 'Analytics', tabBarIcon: icon('📊') }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ ...headerOptions, contentStyle: { backgroundColor: '#F6F4FB' } }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} options={{ title: 'Group Details' }} />
        <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add Expense' }} />
        <Stack.Screen name="ExpenseDetails" component={ExpenseDetailsScreen} options={{ title: 'Expense Details' }} />
        <Stack.Screen name="EditExpense" component={EditExpenseScreen} options={{ title: 'Edit Expense' }} />
        <Stack.Screen name="SettleUp" component={SettleUpScreen} options={{ title: 'Settle Up' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
