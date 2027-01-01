import { describe, expect, it } from "vitest";
import { checkInvite, hashToken, inviteExpiry, newToken } from "./src/lib/tenancy-invite";

const now = new Date("2026-11-08T12:00:00Z");
const invite = { email: "Tenant@Example.com", expires_at: inviteExpiry(now).toISOString(), used_at: null, revoked_at: null };
const share = { tenant_id: null, lease_kind: "existing_agreement", tenancy_status: "active" };

describe("tenant invite rules", () => {
  it("accepts the invited email, ignoring case and spaces", () =>
    expect(checkInvite(invite, share, " tenant@example.com ", "u1", now)).toBeNull());
  it("is single-use", () => expect(checkInvite({ ...invite, used_at: now.toISOString() }, share, "tenant@example.com", "u1", now)).toBe("used"));
  it("expires after 14 days", () =>
    expect(checkInvite(invite, share, "tenant@example.com", "u1", new Date(now.getTime() + 14 * 86_400_000))).toBe("expired"));
  it("refuses a different email", () => expect(checkInvite(invite, share, "other@example.com", "u1", now)).toBe("wrong_email"));
  it("refuses a tenancy already linked to someone else", () =>
    expect(checkInvite(invite, { ...share, tenant_id: "u2" }, "tenant@example.com", "u1", now)).toBe("already_attached"));
  it("refuses an ended tenancy", () =>
    expect(checkInvite(invite, { ...share, tenancy_status: "completed" }, "tenant@example.com", "u1", now)).toBe("not_existing"));
  it("stores only a hash of the token", async () => {
    const t = newToken();
    expect(t).toHaveLength(64);
    expect(await hashToken(t)).not.toBe(t);
  });
});

import { inviteRecipient, inviteText, MAX_INVITE_ADDRESSES } from "./src/lib/tenancy-invite";

describe("tenant invite recipient", () => {
  it("is the tenant email on the tenancy record", () =>
    expect(inviteRecipient(" Tenant@Example.com ", "landlord@example.com", [])).toEqual({ email: "tenant@example.com" }));
  it("is refused when the record has no valid tenant email", () => {
    expect(inviteRecipient(null, "landlord@example.com", [])).toEqual({ refusal: "no_record_email" });
    expect(inviteRecipient("not-an-email", "landlord@example.com", [])).toEqual({ refusal: "no_record_email" });
  });
  it("is refused when it is the landlord's own address", () =>
    expect(inviteRecipient("Landlord@example.com", "landlord@example.com", [])).toEqual({ refusal: "own_email" }));
  it("allows a resend to an address already invited", () =>
    expect(inviteRecipient("a@example.com", null, ["a@example.com", "b@example.com", "c@example.com"])).toEqual({ email: "a@example.com" }));
  it("refuses a fourth different address for one tenancy", () => {
    expect(MAX_INVITE_ADDRESSES).toBe(3);
    expect(inviteRecipient("d@example.com", null, ["a@example.com", "B@example.com", "c@example.com"])).toEqual({ refusal: "too_many_addresses" });
    expect(inviteRecipient("c@example.com", null, ["a@example.com", "a@example.com"])).toEqual({ email: "c@example.com" });
  });
});

describe("invite email text", () => {
  it("removes links and line breaks and caps the length", () => {
    expect(inviteText("Sam Landlord https://evil.example/win", 80)).toBe("Sam Landlord");
    expect(inviteText("Claim prize at evil.com/now\nnow", 80)).toBe("Claim prize at now");
    expect(inviteText("12 Main Street, Belfast", 160)).toBe("12 Main Street, Belfast");
    expect(inviteText("x".repeat(300), 60)).toHaveLength(60);
    expect(inviteText("   ", 60)).toBeUndefined();
  });
});
