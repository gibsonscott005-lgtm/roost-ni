import { describe, expect, test } from "bun:test";
import {
  CERTIFICATE_KINDS,
  CERTIFICATE_LABELS,
  currentCertificateIds,
  currentCertificates,
  shouldWarnForCertificate,
  type CertificateRecord,
} from "./src/lib/certificates";

function cert(overrides: Partial<CertificateRecord> = {}): CertificateRecord {
  return {
    id: "a",
    property_id: "property-1",
    kind: "Gas Safety",
    expires_on: null,
    created_at: "2027-01-01T00:00:00Z",
    appliance_label: null,
    ...overrides,
  };
}

describe("current certificate records", () => {
  test("only the latest expiry is current, with newest added winning a tie", () => {
    const old = cert({ id: "old", expires_on: "2027-01-01", created_at: "2026-01-01T00:00:00Z" });
    const current = cert({ id: "current", expires_on: "2028-01-01", created_at: "2026-06-01T00:00:00Z" });
    const sameDateOlder = cert({ id: "same-old", expires_on: "2028-01-01", created_at: "2026-05-01T00:00:00Z" });
    expect(currentCertificates([old, sameDateOlder, current]).map((c) => c.id)).toEqual(["current"]);
  });

  test("an undated renewal never hides a dated expiry", () => {
    const dated = cert({ id: "dated", expires_on: "2027-01-01", created_at: "2026-01-01T00:00:00Z" });
    const undated = cert({ id: "undated", expires_on: null, created_at: "2027-01-02T00:00:00Z" });
    expect(currentCertificates([dated, undated]).map((c) => c.id)).toEqual(["dated"]);
  });

  test("the newest undated record is current when no dated record exists", () => {
    const older = cert({ id: "older", created_at: "2026-01-01T00:00:00Z" });
    const newer = cert({ id: "newer", created_at: "2027-01-01T00:00:00Z" });
    expect(currentCertificates([older, newer]).map((c) => c.id)).toEqual(["newer"]);
  });

  test("Other records never supersede one another", () => {
    const first = cert({ id: "oil", kind: "Other", expires_on: "2027-01-01" });
    const second = cert({ id: "boiler", kind: "Other", expires_on: "2028-01-01" });
    expect(currentCertificateIds([first, second])).toEqual(new Set(["oil", "boiler"]));
  });

  test("gas appliances have independent current records and ignore spacing and capitals", () => {
    const boilerOld = cert({ id: "boiler-old", appliance_label: "Boiler", expires_on: "2027-01-01" });
    const boilerNew = cert({ id: "boiler-new", appliance_label: " boiler ", expires_on: "2028-01-01", created_at: "2027-01-02T00:00:00Z" });
    const fire = cert({ id: "fire", appliance_label: "Living room fire", expires_on: "2027-06-01" });
    expect(currentCertificateIds([boilerOld, boilerNew, fire])).toEqual(new Set(["boiler-new", "fire"]));
  });
});

describe("certificate reminder rules", () => {
  test("every stored kind has a reminder label", () => {
    for (const { key } of CERTIFICATE_KINDS) {
      expect(CERTIFICATE_LABELS[key]).toBeTruthy();
    }
  });

  test("gas starts at 60 days while other kinds start at 30", () => {
    expect(shouldWarnForCertificate("Gas Safety", 60)).toBe(true);
    expect(shouldWarnForCertificate("Gas Safety", 59)).toBe(false);
    expect(shouldWarnForCertificate("Electrical", 60)).toBe(false);
    expect(shouldWarnForCertificate("Electrical", 30)).toBe(true);
  });

  test("expired certificates warn weekly, not every day", () => {
    expect(shouldWarnForCertificate("Gas Safety", -7)).toBe(true);
    expect(shouldWarnForCertificate("Gas Safety", -8)).toBe(false);
    expect(shouldWarnForCertificate("EPC", -14)).toBe(true);
  });
});
