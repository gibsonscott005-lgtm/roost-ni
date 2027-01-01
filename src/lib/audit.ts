// NI Landlord Compliance & Tenancy Readiness Audit.
// Pure data + scoring. No advice, no verdicts about people — this scores the
// landlord's own paperwork and habits, and names gaps in plain language.
// Legal wording follows the approved legal_facts rows; no penalty amounts.

export type AuditArea =
  | "Registration"
  | "Tenancy Information Notice"
  | "Deposit"
  | "Rent receipts"
  | "Energy certificate"
  | "Alarms"
  | "Gas safety";

export interface AuditOption {
  /** Stable value stored with the submission. */
  value: string;
  label: string;
  /** 0 = gap, 1 = partial, 2 = in place. */
  points: 0 | 1 | 2;
}

export type AuditAnswers = Record<string, string>;

export interface AuditQuestion {
  id: string;
  area: AuditArea;
  /** Plain-English explanation shown before the question is asked. */
  intro?: string;
  question: string;
  help?: string;
  options: AuditOption[];
  /** Shown in the results list when the answer scores below 2. */
  gap: string;
  /** Where in RoostNI this gap is handled. */
  fix: string;
  /** A routing question: decides which questions follow, never scored. */
  unscored?: boolean;
  /** Asked only when this returns true. */
  showIf?: (answers: AuditAnswers) => boolean;
}

const YES_PARTLY_NO = (yes: string, partly: string, no: string): AuditOption[] => [
  { value: "yes", label: yes, points: 2 },
  { value: "partly", label: partly, points: 1 },
  { value: "no", label: no, points: 0 },
];

export const AUDIT_QUESTIONS: AuditQuestion[] = [
  {
    id: "landlord_registration",
    area: "Registration",
    question: "Are you registered with the NI Landlord Registration Scheme?",
    help: "Private landlords in Northern Ireland must register with the Landlord Registration Scheme.",
    options: YES_PARTLY_NO("Yes — registered and current", "Not sure / may have lapsed", "No"),
    gap: "Landlord registration isn't confirmed as current.",
    fix: "RoostNI keeps your registration number with each home and reminds you while it is missing.",
  },
  {
    id: "tenancy_notice",
    area: "Tenancy Information Notice",
    intro:
      "A Tenancy Information Notice is a short written summary of the tenancy that the landlord gives the tenant, free of charge. It sets out the rent, the deposit, how long the tenancy runs, who does which repairs and how to contact the landlord. It is a separate document from the tenancy agreement.",
    question: "Has your tenant been given a Tenancy Information Notice?",
    help: "It is due within 28 days of the tenancy starting.",
    options: YES_PARTLY_NO("Yes — and I kept a copy", "Not sure", "No"),
    gap: "No Tenancy Information Notice on file.",
    fix: "RoostNI creates the notice from the tenancy details and keeps a dated copy for both sides.",
  },
  {
    id: "deposit_scheme",
    area: "Deposit",
    question: "Was the deposit protected with TDS Northern Ireland or MyDeposits Northern Ireland within 28 days of you receiving it?",
    help: "The tenant must also be given the scheme's written details within 35 days of you receiving the deposit.",
    options: [
      { value: "yes", label: "Yes — protected, and the tenant was told", points: 2 },
      { value: "na", label: "No deposit was taken", points: 2 },
      { value: "partly", label: "Not sure about the dates", points: 1 },
      { value: "no", label: "No", points: 0 },
    ],
    gap: "Deposit protection within 28 days can't be evidenced.",
    fix: "RoostNI records the scheme, the reference and your dates, and stores the certificate.",
  },
  {
    id: "rent_records",
    area: "Rent receipts",
    question: "Do you give written receipts or keep a record of every rent payment?",
    help: "A written receipt is required for rent paid in cash.",
    options: YES_PARTLY_NO("Yes — every payment recorded", "Bank statements only", "No"),
    gap: "No itemised rent record or receipts you could hand over.",
    fix: "RoostNI keeps a rent record and issues receipts, including the receipt the law requires for cash.",
  },
  {
    id: "epc",
    area: "Energy certificate",
    question: "Does the home have a valid Energy Performance Certificate (EPC)?",
    help: "An EPC is valid for 10 years.",
    options: YES_PARTLY_NO("Yes — in date", "Not sure", "No"),
    gap: "A valid Energy Performance Certificate isn't confirmed.",
    fix: "RoostNI stores the certificate with its expiry date and reminds you before it runs out.",
  },
  {
    id: "alarms",
    area: "Alarms",
    question: "Are smoke, heat and carbon monoxide alarms fitted and working?",
    options: YES_PARTLY_NO("Yes — fitted and working", "Some of them / not sure", "No"),
    gap: "Smoke, heat and carbon monoxide alarms aren't confirmed as fitted and working.",
    fix: "RoostNI keeps an alarm record for the home alongside your other certificates.",
  },
  {
    id: "has_gas",
    area: "Gas safety",
    unscored: true,
    question: "Does the home have gas?",
    help: "Mains gas or LPG, for heating, hot water or cooking. If there is no gas, the gas safety question is skipped.",
    options: [
      { value: "yes", label: "Yes", points: 2 },
      { value: "no", label: "No gas in the home", points: 2 },
      { value: "unsure", label: "Not sure", points: 2 },
    ],
    gap: "",
    fix: "",
  },
  {
    id: "gas_safety",
    area: "Gas safety",
    showIf: (a) => a["has_gas"] === "yes" || a["has_gas"] === "unsure",
    question: "Have the gas appliances and flues been safety-checked in the last 12 months?",
    help: "Every gas appliance and flue the landlord provides must be checked once a year by a Gas Safe registered engineer.",
    options: YES_PARTLY_NO("Yes — and I have the record", "Not sure", "No"),
    gap: "No gas safety check in the last 12 months can be evidenced.",
    fix: "RoostNI stores each gas safety record and starts reminding you 60 days before it runs out.",
  },
];

