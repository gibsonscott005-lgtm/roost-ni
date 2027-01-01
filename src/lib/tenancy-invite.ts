/** Tenant invite rules. Pure and Worker-safe so they can be unit-tested. */
export const INVITE_DAYS = 14;

export interface InviteRow {
  email: string;
  expires_at: string;
  used_at: string | null;
  revoked_at: string | null;
}
export interface InviteShare {
  tenant_id: string | null;
  lease_kind: string | null;
  tenancy_status: string | null;
}

export type InviteRefusal = "not_found" | "used" | "revoked" | "expired" | "wrong_email" | "already_attached" | "not_existing";

export function normaliseEmail(v: string | null | undefined): string {
  return (v ?? "").trim().toLowerCase();
}

export function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 200;
}

export function inviteExpiry(now: Date = new Date()): Date {
  return new Date(now.getTime() + INVITE_DAYS * 86_400_000);
}

export function checkInvite(
  invite: InviteRow | null,
  share: InviteShare | null,
  userEmail: string | null | undefined,
  userId: string,
  now: Date = new Date(),
): InviteRefusal | null {
  if (!invite || !share) return "not_found";
  if (invite.used_at) return "used";
  if (invite.revoked_at) return "revoked";
  if (new Date(invite.expires_at).getTime() <= now.getTime()) return "expired";
  if (normaliseEmail(invite.email) !== normaliseEmail(userEmail)) return "wrong_email";
  if (share.lease_kind !== "existing_agreement" || share.tenancy_status === "completed") return "not_existing";
  if (share.tenant_id && share.tenant_id !== userId) return "already_attached";
  return null;
}

/** A tenancy has one tenant; a few different addresses are allowed for typos, no more. */
export const MAX_INVITE_ADDRESSES = 3;

export type RecipientRefusal = "no_record_email" | "own_email" | "too_many_addresses";

/**
 * Who an invite goes to. The recipient is never taken from the request: it is
 * the tenant email saved on the tenancy record, so every invite matches the
 * record the landlord keeps, and a tenancy cannot be used to email a list.
 */
export function inviteRecipient(
  recordEmail: string | null | undefined,
  landlordEmail: string | null | undefined,
  previousEmails: readonly string[],
): { email: string } | { refusal: RecipientRefusal } {
  const email = normaliseEmail(recordEmail);
  if (!isValidEmail(email)) return { refusal: "no_record_email" };
  if (email === normaliseEmail(landlordEmail)) return { refusal: "own_email" };
  const seen = new Set(previousEmails.map(normaliseEmail));
  if (!seen.has(email) && seen.size >= MAX_INVITE_ADDRESSES) return { refusal: "too_many_addresses" };
  return { email };
}

export const RECIPIENT_REFUSAL_MESSAGE: Record<RecipientRefusal, string> = {
  no_record_email: "Save your tenant's email address on the tenancy record first.",
  own_email: "That is your own email address. Enter your tenant's address.",
  too_many_addresses:
    "This tenancy has already been invited at three different addresses. Contact us and we'll help you link your tenant.",
};

/** Landlord-entered text shown in the invite email: no links, no line breaks, capped length. */
export function inviteText(v: string | null | undefined, max: number): string | undefined {
  const s = (v ?? "")
    .replace(/(https?:\/\/|www\.)\S+/gi, "")
    .replace(/\b\S+\.(com|net|org|co|uk|io|info|biz|ru|cn|xyz|top|link|app|dev)\b\S*/gi, "")
    .replace(/[\r\n\t<>]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
  return s || undefined;
}

export const REFUSAL_MESSAGE: Record<InviteRefusal, string> = {
  not_found: "This invite link isn't valid. Ask your landlord to send a new one.",
  used: "This invite has already been used. Ask your landlord to send a new one if you need it.",
  revoked: "Your landlord has cancelled this invite. Ask them to send a new one.",
  expired: "This invite has expired. Ask your landlord to send a new one.",
  wrong_email: "This invite was sent to a different email address. Sign in with the email the invite was sent to.",
  already_attached: "Another account is already linked to this tenancy. Ask your landlord for help.",
  not_existing: "This tenancy can no longer be joined. Ask your landlord for help.",
};

export async function hashToken(token: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function newToken(): string {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
