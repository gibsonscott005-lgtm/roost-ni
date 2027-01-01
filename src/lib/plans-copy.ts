// Single source of truth for RoostNI pricing/plan wording.
// Never hard-code price or plan copy in components — import from here.

export const APPROVED_LINE =
  "Every tool is included at every level. Pay by the number of homes you manage. No commission on rent. Never any fees for tenants.";

import { FOUNDING_LANDLORD_LIMIT, FOUNDING_PLAN, STANDARD_PLAN, formatGBP } from "./pricing";

export const BILLING_NOTE = "Billing is not switched on yet. Nothing is charged today.";
export const BILLING_NO_CARD = "Billing is not switched on yet. Nothing is charged and no card is taken.";

/** Founding offer wording. Figures come from pricing.ts so they can never drift. */
export const FOUNDING_LINES = {
  who: `The first ${FOUNDING_LANDLORD_LIMIT} landlords to add a home get a founding place. A home that already has a tenant and is never advertised counts.`,
  price: `${FOUNDING_PLAN.introMonths === 1 ? "One month" : `${FOUNDING_PLAN.introMonths} months`} free, then ${formatGBP(FOUNDING_PLAN.firstHomePence)} a month for your first home and ${formatGBP(FOUNDING_PLAN.extraHomePence)} for each extra home, never more than ${formatGBP(FOUNDING_PLAN.capPence)} a month. That price is locked for ${FOUNDING_PLAN.lockMonths} months.`,
  /** Shown while founding places are still available. No number of places left is shown. */
  open: "Founding places open",
  /** One-home framing first: most landlords here rent out a single home. */
  oneHome: `One home: ${FOUNDING_PLAN.introMonths === 1 ? "one month" : `${FOUNDING_PLAN.introMonths} months`} free, then ${formatGBP(FOUNDING_PLAN.firstHomePence)} a month. That price is locked for ${FOUNDING_PLAN.lockMonths} months.`,
  moreHomes: `More than one home: ${formatGBP(FOUNDING_PLAN.extraHomePence)} a month for each extra home, never more than ${formatGBP(FOUNDING_PLAN.capPence)} a month in total.`,
  freeMonth: "The free month does not run down while billing is off. It starts on the day billing starts.",
  held: "You have a founding place.",
  full: `All ${FOUNDING_LANDLORD_LIMIT} founding places are taken, so the standard price applies: ${formatGBP(STANDARD_PLAN.firstHomePence)} a month for your first home and ${formatGBP(STANDARD_PLAN.extraHomePence)} for each extra home, never more than ${formatGBP(STANDARD_PLAN.capPence)} a month.`,
} as const;

/** Standard price, one-home framing first. */
export const STANDARD_LINES = {
  oneHome: `One home: ${formatGBP(STANDARD_PLAN.firstHomePence)} a month.`,
  moreHomes: `More than one home: ${formatGBP(STANDARD_PLAN.extraHomePence)} a month for each extra home, never more than ${formatGBP(STANDARD_PLAN.capPence)} a month in total.`,
} as const;

export const STATUTORY_NOTE = "Statutory tools stay open to everyone.";

export const SHORT_LINES = {
  everyToolIncluded: "Every tool included",
  payByHomes: "Pay by the number of homes you manage",
  noCommission: "No commission on rent",
  noAgentCommissionHeadline: "No agency fees.",
  tenantsNeverPay: "Never any fees for tenants",
  billingOff: "Billing not switched on yet",
  noCommissionSentence: "No commission on rent, and never any fees for tenants.",
  ticker: "NO COMMISSION ON RENT   //   NEVER ANY FEES FOR TENANTS   //   BUILT FOR NORTHERN IRELAND LAW   //   ",
} as const;

export type PlanStatus = "live" | "not_billing" | "planned";
export interface Plan {
  id: string;
  name: string;
  status: PlanStatus;
  paidBy: "nobody" | "landlord" | "third-party";
}

/** Pricing figures live in pricing.ts; billing is not switched on for any plan. */
export const PLANS: readonly Plan[] = [
  { id: "standard", name: "Standard", status: "not_billing", paidBy: "landlord" },
  { id: "founding", name: "Founding landlord", status: "not_billing", paidBy: "landlord" },
];

export function planLabel(plan: Plan): string {
  return plan.status === "live" ? plan.name : `${plan.name} — billing not switched on yet`;
}

export const BANNED_PHRASES = [
  "100% free",
  "zero fees",
  "no fees",
  "no catch",
  "free during beta",
  "free during the open beta",
  "free forever",
  "core tools are free",
  "free to list",
] as const;

export function findBannedPhrases(text: string): string[] {
  const lower = text.toLowerCase();
  return BANNED_PHRASES.filter((p) => lower.includes(p));
}

export const FUNDING_PAGE_PATH = "/how-roostni-is-funded" as const;
