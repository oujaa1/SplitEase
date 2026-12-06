import { Share } from '../types';

// 12345 piastres -> "EGP 123.45"
export function formatEGP(piastres: number): string {
  const sign = piastres < 0 ? '-' : '';
  const abs = Math.abs(piastres);
  const whole = Math.floor(abs / 100);
  const cents = abs % 100;
  const wholeText = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}EGP ${wholeText}.${cents.toString().padStart(2, '0')}`;
}

// "123.45" -> 12345. Returns null when the text is not a valid amount.
export function parseEGP(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole, cents = ''] = trimmed.split('.');
  return parseInt(whole, 10) * 100 + parseInt(cents.padEnd(2, '0'), 10);
}

// 12345 -> "123.45" (used to fill text inputs)
export function piastresToText(piastres: number): string {
  return (piastres / 100).toFixed(2);
}

// Splits a total equally. Leftover piastres go one-by-one to the first people,
// so the shares always add up exactly to the total.
export function splitEqually(totalPiastres: number, userIds: string[]): Share[] {
  if (userIds.length === 0) return [];
  const base = Math.floor(totalPiastres / userIds.length);
  const remainder = totalPiastres - base * userIds.length;
  return userIds.map((userId, index) => ({
    userId,
    amountPiastres: base + (index < remainder ? 1 : 0),
  }));
}
