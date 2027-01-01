# Certificate fixes (Northern Ireland only)

Nothing is changed until you approve.

## Has a false expiry alert already gone out?

No. Checked on the live data on 1 January 2027:

- There are 0 certificate records of any kind, real or test.
- The reminder log has 7 entries, all "tenancy records" reminders. None is a certificate reminder.
- There are 0 "certificate expiring" or "certificate expired" notifications.
- The email log (last 14 days only) shows 4 emails, none tied to a certificate reminder in the log.

Limit of this check: records belonging to accounts or listings that were deleted earlier are gone, so this proves nothing is recorded, not that nothing was ever sent.

## What I found in the code

- Every certificate record is treated on its own, so an old gas record keeps alerting after a new one is added. Confirmed in the reminder job, the chips, the summary count and the tenant notice.
- The compliance bar on Manage Tenancy picks the most recently added record, not the one with the latest expiry. Same fault, third file (src/components/compliance-health-bar.tsx). I propose fixing it with the same rule.
- The wrong electrical sentence appears in one place only (the certificate hint). The lease clause, tenancy summary and the two blog articles that mention electrical checks do not repeat it.
- Reminder labels are keyed epc/gas/eicr/alarms, but records are stored as EPC, Gas Safety, Electrical, Alarms, so every lookup misses and falls back to capitals.
- Delete happens on one click with no confirmation.

## Plan

### 1. Superseded records
One shared rule in a new small file (src/lib/certificates.ts), used by the reminder job, the chips, the summary count, the compliance bar and the tenant notice, so they cannot disagree.

- Records are grouped by property and certificate kind. The current record is the one with the latest expiry date. On a tie, the most recently added wins.
- Only the current record can show "expiring" or "expired", be counted, or trigger a reminder or tenant notice.
- Older records stay in the list under the current one, labelled "Previous record", with a plain grey chip and no alert.
- Records with no expiry: they never alert (as now) and never replace a dated record. So if a renewal is added without a date, the older dated record keeps alerting. That is deliberate: it cannot hide a real expiry. If a kind has only undated records, the newest is current and the rest are "Previous record".
- "Other": never superseded. Each "Other" record stands alone, because they can be unrelated things (oil tank, boiler service).

Gas with two appliances or flues on different dates: the latest-expiry rule alone would hide the earlier one. Proposal:

- Add an optional "Appliance or flue" box on gas records (for example "Boiler", "Living room fire"). Gas records are then grouped by property and appliance, so each appliance keeps its own current record and its own reminders.
- Blank means "whole property". Names are matched ignoring capitals and spaces, and earlier names are offered as suggestions.
- If names do not match, both records stay current and both alert. It errs towards an extra alert, never a hidden one.
- Hint under the box: "If this home has more than one gas appliance or flue checked on different dates, name it so each keeps its own reminder."
- This needs one new optional column on the certificates table (additive, nothing removed, safe for the live site before you publish).

### 2. Electrical hint
Replace with your exact sentence. Source noted in the code as SR 2024/201. An approved electrical safety entry already exists in legal_facts; I will not touch it.

### 3. Gas warnings
Gas: 60, 30, 14, 7, 3, 1, 0 days, then weekly. Other kinds stay at 30, 14, 7, 3, 1, 0, then weekly.

### 4. Gas date hint
Your exact sentence under "Expires on" when the kind is gas. No date calculation.

### 5. Delete confirmation
Clicking the bin opens a confirm step inside the row (Cancel / Remove). Gas records show your exact retention sentence. Other kinds show: "Remove this record and its file? This cannot be undone."

### 6. Reminder labels
Labels move to the shared file and are keyed by the stored kinds, with a test that every kind has a label. Proposed reminder labels: "Energy Performance Certificate", "Gas safety record", "Electrical safety report (EICR)", "Smoke, heat and carbon monoxide alarm record", "Other certificate".

## Flags

- SR 2026/178 (item 4) and the gas record retention rule (item 5) have no entry in legal_facts, and I have not checked them against legislation.gov.uk. I will use your wording exactly and cite the source in the code, but the weekly law checker will not watch them. Adding facts is your decision and is not in this build.
- Tenants of an ended tenancy currently still get "expired" notices. Not in your list, so left alone unless you say otherwise.
- The reminder body says "to keep the property compliant". Left unchanged.

## Estimate (credits)

Build
- Shared rule, "Previous record" label, chips, summary, compliance bar, tenant view: 0.5 to 0.8
- Gas appliance box and new column: 0.3 to 0.5
- Reminder job (latest-only, gas 60 days, labels): 0.3 to 0.5
- Hints (electrical, gas date) and delete confirmation: 0.2 to 0.3
- Build total: 1.3 to 2.1

Testing
- New tests for the rule, warning days and labels, plus the full suite and typecheck once: 0.3 to 0.5
- Optional: one on-screen check with a temporary landlord and test certificates, deleted afterwards: 0.4 to 0.7

Without the gas appliance box (accepting that two-appliance homes would need the "Other" kind as a workaround): subtract 0.3 to 0.5.

## Technical details

- New: src/lib/certificates.ts (kinds, labels, currentCertificates(), warning days per kind), certificates.test.ts.
- Changed: src/components/property-certificates.tsx, src/components/compliance-health-bar.tsx, src/lib/reminders.server.ts.
- Migration: add nullable text column appliance_label to property_certificates. No policy changes.
- Reminder query horizon rises to 60 days; superseded rows are filtered in code after grouping. Reminder log keys are unchanged.
- Not verified until built: reminder emails on a real schedule; on-screen layout unless the optional check is approved.
