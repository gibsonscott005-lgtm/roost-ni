import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { datedResult, scoreAudit, unansweredQuestions, validTenancyStart } from "@/lib/audit";
import { hashToken, newToken } from "@/lib/tenancy-invite";

const answersSchema = z.record(z.string().max(40), z.string().max(40));
const utmSchema = z.record(z.string(), z.string().max(120)).optional();
const startSchema = z.string().max(10).optional();

/** Answers plus the optional start date, stored together so the result can be rebuilt later. */
function storedAnswers(answers: Record<string, string>, tenancyStart: string | undefined) {
  return validTenancyStart(tenancyStart) ? { ...answers, tenancy_start: tenancyStart! } : answers;
}

const completeSchema = z.object({
  answers: answersSchema,
  tenancyStart: startSchema,
  /** Only sent for a signed-in landlord, so the result sits with their account. */
  email: z.string().trim().email().max(200).optional(),
  utm: utmSchema,
});

/**
 * Public: records that a check was completed, whether or not an email is
 * given. The score is worked out here from the answers, never taken from the
 * browser. Runs with the publishable key against an anon INSERT policy and
 * reads nothing back; the row id is made here so a later "email me this
 * result" can attach the address to the same row.
 */
export const recordAuditCompletion = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => completeSchema.parse(data))
  .handler(async ({ data }) => {
    if (unansweredQuestions(data.answers).length > 0) throw new Error("The check is not complete");
    const result = scoreAudit(data.answers);
    const supabase = createClient<Database>(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_PUBLISHABLE_KEY"]!,
      { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
    );
    const id = crypto.randomUUID();
    // A private one-off code, returned only to this visitor; only its hash is stored.
    const claimToken = newToken();
    const { error } = await supabase.from("compliance_audits").insert({
      id,
      claim_token_hash: await hashToken(claimToken),
      email: data.email ? data.email.toLowerCase() : null,
      score: result.score,
      band: result.band,
      answers: storedAnswers(data.answers, data.tenancyStart),
      gaps: result.gaps.map((g) => g.gap),
      utm: data.utm ?? {},
    });
    if (error) throw new Error(error.message);
    return { id, claimToken };
  });

const emailSchema = z.object({
  auditId: z.string().uuid().optional(),
  /** Proves this visitor completed that check; without it a new row is made instead. */
  claimToken: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  email: z.string().trim().email().max(200),
  contactName: z.string().trim().max(120).optional(),
  propertyCount: z.string().max(40).optional(),
  /** The separate, unticked-by-default box for occasional landlord updates. */
  updates: z.boolean(),
  answers: answersSchema,
  tenancyStart: startSchema,
  utm: utmSchema,
});

/**
 * Public: "Email me this result". Sends one fixed email whose content is built
 * here from the answers (nothing free-text from the browser goes into it), and
 * saves the address against the completed check. Consent for occasional
 * updates is stored with its date only when the box was ticked.
 */
export const emailAuditResult = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => emailSchema.parse(data))
  .handler(async ({ data }) => {
    if (unansweredQuestions(data.answers).length > 0) throw new Error("The check is not complete");
    const result = scoreAudit(data.answers);
    const dated = datedResult(data.tenancyStart, data.answers);
    const email = data.email.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const details = {
      email,
      contact_name: data.contactName || null,
      property_count: data.propertyCount ?? null,
      updates_consent_at: data.updates ? new Date().toISOString() : null,
    };

    // Attach to the row made on completion, but only while it has no address yet.
    let rowId: string | null = null;
    if (data.auditId && data.claimToken) {
      const claimHash = await hashToken(data.claimToken);
      const { data: updated } = await supabaseAdmin
        .from("compliance_audits")
        .update(details)
        .eq("id", data.auditId)
        .eq("claim_token_hash", claimHash)
        .is("email", null)
        .select("id");
      rowId = updated?.[0]?.id ?? null;
      // A signed-in landlord's check already carries their account address.
      if (!rowId) {
        const { data: own } = await supabaseAdmin
          .from("compliance_audits")
          .update(details)
          .eq("id", data.auditId)
          .eq("claim_token_hash", claimHash)
          .eq("email", email)
          .select("id");
        rowId = own?.[0]?.id ?? null;
      }
    }
    if (!rowId) {
      rowId = crypto.randomUUID();
      const { error } = await supabaseAdmin.from("compliance_audits").insert({
        id: rowId,
        ...details,
        score: result.score,
        band: result.band,
        answers: storedAnswers(data.answers, data.tenancyStart),
        gaps: result.gaps.map((g) => g.gap),
        utm: data.utm ?? {},
      });
      if (error) throw new Error(error.message);
    }

    try {
      const { sendOnce } = await import("@/lib/send-once.server");
      const sent = await sendOnce("audit-result", email, `audit-result-${rowId}`, {
        score: result.score,
        band: result.band,
        bandNote: result.bandNote,
        gaps: result.gaps.map((g) => ({ area: g.area, gap: g.gap })),
        dated: dated.map((d) => ({ title: d.title, text: d.text })),
        updates: data.updates,
      });
      return { saved: true, sent: sent.sent };
    } catch (err) {
      console.error("[audit-result] email failed", err);
      return { saved: true, sent: false };
    }
  });