export const AUDIT_AREAS: AuditArea[] = [
  "Registration",
  "Tenancy Information Notice",
  "Deposit",
  "Rent receipts",
  "Energy certificate",
  "Alarms",
  "Gas safety",
];

/** Questions that apply to these answers (gas safety only when the home has, or may have, gas). */
export function visibleQuestions(answers: AuditAnswers): AuditQuestion[] {
  return AUDIT_QUESTIONS.filter((q) => !q.showIf || q.showIf(answers));
}

/** Questions still to answer before a result can be shown. */
export function unansweredQuestions(answers: AuditAnswers): AuditQuestion[] {
  return visibleQuestions(answers).filter((q) => !answers[q.id]);
}

export interface AuditResult {
  score: number;
  band: "Well organised" | "Mostly there" | "Some gaps" | "Significant gaps";
  bandNote: string;
  gaps: { area: AuditArea; gap: string; fix: string }[];
  strengths: string[];
  areaScores: { area: AuditArea; score: number }[];
}

function pointsFor(q: AuditQuestion, answers: AuditAnswers): number | null {
  const value = answers[q.id];
  if (!value) return null;
  return q.options.find((o) => o.value === value)?.points ?? null;
}

export function scoreAudit(answers: AuditAnswers): AuditResult {
  let earned = 0;
  let possible = 0;
  const gaps: AuditResult["gaps"] = [];
  const strengths: string[] = [];
  const areaTotals = new Map<AuditArea, { earned: number; possible: number }>();

  for (const q of visibleQuestions(answers)) {
    if (q.unscored) continue;
    const pts = pointsFor(q, answers);
    if (pts === null) continue;
    earned += pts;
    possible += 2;
    const bucket = areaTotals.get(q.area) ?? { earned: 0, possible: 0 };
    bucket.earned += pts;
    bucket.possible += 2;
    areaTotals.set(q.area, bucket);
    if (pts < 2) gaps.push({ area: q.area, gap: q.gap, fix: q.fix });
    else strengths.push(q.area);
  }

  const score = possible === 0 ? 0 : Math.round((earned / possible) * 100);

  const band: AuditResult["band"] =
    score >= 85
      ? "Well organised"
      : score >= 65
        ? "Mostly there"
        : score >= 40
          ? "Some gaps"
          : "Significant gaps";

  const bandNote =
    band === "Well organised"
      ? "Your paperwork is in good order. The remaining items below are about being able to prove it quickly."
      : band === "Mostly there"
        ? "The core is in place. A handful of documents and dates would be hard to produce at short notice."
        : band === "Some gaps"
          ? "Several things a tenant, a deposit scheme or the Landlord Registration Scheme could ask for aren't currently evidenced."
          : "A number of the documents and records an NI tenancy relies on aren't in place yet. Worth working through one at a time.";

  // Areas that were not asked (gas safety in a home with no gas) are left out, never shown as 0%.
  const areaScores = AUDIT_AREAS.flatMap((area) => {
    const bucket = areaTotals.get(area);
    return bucket && bucket.possible > 0
      ? [{ area, score: Math.round((bucket.earned / bucket.possible) * 100) }]
      : [];
  });

  return { score, band, bandNote, gaps, strengths: [...new Set(strengths)], areaScores };
}

/* ------------------------------------------------------------------ */
/* Dated result from an optional, approximate tenancy start date        */
/* ------------------------------------------------------------------ */

export interface DatedItem {
  key: "tin" | "deposit" | "notice";
  title: string;
  text: string;
}

const DAY_MS = 86_400_000;

function utcDay(iso: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso ?? "").trim());
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCMonth() === Number(m[2]) - 1 ? d : null;
}

const plusDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY_MS);

