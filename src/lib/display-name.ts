/** Returns a usable name, or null when it is blank, only spaces, or the text "undefined"/"null". */
export function cleanName(v: string | null | undefined): string | null {
  const s = (v ?? "").trim();
  if (!s || /^(undefined|null)$/i.test(s)) return null;
  return s;
}

export function firstName(v: string | null | undefined): string | null {
  return cleanName(v)?.split(/\s+/)[0] ?? null;
}

/** Email greeting: "Hi Jane" or "Hi there". */
export function greeting(v: string | null | undefined): string {
  const f = firstName(v);
  return f ? `Hi ${f}` : "Hi there";
}

const FIRST_VISIT_MS = 24 * 60 * 60 * 1000;

/** "Welcome" during an account's first day, "Welcome back" after. Never "Welcome back" on a first visit. */
export function welcomeWord(accountCreatedAt: string | null | undefined, now: Date = new Date()): "Welcome" | "Welcome back" {
  if (!accountCreatedAt) return "Welcome";
  const created = new Date(accountCreatedAt).getTime();
  if (Number.isNaN(created)) return "Welcome";
  return now.getTime() - created < FIRST_VISIT_MS ? "Welcome" : "Welcome back";
}
