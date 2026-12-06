import { Category, Expense, Group, Settlement, User } from '../types';
import { splitEqually } from '../utils/money';

export const CURRENT_USER_ID = 'u1';

export const initialUsers: User[] = [
  { id: 'u1', name: 'Youssef' },
  { id: 'u2', name: 'Mariam' },
  { id: 'u3', name: 'Ahmed' },
  { id: 'u4', name: 'Salma' },
  { id: 'u5', name: 'Karim' },
  { id: 'u6', name: 'Nour' },
];

export const initialGroups: Group[] = [
  { id: 'g1', name: 'Dorm Flat 12', inviteCode: 'FLAT12', memberIds: ['u1', 'u2', 'u3'], createdAt: '2026-09-01' },
  { id: 'g2', name: 'Alexandria Trip', inviteCode: 'ALEX26', memberIds: ['u1', 'u2', 'u4', 'u5'], createdAt: '2026-09-15' },
  { id: 'g3', name: 'CS Study Group', inviteCode: 'STUDY1', memberIds: ['u1', 'u3', 'u5'], createdAt: '2026-10-01' },
  // Youssef is NOT a member of this one: use code SIWA26 to test "Join group".
  { id: 'g4', name: 'Siwa Weekend', inviteCode: 'SIWA26', memberIds: ['u4', 'u5', 'u6'], createdAt: '2026-10-05' },
];

function equalExpense(
  id: string,
  groupId: string,
  description: string,
  amountPiastres: number,
  paidById: string,
  date: string,
  category: Category,
  participantIds: string[]
): Expense {
  return {
    id,
    groupId,
    description,
    amountPiastres,
    paidById,
    date,
    category,
    splitMethod: 'equal',
    shares: splitEqually(amountPiastres, participantIds),
  };
}

export const initialExpenses: Expense[] = [
  equalExpense('e1', 'g1', 'Monthly groceries', 125000, 'u1', '2026-10-02', 'Food', ['u1', 'u2', 'u3']),
  equalExpense('e2', 'g1', 'Electricity bill', 90000, 'u2', '2026-10-05', 'Housing', ['u1', 'u2', 'u3']),
  equalExpense('e3', 'g1', 'Internet subscription', 45000, 'u3', '2026-10-08', 'Housing', ['u1', 'u2', 'u3']),
  equalExpense('e4', 'g2', 'Hotel in Alexandria', 480000, 'u2', '2026-09-20', 'Housing', ['u1', 'u2', 'u4', 'u5']),
  equalExpense('e5', 'g2', 'Seafood dinner', 210000, 'u1', '2026-09-21', 'Food', ['u1', 'u2', 'u4', 'u5']),
  equalExpense('e6', 'g2', 'Microbus tickets', 36000, 'u4', '2026-09-20', 'Transport', ['u1', 'u2', 'u4', 'u5']),
  {
    id: 'e7',
    groupId: 'g3',
    description: 'Printing project report',
    amountPiastres: 15000,
    paidById: 'u3',
    date: '2026-10-12',
    category: 'Other',
    splitMethod: 'custom',
    shares: [
      { userId: 'u1', amountPiastres: 6000 },
      { userId: 'u3', amountPiastres: 5000 },
      { userId: 'u5', amountPiastres: 4000 },
    ],
  },
  equalExpense('e8', 'g3', 'Pizza night', 32000, 'u1', '2026-10-15', 'Food', ['u1', 'u3', 'u5']),
];

export const initialSettlements: Settlement[] = [
  { id: 's1', groupId: 'g1', fromUserId: 'u3', toUserId: 'u1', amountPiastres: 20000, date: '2026-10-10' },
];
