import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import {
  CURRENT_USER_ID,
  initialExpenses,
  initialGroups,
  initialSettlements,
  initialUsers,
} from '../data/sampleData';
import { loadData, saveData } from '../services/fileStorage';
import { deleteReceipt } from '../services/receipts';
import { Expense, ExpenseInput, Group, Settlement, Share, User } from '../types';
import { splitEqually } from '../utils/money';
import { todayISO } from '../utils/validation';

// All data is kept in this context and saved to a JSON file on the phone
// (see services/fileStorage.ts) every time something changes.

interface NewSettlement {
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amountPiastres: number;
}

type LoadStatus = 'loading' | 'ready' | 'error';

interface AppContextValue {
  status: LoadStatus;
  loadError: string;
  saveError: string;
  retryLoading: () => void;
  resetData: () => void;
  currentUserId: string;
  users: User[];
  groups: Group[];
  myGroups: Group[];
  expenses: Expense[];
  settlements: Settlement[];
  userName: (id: string) => string;
  createGroup: (name: string, memberNames: string[]) => Group;
  joinGroup: (code: string) => { ok: boolean; message: string };
  addExpense: (input: ExpenseInput) => Expense;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  addSettlement: (input: NewSettlement) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

// Time + random number, so new ids never clash with ids saved before.
const newId = (prefix: string) => `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;

function makeInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function buildShares(input: ExpenseInput): Share[] {
  if (input.splitMethod === 'equal') {
    return splitEqually(input.amountPiastres, input.participantIds);
  }
  return input.participantIds.map((userId) => ({
    userId,
    amountPiastres: input.customShares[userId] ?? 0,
  }));
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [groups, setGroups] = useState<Group[]>(initialGroups);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [settlements, setSettlements] = useState<Settlement[]>(initialSettlements);

  const [status, setStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  // 1) When the app opens, read the saved file.
  useEffect(() => {
    loadSavedData();
  }, []);

  async function loadSavedData() {
    setStatus('loading');
    try {
      const saved = await loadData();
      if (saved) {
        setUsers(saved.users);
        setGroups(saved.groups);
        setExpenses(saved.expenses);
        setSettlements(saved.settlements);
      }
      // If nothing was saved yet, we keep the sample data.
      setStatus('ready');
    } catch (error) {
      console.warn('Loading failed', error);
      setLoadError('We could not read your saved data. You can try again or start fresh with the demo data.');
      setStatus('error');
    }
  }

  // 2) Whenever the data changes, save it to the file again.
  useEffect(() => {
    if (status !== 'ready') return; // do not overwrite the file before it was read
    saveData({ users, groups, expenses, settlements })
      .then(() => setSaveError(''))
      .catch((error) => {
        console.warn('Saving failed', error);
        setSaveError('Your last change could not be saved on the phone. It will be lost if you close the app.');
      });
  }, [status, users, groups, expenses, settlements]);

  // Puts the demo data back (also used when the saved file is damaged).
  const resetData = () => {
    expenses.forEach((e) => {
      if (e.receiptUri) deleteReceipt(e.receiptUri);
    });
    setUsers(initialUsers);
    setGroups(initialGroups);
    setExpenses(initialExpenses);
    setSettlements(initialSettlements);
    setLoadError('');
    setStatus('ready');
  };

  const currentUserId = CURRENT_USER_ID;
  const myGroups = groups.filter((g) => g.memberIds.includes(currentUserId));

  const userName = (id: string) => users.find((u) => u.id === id)?.name ?? 'Unknown';

  const createGroup = (name: string, memberNames: string[]): Group => {
    const newUsers: User[] = [];
    memberNames.forEach((raw) => {
      const memberName = raw.trim();
      if (memberName && !newUsers.some((u) => u.name.toLowerCase() === memberName.toLowerCase())) {
        newUsers.push({ id: newId('u'), name: memberName });
      }
    });
    const group: Group = {
      id: newId('g'),
      name: name.trim(),
      inviteCode: makeInviteCode(),
      memberIds: [currentUserId, ...newUsers.map((u) => u.id)],
      createdAt: todayISO(),
    };
    setUsers([...users, ...newUsers]);
    setGroups([...groups, group]);
    return group;
  };

  const joinGroup = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Enter an invitation code.' };
    const group = groups.find((g) => g.inviteCode === normalized);
    if (!group) return { ok: false, message: 'No group matches that code. Double-check it and try again.' };
    if (group.memberIds.includes(currentUserId)) {
      return { ok: false, message: `You are already in ${group.name} 😄` };
    }
    setGroups(groups.map((g) => (g.id === group.id ? { ...g, memberIds: [...g.memberIds, currentUserId] } : g)));
    return { ok: true, message: `You're in! Welcome to ${group.name} 🎉` };
  };

  const addExpense = (input: ExpenseInput): Expense => {
    const expense: Expense = {
      id: newId('e'),
      groupId: input.groupId,
      description: input.description,
      amountPiastres: input.amountPiastres,
      paidById: input.paidById,
      date: input.date,
      category: input.category,
      splitMethod: input.splitMethod,
      shares: buildShares(input),
      place: input.place,
      receiptUri: input.receiptUri,
    };
    setExpenses([expense, ...expenses]);
    return expense;
  };

  const updateExpense = (id: string, input: ExpenseInput) => {
    // If the receipt photo was removed or replaced, delete the old file.
    const old = expenses.find((e) => e.id === id);
    if (old?.receiptUri && old.receiptUri !== input.receiptUri) {
      deleteReceipt(old.receiptUri);
    }
    setExpenses(
      expenses.map((e) =>
        e.id === id
          ? {
              ...e,
              description: input.description,
              amountPiastres: input.amountPiastres,
              paidById: input.paidById,
              date: input.date,
              category: input.category,
              splitMethod: input.splitMethod,
              shares: buildShares(input),
              place: input.place,
              receiptUri: input.receiptUri,
            }
          : e
      )
    );
  };

  const deleteExpense = (id: string) => {
    const expense = expenses.find((e) => e.id === id);
    if (expense?.receiptUri) {
      deleteReceipt(expense.receiptUri);
    }
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  const addSettlement = (input: NewSettlement) => {
    setSettlements([...settlements, { id: newId('s'), date: todayISO(), ...input }]);
  };

  const value: AppContextValue = {
    status,
    loadError,
    saveError,
    retryLoading: loadSavedData,
    resetData,
    currentUserId,
    users,
    groups,
    myGroups,
    expenses,
    settlements,
    userName,
    createGroup,
    joinGroup,
    addExpense,
    updateExpense,
    deleteExpense,
    addSettlement,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
