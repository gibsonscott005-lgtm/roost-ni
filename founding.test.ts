import { describe, expect, it } from "vitest";
import { foundingOrder, foundingState } from "./src/lib/founding";
import { buildRentSchedule, arrearsSummary } from "./src/lib/rent-schedule";
import { catchUpItems } from "./src/lib/tenancy-completeness";
import { passwordProblem } from "./src/lib/password-rules";
import { welcomeWord } from "./src/lib/display-name";
import { FOUNDING_LINES, BILLING_NO_CARD, findBannedPhrases } from "./src/lib/plans-copy";

const home = (landlord_id: string, created_at: string, address: string | null = "1 Main St") => ({ landlord_id, address, created_at });

describe("founding places", () => {
  it("go to the first 20 landlords to add a home, in the order they added it", () => {
    const rows = Array.from({ length: 21 }, (_, i) => home(`l${i}`, `2026-11-${String(i + 1).padStart(2, "0")}T00:00:00Z`));
    const order = foundingOrder(rows);
    expect(foundingState(order, "l0")).toBe("founding");
    expect(foundingState(order, "l19")).toBe("founding");
    expect(foundingState(order, "l20")).toBe("full");
    expect(foundingState(order, "newcomer")).toBe("full");
  });
  it("a landlord with no home yet is offered a place while places remain", () => {
    expect(foundingState(foundingOrder([home("a", "2026-11-01T00:00:00Z")]), "b")).toBe("available");
  });
  it("uses a landlord's earliest home and ignores rows with no address", () => {
    const order = foundingOrder([home("a", "2026-12-01T00:00:00Z"), home("b", "2026-11-15T00:00:00Z"), home("a", "2026-11-01T00:00:00Z"), home("c", "2026-10-01T00:00:00Z", "  ")]);
    expect(order).toEqual(["a", "b"]);
  });
  it("wording: tenanted unadvertised homes count, lock is 24 months, free month waits for billing", () => {
    expect(FOUNDING_LINES.who).toContain("first 20 landlords to add a home");
    expect(FOUNDING_LINES.who).toContain("already has a tenant and is never advertised counts");
    expect(FOUNDING_LINES.price).toContain("£5 a month for your first home and £3 for each extra home, never more than £49");
    expect(FOUNDING_LINES.price).toContain("locked for 24 months");
    expect(FOUNDING_LINES.freeMonth).toContain("starts on the day billing starts");
    expect(FOUNDING_LINES.full).toContain("£7 a month for your first home and £4 for each extra home, never more than £59");
    expect(BILLING_NO_CARD).toBe("Billing is not switched on yet. Nothing is charged and no card is taken.");
    expect(findBannedPhrases(Object.values(FOUNDING_LINES).join(" ") + BILLING_NO_CARD)).toEqual([]);
  });
});

describe("rent schedule for a tenancy that began before RoostNI", () => {
  const now = new Date("2027-01-15T12:00:00");
  it("months before the home was added are not recorded, never overdue", () => {
    const s = buildRentSchedule({ startDate: "2026-06-01", monthlyRent: 700, receipts: [], recordsFrom: "2026-12-20T10:00:00Z", now });
    expect(s.filter((m) => m.state === "unrecorded").map((m) => m.dueDate)).toEqual(["2026-06-01", "2026-07-01", "2026-08-01", "2026-09-01", "2026-10-01", "2026-11-01", "2026-12-01"]);
    expect(s.find((m) => m.dueDate === "2026-12-01")?.state).toBe("unrecorded");
    expect(arrearsSummary(s.filter((m) => m.dueDate < "2026-12-20")).monthsBehind).toBe(0);
    expect(s.find((m) => m.dueDate === "2027-01-01")?.state).toBe("overdue");
  });
  it("runs from the tenancy start to a year ahead, however old the tenancy", () => {
    const s = buildRentSchedule({ startDate: "2022-03-01", monthlyRent: 700, receipts: [], recordsFrom: "2026-12-20", now });
    expect(s[0]?.dueDate).toBe("2022-03-01");
    expect(s.some((m) => m.dueDate === "2027-12-01")).toBe(true);
  });
  it("a logged payment for an earlier month still shows as paid", () => {
    const s = buildRentSchedule({ startDate: "2026-06-01", monthlyRent: 700, recordsFrom: "2026-12-20", now, receipts: [{ id: "r", kind: "rent", amount: 700, method: "cash", statutory_cash: true, issued_at: "2026-06-01", period_label: "Jun 2026" }] });
    expect(s[0]?.state).toBe("paid");
  });
  it("a tenancy made on RoostNI is unchanged: past unpaid months are overdue", () => {
    const s = buildRentSchedule({ startDate: "2026-10-01", monthlyRent: 700, receipts: [], now });
    expect(s).toHaveLength(12);
    expect(s[0]?.state).toBe("overdue");
  });
});

describe("dated catch-up checklist", () => {
  const empty = { tenancy_start_date: null, monthly_rent: 700, rent_frequency: null, deposit: 700, deposit_received_at: null, deposit_scheme: null, deposit_protected_at: null, tenant_name: "A", tenant_email: null, tenant_phone: null, tin_given_at: null, ni_landlord_reg_number: "Pending" };
  it("says record missing, never overdue, when nothing is recorded", () => {
    const items = catchUpItems(empty);
    expect(items.map((i) => i.status)).toEqual(["missing", "missing", "missing"]);
    for (const i of items) {
      expect(i.detail.startsWith("Record missing")).toBe(true);
      expect(`${i.detail} ${i.guidance}`.toLowerCase()).not.toMatch(/overdue|days left|deadline passed/);
    }
    expect(items[1]?.detail).toBe("Record missing: date received, scheme, date protected");
  });
  it("shows the landlord's own dates once recorded", () => {
    const items = catchUpItems({ ...empty, tin_given_at: "2024-03-12", deposit_received_at: "2024-03-01", deposit_scheme: "TDS Northern Ireland", deposit_protected_at: "2024-03-10", ni_landlord_reg_number: "LR123" });
    expect(items[0]?.detail).toBe("Given on 12 March 2024 (your record)");
    expect(items[1]?.detail).toBe("Received on 1 March 2024, protected on 10 March 2024 with TDS Northern Ireland (your record)");
    expect(items[2]?.detail).toBe("Number saved: LR123");
    expect(items.every((i) => i.status === "recorded")).toBe(true);
  });
  it("expands TIN in full and names only the two NI deposit schemes", () => {
    const [tin, deposit] = catchUpItems(empty);
    expect(tin?.title).toBe("Tenancy Information Notice");
    expect(deposit?.guidance).toContain("TDS Northern Ireland or MyDeposits Northern Ireland");
  });
});

describe("sign-up rules", () => {
  it("password needs 8 characters, a letter and a number", () => {
    expect(passwordProblem("abc123")).toContain("at least 8 characters");
    expect(passwordProblem("abcdefgh")).toContain("one number");
    expect(passwordProblem("12345678")).toContain("one letter");
    expect(passwordProblem("roost2027")).toBeNull();
  });
  it("a first visit never says Welcome back", () => {
    const now = new Date("2027-01-01T12:00:00Z");
    expect(welcomeWord("2027-01-01T11:00:00Z", now)).toBe("Welcome");
    expect(welcomeWord("2026-11-01T11:00:00Z", now)).toBe("Welcome back");
    expect(welcomeWord(null, now)).toBe("Welcome");
  });
});
