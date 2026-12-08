import { validateExpenseForm } from '../src/utils/validation';

// Unit test 2: validating the Add / Edit Expense form (FR-03, FR-04)
// A correct form as a starting point; each test changes one field.
const validForm = {
  description: 'Pizza night',
  amountText: '300',
  date: '2026-10-15',
  participantIds: ['u1', 'u2'],
  splitMethod: 'equal' as const,
  customTexts: {},
};

describe('validateExpenseForm', () => {
  it('accepts a correct form and converts the amount to piastres', () => {
    const result = validateExpenseForm(validForm);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.amountPiastres).toBe(30000);
    }
  });

  it('rejects a negative or non-number amount', () => {
    expect(validateExpenseForm({ ...validForm, amountText: '-50' }).ok).toBe(false);
    expect(validateExpenseForm({ ...validForm, amountText: 'abc' }).ok).toBe(false);
  });

  it('rejects custom shares that do not add up to the total', () => {
    const result = validateExpenseForm({
      ...validForm,
      splitMethod: 'custom',
      customTexts: { u1: '100', u2: '100' }, // 200, but the expense is 300
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('add up to');
    }
  });

  it('rejects a date that does not exist', () => {
    expect(validateExpenseForm({ ...validForm, date: '2026-02-30' }).ok).toBe(false);
  });
});