function plusMonths(d: Date, n: number): Date {
  const out = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, d.getUTCDate()));
  // 31 Jan + 1 month overflows into March: pull back to the last day of the intended month.
  if (out.getUTCDate() !== d.getUTCDate()) out.setUTCDate(0);
  return out;
}

export const formatAuditDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function wholeMonths(from: Date, to: Date): number {
  let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
  if (to.getUTCDate() < from.getUTCDate()) months -= 1;
  return Math.max(0, months);
}

function lengthWords(months: number): string {
  if (months < 1) return "less than a month";
  const y = Math.floor(months / 12);
  const m = months % 12;
  const yp = y ? `${y} ${y === 1 ? "year" : "years"}` : "";
  const mp = m ? `${m} ${m === 1 ? "month" : "months"}` : "";
  return [yp, mp].filter(Boolean).join(" and ");
}

const daysWord = (n: number) => (n === 0 ? "today" : n === 1 ? "1 day left" : `${n} days left`);

/** True when the start date is a real date that is not absurdly far away. */
export function validTenancyStart(iso: string | null | undefined, today: Date = new Date()): boolean {
  const d = utcDay(iso);
  if (!d) return false;
  return d.getUTCFullYear() >= 1950 && d.getTime() <= today.getTime() + 366 * DAY_MS;
}

/**
 * Dates worked out from the start date the landlord gave (which may be rough).
 * A date that has passed is only ever described as passed: nothing is called
 * overdue, because RoostNI cannot know what was done at the time.
 * Notice periods are the ones in force now (4 / 8 / 12 weeks for a landlord).
 */
export function datedResult(startIso: string | null | undefined, answers: AuditAnswers, today: Date = new Date()): DatedItem[] {
  if (!validTenancyStart(startIso, today)) return [];
  const start = utcDay(startIso)!;
  const now = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const startText = formatAuditDate(start);
  const left = (d: Date) => Math.round((d.getTime() - now.getTime()) / DAY_MS);
  const items: DatedItem[] = [];

  const tinDue = plusDays(start, 28);
  const tinLeft = left(tinDue);
  items.push({
    key: "tin",
    title: "Tenancy Information Notice",
    text:
      answers["tenancy_notice"] === "yes"
        ? `Counting 28 days from ${startText}, the notice was due by ${formatAuditDate(tinDue)}. You told us it was given: keep your dated copy.`
        : tinLeft >= 0
          ? `Counting 28 days from ${startText}, the notice is due by ${formatAuditDate(tinDue)} (${daysWord(tinLeft)}).`
          : `Counting 28 days from ${startText}, the notice was due by ${formatAuditDate(tinDue)}. That date has passed. If you cannot find a copy, give your tenant one now and keep a dated copy.`,
  });

  if (answers["deposit_scheme"] !== "na") {
    const protectBy = plusDays(start, 28);
    const infoBy = plusDays(start, 35);
    const tail =
      left(infoBy) < 0
        ? " Both dates have passed, so check your scheme certificate for the dates that were met."
        : left(protectBy) < 0
          ? ` The first date has passed; the second is ${daysWord(left(infoBy))}.`
          : ` The first is ${daysWord(left(protectBy))}.`;
    items.push({
      key: "deposit",
      title: "Deposit protection",
      text: `These dates count from the day you received the deposit. If that was ${startText}: protect it by ${formatAuditDate(protectBy)} (28 days) and give your tenant the scheme's written details by ${formatAuditDate(infoBy)} (35 days).${tail}`,
    });
  }

  if (start.getTime() > now.getTime()) {
    items.push({
      key: "notice",
      title: "Notice to quit",
      text: "The tenancy has not started yet. While it has lasted 12 months or less, a landlord must give at least 4 weeks' written notice to quit, and a tenant at least 4 weeks'.",
    });
  } else {
    const months = wholeMonths(start, now);
    // "More than" is judged to the day: a tenancy is over 12 months the day after its first anniversary.
    const overYear = now.getTime() > plusMonths(start, 12).getTime();
    const overTen = now.getTime() > plusMonths(start, 120).getTime();
    const landlordWeeks = overTen ? 12 : overYear ? 8 : 4;
    const tenantWeeks = overTen ? 12 : 4;
    const next =
      landlordWeeks === 4
        ? ` Your minimum becomes 8 weeks once the tenancy has lasted more than 12 months, after ${formatAuditDate(plusMonths(start, 12))}.`
        : landlordWeeks === 8
          ? ` Your minimum becomes 12 weeks once the tenancy has lasted more than 10 years, after ${formatAuditDate(plusMonths(start, 120))}.`
          : "";
    items.push({
      key: "notice",
      title: "Notice to quit",
      text: `Your tenancy has run for about ${lengthWords(months)}. If notice to quit were given today, you would have to give at least ${landlordWeeks} weeks' written notice, and your tenant at least ${tenantWeeks} weeks'.${next}`,
    });
  }

  return items;
}

export const PROPERTY_COUNT_OPTIONS = ["1", "2–3", "4–9", "10 or more"];
