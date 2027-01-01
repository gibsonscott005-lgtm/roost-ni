import { firstName as cleanFirstName } from '@/lib/display-name'
import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { sendOnce } from '@/lib/send-once.server'

const WELCOME_WINDOW_MS = 30 * 24 * 60 * 60 * 1000

/**
 * Sends the one-off welcome email to the signed-in user only, once their email
 * address is confirmed. Called after sign-in and whenever a signed-in page
 * loads, so it does not depend on which page the confirmation lands on.
 *
 * The email is sent first and the profile is marked afterwards: marking first
 * lost the email for good whenever the request was cut off or the send failed.
 * Repeat calls reuse one idempotency key per user, so resends, re-confirms and
 * two calls at once cannot produce a second email. Never throws.
 *
 * `done` tells the browser there is nothing left to try for this account.
 */
export const sendWelcomeEmail = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ sent: boolean; done: boolean }> => {
    try {
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
      const { data: userRes } = await supabaseAdmin.auth.admin.getUserById(context.userId)
      const user = userRes?.user
      if (!user?.email || !user.created_at) return { sent: false, done: false }
      // Not confirmed yet: try again on a later visit.
      if (!user.email_confirmed_at) return { sent: false, done: false }

      const ageMs = Date.now() - new Date(user.created_at).getTime()
      if (ageMs < 0 || ageMs > WELCOME_WINDOW_MS) return { sent: false, done: true }

      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('account_type, full_name, welcome_email_sent_at')
        .eq('id', user.id)
        .maybeSingle()
      if (!profile) return { sent: false, done: false }
      if (profile.welcome_email_sent_at) return { sent: false, done: true }

      const firstName = cleanFirstName(profile.full_name) ?? undefined
      const templateName =
        profile.account_type === 'landlord' ? 'welcome-landlord' : 'welcome-tenant'

      // Throws on any failure except a suppressed address, leaving the profile
      // unmarked so the next visit tries again.
      const result = await sendOnce(templateName, user.email, `welcome-${user.id}`, { name: firstName })

      await supabaseAdmin
        .from('profiles')
        .update({ welcome_email_sent_at: new Date().toISOString() })
        .eq('id', user.id)
        .is('welcome_email_sent_at', null)
      return { sent: result.sent, done: true }
    } catch (err) {
      console.error('[welcome-email] send failed', err)
      return { sent: false, done: false }
    }
  })
