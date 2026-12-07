/* ---------- Account fields ---------- */

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
export const MIN_PASSWORD = 8;

/* ---------- Cards ---------- */

export type Brand = 'Visa' | 'Mastercard' | 'Amex';

export const digits = (s: string) => s.replace(/\D/g, '');

export function cardBrand(num: string): Brand | null {
  const d = digits(num);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'Amex';
  return null;
}

/** Luhn checksum: catches typos in the card number. */
export function luhn(num: string) {
  const d = digits(num);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** "4242424242424242" → "4242 4242 4242 4242" (Amex: 4-6-5). */
export function formatCardNumber(raw: string) {
  const d = digits(raw);
  if (cardBrand(d) === 'Amex') {
    const v = d.slice(0, 15);
    return [v.slice(0, 4), v.slice(4, 10), v.slice(10)].filter(Boolean).join(' ');
  }
  return d.slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
}

export const cardLength = (brand: Brand | null) => (brand === 'Amex' ? 15 : 16);

/** "0828" → "08/28" */
export function formatExpiry(raw: string) {
  const d = digits(raw).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** True when MM/YY is a real month that hasn't ended yet. */
export function validExpiry(mmYY: string, now = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec(mmYY);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  // Valid through the last day of the expiry month.
  return new Date(year, month, 1) > now;
}
