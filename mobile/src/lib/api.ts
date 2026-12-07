/**
 * Stand-in for the Muno backend. Every function here has the shape the real API
 * call will have (async, throws ApiError with a user-facing message), so swapping
 * in fetch() calls later doesn't touch the screens.
 *
 * Test behaviour:
 *  - Any well-formed email + 8-character password signs in.
 *  - A card ending 0002 is declined (same as Stripe's test card 4000 0000 0000 0002).
 */

export class ApiError extends Error {}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const token = () => `dev_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

export type Session = { token: string; email: string; name?: string };

export async function signIn(email: string, _password: string): Promise<Session> {
  await wait(700);
  return { token: token(), email: email.trim().toLowerCase() };
}

export async function signUp(name: string, email: string, _password: string): Promise<Session> {
  await wait(900);
  return { token: token(), email: email.trim().toLowerCase(), name: name.trim() };
}

export async function requestPasswordReset(_email: string): Promise<void> {
  await wait(800);
}

export async function sendTicket(_ticketId: string, toEmail: string, qty: number): Promise<void> {
  await wait(1000);
  if (qty < 1) throw new ApiError('Pick at least one ticket.');
  if (!toEmail.includes('@')) throw new ApiError('That email doesn’t look right.');
}

export async function changePassword(current: string, _next: string): Promise<void> {
  await wait(800);
  // Stand-in rule so the error path can be tried: "wrongpass" is treated as incorrect.
  if (current === 'wrongpass') throw new ApiError('Your current password is incorrect.');
}

export async function deleteAccount(): Promise<void> {
  await wait(1000);
}

export async function charge(card: { last4: string }, amount: number): Promise<{ orderId: string }> {
  await wait(1400);
  if (card.last4 === '0002') throw new ApiError('Your card was declined. Try another card.');
  if (amount <= 0) throw new ApiError('Nothing to pay for.');
  return { orderId: `MU-${String(Math.floor(50000 + Math.random() * 49999))}` };
}

/**
 * Support chat. Stand-in: answers a few common questions from the help content and
 * hands anything else to the team by email. Swap for your support provider's SDK.
 */
export async function sendSupportMessage(text: string, accountEmail: string): Promise<string> {
  await wait(1200);
  const t = text.toLowerCase();
  if (/mu-\d+/.test(t)) return `Thanks. I’ve passed that order to the Muno team and they’ll reply to ${accountEmail} by email.`;
  if (/refund|money back|cancel/.test(t))
    return 'Refunds follow the organiser’s policy on the event page. If an event is cancelled, you’re refunded automatically within 5–7 days. For a specific order, send its number (it starts with MU-) and I’ll pass it to the team.';
  if (/transfer|send.*(ticket|friend)|give/.test(t))
    return 'Open My tickets, tap the event, then Transfer. Enter your friend’s email and how many to send. Their QR code works as soon as they claim it.';
  if (/qr|scan|gate|entry|get in|door/.test(t))
    return 'Your QR pass is in My tickets. Tap the event and show the code at the gate. Doors open 30 minutes before the start time.';
  if (/password|log ?in|sign ?in|account|email/.test(t))
    return 'You can change your password in Settings → Change password. If you can’t sign in, use “Forgot password” on the sign-in screen.';
  if (/point|tier|gold|platinum|reward/.test(t))
    return 'You earn 1 point per dollar and 25 for rating an event you went to. Profile → Membership shows your tier and what’s next.';
  return `Thanks. I’ve passed this to the Muno team and they’ll reply to ${accountEmail} by email.`;
}

/** Asks the server to prepare a copy of the account's data and email a download link. */
export async function requestDataExport(_email: string): Promise<void> {
  await wait(1000);
}
