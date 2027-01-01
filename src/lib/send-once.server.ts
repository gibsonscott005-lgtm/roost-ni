import { EmailAPIError } from "@lovable.dev/email-js";
import { sendTemplateEmail, type SendTemplateEmailResult } from "@/lib/email-templates/send-email";

/**
 * Sends one email for one event, safely repeatable.
 *
 * The same key is used on every call, so a repeat of a send that already went
 * out is recognised and never produces a second email. If an earlier attempt
 * with that key failed, the email service refuses the key from then on
 * ("run_failed"); only then is a second key tried, one per calendar day, so a
 * failed email is retried without two calls at once sending it twice.
 */
export async function sendOnce(
  templateName: string,
  to: string,
  key: string,
  templateData: Record<string, unknown>,
): Promise<SendTemplateEmailResult> {
  try {
    return await sendTemplateEmail(templateName, to, { templateData, idempotencyKey: key });
  } catch (err) {
    if (err instanceof EmailAPIError && err.code === "run_failed") {
      const day = new Date().toISOString().slice(0, 10);
      return sendTemplateEmail(templateName, to, { templateData, idempotencyKey: `${key}-retry-${day}` });
    }
    throw err;
  }
}
