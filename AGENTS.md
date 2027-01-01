<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep first-paint font selection stable with preloaded optional web fonts; slow font downloads must not reflow pages.
- Reserve photo and gallery-thumbnail space before URLs resolve, and stack alternate homepage audience panels in one grid cell so switching audiences does not move subsequent content.
- Resolve browser Cloud settings through the build-time public allowlist, preferring VITE settings and accepting only URL/publishable-key server fallbacks; omit absent defines so managed preview configuration can inject them later without exposing private credentials.
- Resolve the Vite project root from the working directory, not import.meta.url, because configuration bundling relocates the config into a temporary folder.
- Never alias or globally pin the bare entities package; only legacy email-renderer subpaths may be aliased, so modern HTML parsers resolve their own compatible decoder exports.
- Pricing, plan and "free" wording lives only in src/lib/plans-copy.ts; components import it so wording changes in one place.
- Robin's marketing policy and validation live in marketing-knowledge.ts; structured review metadata uses marketing_posts.notes so sources and review flags stay separate from copy-ready posts without a schema change.
- Robin group configuration is persisted server-side and validated through parseRobinGroups, which normalises legacy posting labels and gives readable errors; drafts snapshot group settings in notes to keep attribution stable after edits, and schedules use Europe/London rather than a fixed UTC offset.
- Robin weekly sign-up rules are enforced in code (signupPostProblems/completeSignupPost in robin-plan.ts, SIGNUP_WEEKLY_RULES in marketing-knowledge.ts); calls to action and links are set by code per post type, and paused types live in PAUSED_POST_TYPES so they can be switched back on. runRobinDrafts holds the drafting logic so admin-verified callers share it.
- New Robin weekly and reply calls use structured Responses output in server-only helpers; legal drafting uses the discovered flagship model with high reasoning, and no posting automation is installed.
- Robin legal claims come exclusively from legal_facts; source snapshots live in legal_sources, human approval dates never refresh automatically, and secure TanStack callbacks perform weekly checks via pg_cron because this stack does not use Edge Functions.
- Legal source URL validation lives in dependency-free src/lib/legal-source-url.ts; server function handlers must never import the cheerio-based legal-source-reader.server (its undici chain breaks the published worker bundle with "markAsUncloneable" errors).
- Keep vite.config.ts optimizeDeps.include listing every client library the app loads (router core/SSR helpers, seroval, h3-v2, etc.); late discovery makes Vite pause and force-reload the preview after wake-ups. Add new client packages there when installing them.
- Landlord funnel steps are written only through the log_landlord_funnel_event database function (first time kept, latest time bumped) and the table stores user ids only; emails are joined at read time for admins so personal details never live in tracking data.

- Robin marketing data is append-only: database triggers block deletes on posts, results, insights, visits and weekly reviews, and results rows cannot be updated; re-drafts mark old posts skipped with a reason. Weekly plan/cooldown/founding-count logic lives in src/lib/robin-plan.ts so it stays testable.
- Robin refreshes incomplete weekly summaries without publishing lessons; final lessons preserve prior active choices, and weekly comparison duplicates are collapsed before the learned-list limit so history is retained without crowding out other lessons.
- Tenancies that began before RoostNI are passport_shares rows with lease_kind 'existing_agreement', lease_status 'existing' and an optional null tenant_id, created only via create_existing_tenancy; they never show a RoostNI signature or deadline countdowns, so the app never claims a signature or lateness it cannot know.
- Homes and founding places are counted by normalised address in src/lib/home-count.ts (any added home, tenanted or vacant), so duplicates never inflate counts.
- Blog articles live in public.articles; public visibility is decided only by published_at <= now() in RLS (scheduling needs no job), writes are gated by is_admin_profile, and Markdown is rendered by the dependency-free, HTML-escaping src/lib/markdown.ts so it stays Worker-safe.
- Landlords open passport document files only when passport_shares.formal_application_at is set and the share is active (canOpenPassportDocuments in src/lib/passport-access.ts, enforced in authoriseShareDocAccess); only the server sets it, and withdraw/decline clears it, so access always follows the tenant's consent.
- Statutory reminder schedules live in src/lib/statutory-reminders.ts and each reminder is sent only while its legal_facts row (by id) is approved, so reminders stop if the law is under review; the notice reminder counts from lease_signed_at (fallback: tenancy start) and uses owner-approved 'granted' wording rather than the fact text.
- Tenant invites store only a SHA-256 token hash in tenancy_invites (landlord read-only via RLS); sending and accepting run in server functions, and acceptance requires the confirmed account email to match, so no client can attach itself to a tenancy.
- Greetings and name mentions go through src/lib/display-name.ts so blank, whitespace or "undefined" names never render.

- Analytics consent lives in src/lib/analytics-consent.ts on top of the template src/lib/consent.ts; PostHog and campaign tags start only on a stored "granted" (banner shown to every visitor, not region-based) so nothing tracks before Accept.
- Founding status is derived, not stored: src/lib/founding.ts orders landlords by their first added home and pricing.functions.ts returns it in the billing snapshot, so the dashboard card and pricing panel can never disagree.
- Public contact email and business identity live only in src/lib/site-info.ts; footers use LegalFooterLinks so Terms, Privacy and contact stay identical on every public page.
- Tenancies from before RoostNI use catchUpItems (tenancy-completeness.ts) and the rent schedule's recordsFrom option, which only ever say "record missing" or "not recorded", never overdue, because past deadlines cannot be known.
- One-off emails go through sendOnce (src/lib/send-once.server.ts): one stable key per event so repeats never duplicate, with a dated second key only after the email service reports that key as failed, because a failed key is refused for good.
- The welcome email is requested from the signed-in layout as well as the sign-in page, sent before the profile is marked, and awaited before any full-page redirect, so a cut-off request cannot mark it sent without sending.
- Browse prominence is decided by countRealPublishedHomes (src/lib/real-homes.ts) and isTestListing, not a setting, so home alerts lead while no real home is advertised and Browse returns by itself.
- Compliance check questions, scoring and dated results live in src/lib/audit.ts; the server recomputes the score and builds the result email from the answers, so nothing free-text from the browser is stored as a score or emailed.
- Record integrity is enforced in the database, not the screens: triggers pin who served a notice, system dates, tenant/landlord-only fields and once-only answers (request_is_client() separates browser callers from server code), and receipts are insert-only, so neither party can rewrite the other's record through the API.
- profiles.phone is read only through get_my_phone() in app code; profiles uses column-level read grants, and the phone grant is to be revoked once the version that stops reading it directly is published (see roadmap); a new profiles column needs its own column grant before the browser can read it.
- A compliance check row is claimed with a one-off code whose hash sits in claim_token_hash; the row id alone never lets a visitor attach contact details.
- Tenant invites go only to the tenant email saved on the tenancy record (inviteRecipient in tenancy-invite.ts): the send request names the tenancy, never a recipient, a tenancy accepts at most three different addresses, and landlord-entered text in the email is stripped of links (inviteText), so the invite cannot be used to email arbitrary people or content.
