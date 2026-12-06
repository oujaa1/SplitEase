export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_EMOJI: Record<Category, string> = {
  Food: '🍕',
  Transport: '🚌',
  Housing: '🏠',
  Entertainment: '🎮',
  Other: '✨',
};
export type SplitMethod = 'equal' | 'custom';

export interface User {
  id: string;
  name: string;
}

export interface Group {
  id: string;
  name: string;
  inviteCode: string;
  memberIds: string[];
  createdAt: string; // YYYY-MM-DD
}

// One participant's share of an expense. Money is always integer piastres.
export interface Share {
  userId: string;
  amountPiastres: number;
}

// A place linked to an expense (found with Google Maps).
export interface PlaceInfo {
  address: string;
  latitude: number;
  longitude: number;
}

export interface Expense {
  id: string;
  groupId: string;
  description: string;
  amountPiastres: number;
  paidById: string;
  date: string; // YYYY-MM-DD
  category: Category;
  splitMethod: SplitMethod;
  shares: Share[];
  place?: PlaceInfo; // optional
  receiptUri?: string; // optional photo saved on the phone
}

export interface Settlement {
  id: string;
  groupId: string;
  fromUserId: string; // person paying back
  toUserId: string; // person receiving
  amountPiastres: number;
  date: string;
}

// "from" owes "to" this amount.
export interface Debt {
  from: string;
  to: string;
  amountPiastres: number;
}

// What the form hands to the shared state when saving an expense.
export interface ExpenseInput {
  groupId: string;
  description: string;
  amountPiastres: number;
  paidById: string;
  date: string;
  category: Category;
  splitMethod: SplitMethod;
  participantIds: string[];
  customShares: Record<string, number>;
  place?: PlaceInfo;
  receiptUri?: string;
}

// Everything we save to the data file on the phone.
export interface AppData {
  users: User[];
  groups: Group[];
  expenses: Expense[];
  settlements: Settlement[];
}
