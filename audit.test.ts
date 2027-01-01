import { describe, expect, it } from "vitest";
import { datedResult, scoreAudit, unansweredQuestions, visibleQuestions } from "./src/lib/audit";

const base = {
  landlord_registration: "yes",
  tenancy_notice: "yes",
  deposit_scheme: "yes",
  rent_records: "yes",
  epc: "yes",
  alarms: "yes",
};
const today = new Date("2027-01-01T12:00:00Z");
const item = (start: string, answers: Record<string, string>, key: string) =>
  datedResult(start, answers, today).find((i) => i.key === key)?.text ?? "";

describe("compliance check questions", () => {
  it("asks about the EPC and gas safety separately", () => {
    const ids = visibleQuestions({ has_gas: "yes" }).map((q) => q.id);
    expect(ids).toContain("epc");
    expect(ids).toContain("gas_safety");
  });
  it("asks about gas safety only when the home has gas", () => {
    expect(visibleQuestions({ has_gas: "no" }).map((q) => q.id)).not.toContain("gas_safety");
    expect(visibleQuestions({}).map((q) => q.id)).not.toContain("gas_safety");
  });
  it("a home with no gas is complete without a gas answer and is not marked down for it", () => {
    const answers = { ...base, has_gas: "no" };
    expect(unansweredQuestions(answers)).toEqual([]);
    const r = scoreAudit(answers);
    expect(r.score).toBe(100);
    expect(r.areaScores.map((a) => a.area)).not.toContain("Gas safety");
  });
  it("a home with gas is not complete until the gas question is answered, and a missing check is a gap", () => {
    expect(unansweredQuestions({ ...base, has_gas: "yes" }).map((q) => q.id)).toEqual(["gas_safety"]);
    const r = scoreAudit({ ...base, has_gas: "yes", gas_safety: "no" });
    expect(r.gaps.map((g) => g.area)).toEqual(["Gas safety"]);
  });
  it("explains the Tenancy Information Notice before asking about it", () => {
    const q = visibleQuestions({}).find((x) => x.id === "tenancy_notice");
    expect(q?.intro).toContain("Tenancy Information Notice is a short written summary");
  });
});

describe("dated result", () => {
  it("is empty without a usable start date", () => {
    expect(datedResult("", base, today)).toEqual([]);
    expect(datedResult("2027-02-31", base, today)).toEqual([]);
  });
  it("Tenancy Information Notice: 28 days from the start date", () => {
    expect(item("2026-12-20", { ...base, tenancy_notice: "no" }, "tin")).toContain("due by 17 January 2027 (16 days left)");
    const past = item("2024-03-01", { ...base, tenancy_notice: "no" }, "tin");
    expect(past).toContain("due by 29 March 2024. That date has passed");
    expect(past.toLowerCase()).not.toContain("overdue");
  });
  it("deposit: protect within 28 days, written details within 35 days", () => {
    const t = item("2026-12-20", base, "deposit");
    expect(t).toContain("protect it by 17 January 2027 (28 days)");
    expect(t).toContain("by 24 January 2027 (35 days)");
    expect(datedResult("2026-12-20", { ...base, deposit_scheme: "na" }, today).map((i) => i.key)).not.toContain("deposit");
  });
  it("landlord notice: 4 weeks up to 12 months, 8 weeks up to 10 years, 12 weeks after", () => {
    expect(item("2026-06-01", base, "notice")).toContain("at least 4 weeks' written notice, and your tenant at least 4 weeks'");
    expect(item("2026-01-01", base, "notice")).toContain("at least 4 weeks'"); // exactly 12 months is not "more than"
    expect(item("2025-12-31", base, "notice")).toContain("at least 8 weeks' written notice, and your tenant at least 4 weeks'");
    expect(item("2016-12-31", base, "notice")).toContain("at least 12 weeks' written notice, and your tenant at least 12 weeks'");
  });
});
