import { groupDebts } from '../src/utils/balances';
import { Expense, Settlement } from '../src/types';

// Unit test 3: calculating who owes whom (FR-05, FR-06)
// Ali pays EGP 300 for dinner, split equally between Ali, Mona and Omar.
const dinner: Expense = {
  id: 'e1',
  groupId: 'g1',
  description: 'Dinner',
  amountPiastres: 30000,
  paidById: 'ali',
  date: '2026-10-01',
  category: 'Food',
  splitMethod: 'equal',
  shares: [
    { userId: 'ali', amountPiastres: 10000 },
    { userId: 'mona', amountPiastres: 10000 },
    { userId: 'omar', amountPiastres: 10000 },
  ],
};

describe('groupDebts', () => {
  it('makes everyone who did not pay owe the payer their share', () => {
    const debts = groupDebts('g1', [dinner], []);

    expect(debts).toHaveLength(2);
    expect(debts).toContainEqual({ from: 'mona', to: 'ali', amountPiastres: 10000 });
    expect(debts).toContainEqual({ from: 'omar', to: 'ali', amountPiastres: 10000 });
  });

  it('reduces the debt after a partial repayment and removes it after a full one', () => {
    const repayments: Settlement[] = [
      { id: 's1', groupId: 'g1', fromUserId: 'mona', toUserId: 'ali', amountPiastres: 4000, date: '2026-10-02' },
      { id: 's2', groupId: 'g1', fromUserId: 'omar', toUserId: 'ali', amountPiastres: 10000, date: '2026-10-02' },
    ];
    const debts = groupDebts('g1', [dinner], repayments);

    expect(debts).toEqual([{ from: 'mona', to: 'ali', amountPiastres: 6000 }]);
  });

  it('cancels out two people who owe each other', () => {
    // Later Mona pays EGP 60 for coffee for herself and Ali (Ali owes her 30).
    const coffee: Expense = {
      ...dinner,
      id: 'e2',
      description: 'Coffee',
      amountPiastres: 6000,
      paidById: 'mona',
      shares: [
        { userId: 'ali', amountPiastres: 3000 },
        { userId: 'mona', amountPiastres: 3000 },
      ],
    };
    const debts = groupDebts('g1', [dinner, coffee], []);

    // Mona owed Ali 100, Ali owes Mona 30, so only 70 is left.
    expect(debts).toContainEqual({ from: 'mona', to: 'ali', amountPiastres: 7000 });
  });
});
