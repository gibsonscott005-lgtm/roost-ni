# Roadmap

- [x] Batch 2: compliance check rebuilt (separate EPC/alarms/gas, dated result, email with consent, every completion recorded), "Founding places open", Browse demoted to home alerts while no real home is advertised, GDPR claim removed, logo and badge fixed, one-home pricing first, checklist date, "Private — not advertised", welcome email trigger repaired. Not published.
- [ ] Prove the welcome and result emails in a real inbox — waits for the owner to sign up / use the check with a real address (test addresses are refused by the email service).

- [x] Fix tenanted sign-up intent and legacy destination; mobile context, landlord session return to form, private test-home save and founding dashboard verified. Password-entry sign-in and fresh confirmation email not exercised.

- [x] Tenanted-home records checklist, 10-day RoostNI target reminders (days 3, 7, 10, then weekly), founding count excludes test homes, "add a property" wording. Tenant invite (D) not built by request.

- [x] Refine /notice-to-quit-ni search snippet and visible guide wording; rendered metadata, calculator and conversion links verified, notice rules unchanged. Goes live on next publish.

- [x] Remove the homepage deposit-cap claims; metadata and canonical unchanged, preview verified, legislation reviewed without changing legal facts or tool rules. Goes live on next publish.
- [ ] Resolve Google's homepage canonical mismatch — blocked by Google still selecting www and hosting's temporary primary-domain redirect.

- [x] Move Robin legal claims into review-only facts, enforce approved/90-day checks, add review page, weekly source checker and owner alerts; 22 facts remain needs_review, weekly schedule enabled, source checks and owner email dispatch verified.
- [ ] Activate the legal checker on the published site — waits for the user to publish; TDS’s dynamic page remains unreadable by the automatic checker and needs manual review.

- [x] Add editable Facebook groups, weekly drafting at 19:00 UK, combination attribution/results and Reply helper; 37 tests passed, settings persisted and six weekly drafts read back.
- [x] Upgrade NI legal drafting to the discovered flagship GPT-6 Astra with high reasoning; two legal drafts and reply call succeeded in gateway logs. Nothing posted automatically.

- [x] Add Robin’s blunt brand voice, Step 1 structure and site-matched image instructions; 31 tests passed and a real admin draft saved and read back correctly.

- [x] Update Robin’s daily brief, wording, helpful weekly mix and legal/competitor review flags; policy tests and two authenticated draft/read-back checks passed; image design unchanged.

- [x] Repair publishing connection configuration without changing generated clients; verify public pages and landlord sign-up gateway in preview.
- [ ] Confirm the scheduled deployment finishes and repeat live-page checks — publication requested 2026-10-21; live checks still serve the previous broken client bundle and fail before landlord sign-up.

- [x] Favicon: user's logo adapted to a 64×64 square favicon (public/favicon.png), already linked from root route
- [x] Titles & meta descriptions: description rewritten and mirrored to og: tags; title kept (proven search wording)
- [x] Stabilise font loading, listing photos, gallery thumbnails and homepage audience switching; verify phone and desktop layout movement.

- [x] Homepage "Move a tenanted home to RoostNI" button opens the add-a-home form set to "Currently tenanted".
- [x] Robin: 14 text-only posts a week (2 a day: groups 12:30, RoostNI Page 19:00), 8 pain / 3 founder / 2 existing tenancy / 1 tip, follows gained in results and weekly comparison by post type.
- [x] Partial Tenant Passport: landlords see figures and statuses; ID, income and reference files open only after the tenant makes it a formal application (server-enforced, cleared on withdraw/decline).
- [x] Tenancy information notice reminders (new RoostNI tenancies only) and landlord registration reminders, wording from approved legal facts. Deposit return wording left unchanged by request.
- [x] End-of-tenancy panel: 28-day deposit return figure, countdowns and overdue colouring removed; scheme-repayment wording added. DEPOSIT_RETURN_DAYS kept, marked not displayed.
- [x] Tenancy information notice reminders count from the signing date (fallback start date) with "granted" wording.
- [x] Certificate vault alarms label and hint reworded (interlinking explained, no "interlinked" in the label); health bar and reminder labels untouched.
- [x] Blog notice-to-quit article: 3 months' written notice of a rent increase from 1 April 2025 added, arrears-invalidation sentence removed; 12-month rule kept.
- [x] Tenanted property card shows "X of 11 done" progress for existing tenancies with items missing.
- [x] Tenant invite: landlord emails a single-use 14-day link; tenant signs up/in with the invited email and is linked to the existing tenancy.
- [x] Homepage landlord FAQ: notice to quit and deposit cap questions using approved legal_facts wording.
- [x] Blank-name fallbacks across emails, notifications and dashboard ("Hi there" / no greeting).
- [x] SEO: two long titles shortened, related-tool links on audit, registration and blog articles (sitemap lastmod and article data already in place).
- [ ] Microsoft Clarity — waits for the Clarity project ID from the owner.

- [x] Cookie banner (Accept all / Reject all / Cookie settings) with PostHog and campaign tags only after Accept; footer link. Privacy page wording waits for the user.

- [x] Privacy Build A: passport read rules dropped, private tenant-details store, staged passport view, listing tool columns.
- [ ] Privacy follow-up: remove the three old tenant fields from listings — waits for the owner to publish Build A.
- [ ] Privacy Build B: Remove buttons in Passport editor and account-deletion file clean-up — waits for approval.
- [ ] Orphaned files (13) — waits for separate approval.
- [ ] Security: make phone numbers owner-only (remove the temporary read access on the phone field added in migration 0043) — waits for the owner to publish, because the live site still reads the phone the old way.
