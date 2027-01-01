/**
 * Records checklist for a tenancy that began before RoostNI.
 * The 10-day target is RoostNI's own target, never a legal deadline.
 */
export const COMPLETION_TARGET_DAYS = 10;
export const REMINDER_DAYS = [3, 7, 10] as const;
const DAY_MS = 86_400_000;

export interface CompletenessInput {
  tenancy_start_date: string | null;
  monthly_rent: number | null;
  rent_frequency: string | null;
  deposit: number | null;
  deposit_received_at: string | null;
  deposit_scheme: string | null;
  deposit_protected_at: string | null;
  tenant_name: string | null;
  tenant_email: string | null;
  tenant_phone: string | null;
  tin_given_at: string | null;
  ni_landlord_reg_number: string | null;
}

export interface ChecklistItem {
  key: string;
  label: string;
  done: boolean;
}

const has = (v: unknown) => v !== null && v !== undefined && String(v).trim() !== "";

export function tenancyChecklist(r: CompletenessInput): ChecklistItem[] {
  const reg = (r.ni_landlord_reg_number ?? "").trim();
  return [
    { key: "start", label: "Tenancy start date", done: has(r.tenancy_start_date) },
    { key: "rent", label: "Rent amount", done: Number(r.monthly_rent ?? 0) > 0 },
    { key: "frequency", label: "Rent frequency", done: has(r.rent_frequency) },
    { key: "deposit", label: "Deposit amount", done: r.deposit !== null && r.deposit !== undefined },
    { key: "received", label: "Date deposit received", done: has(r.deposit_received_at) },
    { key: "scheme", label: "Deposit scheme", done: has(r.deposit_scheme) },
    { key: "protected", label: "Date deposit protected", done: has(r.deposit_protected_at) },
    { key: "tenant", label: "Tenant names", done: has(r.tenant_name) },
    { key: "contact", label: "Tenant contact details", done: has(r.tenant_email) || has(r.tenant_phone) },
    { key: "tin", label: "Date Tenancy Information Notice given", done: has(r.tin_given_at) },
    { key: "reg", label: "Landlord registration number", done: reg !== "" && reg.toLowerCase() !== "pending" },
  ];
}

/** Day number since the home was added (day 0 = the day it was added). */
export function daysSinceAdded(addedAt: string | Date, now: Date = new Date()): number {
  const start = new Date(addedAt);
  const a = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const b = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((b - a) / DAY_MS);
}

/** The calendar date of RoostNI's own completion target (not a legal deadline). */
export function completionTargetDate(addedAt: string | Date): string {
  const start = new Date(addedAt);
  const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()) + COMPLETION_TARGET_DAYS * DAY_MS);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Reminder on days 3, 7 and 10, then every 7 days after day 10, until complete. */
export function isReminderDay(day: number): boolean {
  if ((REMINDER_DAYS as readonly number[]).includes(day)) return true;
  return day > COMPLETION_TARGET_DAYS && (day - COMPLETION_TARGET_DAYS) % 7 === 0;
}

/** Card progress: returns null when the checklist is complete (card shows nothing). */
export function checklistProgress(r: CompletenessInput): { done: number; total: number } | null {
  const list = tenancyChecklist(r);
  const done = list.filter((i) => i.done).length;
  return done === list.length ? null : { done, total: list.length };
}

/* ------------------------------------------------------------------ */
/* Dated catch-up checklist for a tenancy that began before RoostNI     */
/* ------------------------------------------------------------------ */

export type CatchUpStatus = "recorded" | "missing";

export interface CatchUpItem {
  key: "tin" | "deposit" | "registration";
  title: string;
  status: CatchUpStatus;
  /** What is on record, with its date, or exactly what is missing. Never a countdown. */
  detail: string;
  guidance: string;
  /** Form field the "Record what you have" action opens. */
  field: string;
}

function day(v: string | null | undefined): string {
  if (!v) return "";
  const d = new Date(`${v.slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? v
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/**
 * RoostNI cannot know whether an older tenancy met a deadline at the time, so
 * these items only ever say "recorded" (with the landlord's own date) or
 * "record missing". No deadline is invented and nothing is called overdue.
 */
export function catchUpItems(r: CompletenessInput): CatchUpItem[] {
  const reg = (r.ni_landlord_reg_number ?? "").trim();
  const regSaved = reg !== "" && reg.toLowerCase() !== "pending";
  const noDeposit = r.deposit !== null && r.deposit !== undefined && Number(r.deposit) === 0;
  const depositMissing = [
    has(r.deposit_received_at) ? null : "date received",
    has(r.deposit_scheme) ? null : "scheme",
    has(r.deposit_protected_at) ? null : "date protected",
  ].filter((x): x is string => x !== null);

  return [
    {
      key: "tin",
      title: "Tenancy Information Notice",
      status: has(r.tin_given_at) ? "recorded" : "missing",
      detail: has(r.tin_given_at)
        ? `Given on ${day(r.tin_given_at)} (your record)`
        : "Record missing: no date saved",
      guidance:
        "A Tenancy Information Notice is given to the tenant free of charge within 28 days of the tenancy being granted. If you gave one, record the date. If you cannot find one, create one in the Documents tab, give it to your tenant and record the date you gave it. RoostNI does not judge whether an older tenancy met the rule at the time.",
      field: "tin_given_at",
    },
    {
      key: "deposit",
      title: "Deposit protection",
      status: noDeposit || depositMissing.length === 0 ? "recorded" : "missing",
      detail: noDeposit
        ? "No deposit taken (your record)"
        : depositMissing.length === 0
          ? `Received on ${day(r.deposit_received_at)}, protected on ${day(r.deposit_protected_at)} with ${r.deposit_scheme} (your record)`
          : `Record missing: ${depositMissing.join(", ")}${has(r.deposit_protected_at) ? `. Protected on ${day(r.deposit_protected_at)}` : ""}`,
      guidance:
        "A deposit is protected in an approved scheme, TDS Northern Ireland or MyDeposits Northern Ireland, within 28 days of receiving it, and the tenant is given written details within 35 days of receiving it. Record the dates from your scheme certificate. RoostNI does not start a countdown from dates that have already passed.",
      field: depositMissing[0] === "scheme" ? "deposit_scheme" : depositMissing[0] === "date protected" ? "deposit_protected_at" : "deposit_received_at",
    },
    {
      key: "registration",
      title: "Landlord registration",
      status: regSaved ? "recorded" : "missing",
      detail: regSaved ? `Number saved: ${reg}` : "Record missing: no registration number saved",
      guidance:
        "Private landlords in Northern Ireland register with the Landlord Registration Scheme. Add your registration number here when you have it. It is not needed to add a home.",
      field: "ni_landlord_reg_number",
    },
  ];
}
