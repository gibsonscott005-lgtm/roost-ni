import { sendWelcomeEmail } from "@/lib/welcome-email.functions";

const doneKey = (userId: string) => `roostni_welcome_done_${userId}`;
const inFlight = new Map<string, Promise<void>>();

/**
 * Asks the server to send the welcome email if this account has not had one.
 * Safe to call on every signed-in page: one request at a time per account, and
 * none at all once the server says there is nothing left to do. Never rejects.
 */
export function ensureWelcomeEmail(userId: string): Promise<void> {
  try {
    if (window.localStorage.getItem(doneKey(userId))) return Promise.resolve();
  } catch {
    /* storage blocked: fall through and ask the server */
  }
  const running = inFlight.get(userId);
  if (running) return running;
  const call = sendWelcomeEmail()
    .then((r) => {
      if (r.done) {
        try {
          window.localStorage.setItem(doneKey(userId), "1");
        } catch {
          /* ignore */
        }
      }
    })
    .catch(() => {})
    .finally(() => inFlight.delete(userId));
  inFlight.set(userId, call);
  return call;
}

/** Waits for the welcome email call, but never holds sign-in up for longer than `ms`. */
export function ensureWelcomeEmailWithin(userId: string, ms = 4000): Promise<void> {
  return Promise.race([ensureWelcomeEmail(userId), new Promise<void>((r) => setTimeout(r, ms))]);
}
