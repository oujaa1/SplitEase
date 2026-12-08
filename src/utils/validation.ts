import { SplitMethod } from '../types';
import { formatEGP, parseEGP } from './money';

// Today's date as YYYY-MM-DD in the phone's own time zone.
export function todayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function isValidDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

interface ExpenseFormValues {
  description: string;
  amountText: string;
  date: string;
  participantIds: string[];
  splitMethod: SplitMethod;
  customTexts: Record<string, string>;
}

export type ExpenseFormResult =
  | { ok: false; error: string }
  | { ok: true; amountPiastres: number; customShares: Record<string, number> };

export function validateExpenseForm(values: ExpenseFormValues): ExpenseFormResult {
  if (!values.description.trim()) {
    return { ok: false, error: 'Add a short description, like "Pizza night".' };
  }
  if (values.description.trim().length > 60) {
    return { ok: false, error: 'Keep the description under 60 characters.' };
  }
  const amount = parseEGP(values.amountText);
  if (amount === null || amount <= 0) {
    return { ok: false, error: 'That amount does not look right. Use a positive number in EGP, like 250 or 99.50.' };
  }
  if (!isValidDate(values.date)) {
    return { ok: false, error: 'Use the date format YYYY-MM-DD, for example 2026-10-21.' };
  }
  // YYYY-MM-DD strings can be compared as text
  if (values.date > todayISO()) {
    return { ok: false, error: 'The date cannot be in the future.' };
  }
  if (values.participantIds.length === 0) {
    return { ok: false, error: 'Pick at least one person to split this with.' };
  }

  const customShares: Record<string, number> = {};
  if (values.splitMethod === 'custom') {
    let sum = 0;
    for (const id of values.participantIds) {
      const share = parseEGP(values.customTexts[id] ?? '');
      if (share === null) {
        return { ok: false, error: 'Fill in a share for everyone you picked (type 0 if someone pays nothing).' };
      }
      customShares[id] = share;
      sum += share;
    }
    if (sum !== amount) {
      return {
        ok: false,
        error: `The shares add up to ${formatEGP(sum)}, but the expense is ${formatEGP(amount)}. Adjust them so they match.`,
      };
    }
  }
  return { ok: true, amountPiastres: amount, customShares };
}

// ---- Groups ----

// Returns an error message, or '' when the values are fine.
export function validateGroupForm(name: string, memberNamesText: string): string {
  if (!name.trim()) {
    return 'Give your group a name first, like "Dahab Trip".';
  }
  if (name.trim().length > 40) {
    return 'Keep the group name under 40 characters.';
  }
  const names = memberNamesText.split(',').map((n) => n.trim()).filter((n) => n.length > 0);
  if (names.some((n) => n.length > 20)) {
    return 'Each member name should be under 20 characters. Separate names with commas.';
  }
  return '';
}

export function validateInviteCode(code: string): string {
  const cleaned = code.trim().toUpperCase();
  if (!cleaned) {
    return 'Enter an invitation code.';
  }
  if (!/^[A-Z0-9]{6}$/.test(cleaned)) {
    return 'Invitation codes are 6 letters or numbers, like SIWA26.';
  }
  return '';
}

// ---- Settle up ----

interface RepaymentValues {
  fromName: string;
  toName: string;
  fromId: string;
  toId: string;
  amountText: string;
  outstanding: number; // what "from" currently owes "to", in piastres
}

export type RepaymentResult = { ok: false; error: string } | { ok: true; amountPiastres: number };

export function validateRepayment(values: RepaymentValues): RepaymentResult {
  if (!values.toId) {
    return { ok: false, error: 'Pick who is getting paid back.' };
  }
  if (values.fromId === values.toId) {
    return { ok: false, error: 'The payer and the receiver need to be two different people.' };
  }
  const amount = parseEGP(values.amountText);
  if (amount === null || amount <= 0) {
    return { ok: false, error: 'That amount does not look right. Use a positive number in EGP, like 150 or 99.50.' };
  }
  if (values.outstanding === 0) {
    return { ok: false, error: `${values.fromName} does not owe ${values.toName} anything in this group, so there is nothing to repay.` };
  }
  if (amount > values.outstanding) {
    return { ok: false, error: `That is more than what is owed. The most you can repay is ${formatEGP(values.outstanding)}.` };
  }
  return { ok: true, amountPiastres: amount };
}

// ---- Place search ----

export function validatePlaceSearch(text: string): string {
  if (text.trim().length < 3) {
    return 'Type at least 3 letters of the place name, like "Zamalek".';
  }
  return '';
}
