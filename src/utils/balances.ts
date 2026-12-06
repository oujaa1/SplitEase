import { Debt, Expense, Group, Settlement } from '../types';

// Who owes whom inside ONE group. Balances are never stored:
// they are recalculated from expenses and settlements every time.
export function groupDebts(groupId: string, expenses: Expense[], settlements: Settlement[]): Debt[] {
  const owed = new Map<string, number>(); // key "from>to"

  const add = (from: string, to: string, amount: number) => {
    if (from === to) return;
    const key = `${from}>${to}`;
    owed.set(key, (owed.get(key) ?? 0) + amount);
  };

  expenses
    .filter((e) => e.groupId === groupId)
    .forEach((e) => e.shares.forEach((s) => add(s.userId, e.paidById, s.amountPiastres)));

  // A repayment reduces what "from" owes "to".
  settlements.filter((s) => s.groupId === groupId).forEach((s) => add(s.fromUserId, s.toUserId, -s.amountPiastres));

  // Net each pair of people into a single direction.
  const result: Debt[] = [];
  const seen = new Set<string>();
  owed.forEach((amount, key) => {
    if (seen.has(key)) return;
    const [a, b] = key.split('>');
    const reverseKey = `${b}>${a}`;
    seen.add(key);
    seen.add(reverseKey);
    const net = amount - (owed.get(reverseKey) ?? 0);
    if (net > 0) result.push({ from: a, to: b, amountPiastres: net });
    else if (net < 0) result.push({ from: b, to: a, amountPiastres: -net });
  });
  return result;
}

export interface PersonBalance {
  groupId: string;
  otherUserId: string;
  amountPiastres: number;
  direction: 'owesMe' | 'iOwe';
}

export function balancesForUser(
  groups: Group[],
  userId: string,
  expenses: Expense[],
  settlements: Settlement[]
): PersonBalance[] {
  const list: PersonBalance[] = [];
  groups.forEach((g) => {
    groupDebts(g.id, expenses, settlements).forEach((d) => {
      if (d.to === userId) {
        list.push({ groupId: g.id, otherUserId: d.from, amountPiastres: d.amountPiastres, direction: 'owesMe' });
      } else if (d.from === userId) {
        list.push({ groupId: g.id, otherUserId: d.to, amountPiastres: d.amountPiastres, direction: 'iOwe' });
      }
    });
  });
  return list;
}

export function sumBalances(list: PersonBalance[], direction: 'owesMe' | 'iOwe'): number {
  return list.filter((b) => b.direction === direction).reduce((sum, b) => sum + b.amountPiastres, 0);
}
