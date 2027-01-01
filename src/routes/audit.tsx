import { LegalFooterLinks } from "@/components/site-footer";
import { CookieSettingsLink } from "@/components/cookie-consent";
import { RelatedTools } from "@/components/related-tools";
import { APPROVED_LINE } from "@/lib/plans-copy";
import { getEventContext } from "@/lib/utm-session";

import { createFileRoute, Link } from "@tanstack/react-router";
import { LogoMark } from "@/components/logo";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileSignature,
  Loader2,
  Mail,
  Sparkles,
  Users,
} from "lucide-react";
import {
  PROPERTY_COUNT_OPTIONS,
  datedResult,
  scoreAudit,
  unansweredQuestions,
  validTenancyStart,
  visibleQuestions,
  type AuditAnswers,
} from "@/lib/audit";
import { emailAuditResult, recordAuditCompletion } from "@/lib/audit.functions";
import { BILLING_NO_CARD } from "@/lib/plans-copy";
import { posthog } from "@/integrations/posthog/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/audit")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "NI Landlord Compliance & Tenancy Readiness Audit — RoostNI" },
      {
        name: "description",
        content:
          "A two-minute check for Northern Ireland landlords: registration, Tenancy Information Notice, deposit protection, rent receipts, EPC, alarms and gas safety. See your score, your gaps and your own dates.",
      },
      {
        property: "og:title",
        content: "Is your Northern Ireland tenancy paperwork in order?",
      },
      {
        property: "og:description",
        content:
          "A few plain questions, about two minutes, no account and no email needed. Get a plain-English list of what's missing from your NI tenancy records.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://roostni.co.uk/audit" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://roostni.co.uk/audit" }],
  }),
  component: AuditPage,
});

type Stage = "intro" | "questions" | "result";
type EmailState = "idle" | "sending" | "sent" | "saved";

function AuditPage() {
  const { user } = useAuth();
  const [stage, setStage] = useState<Stage>("intro");
  const [answers, setAnswers] = useState<AuditAnswers>({});
  const [tenancyStart, setTenancyStart] = useState("");
  const [auditId, setAuditId] = useState<string | null>(null);
  const [claimToken, setClaimToken] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [contactName, setContactName] = useState("");
  const [propertyCount, setPropertyCount] = useState("");
  const [updates, setUpdates] = useState(false);
  const [emailState, setEmailState] = useState<EmailState>("idle");
  const [utm, setUtm] = useState<Record<string, string>>({});
  const [maxDate, setMaxDate] = useState<string | undefined>(undefined);
  const topRef = useRef<HTMLDivElement>(null);
  const recordCompletion = useServerFn(recordAuditCompletion);
  const sendResult = useServerFn(emailAuditResult);

  useEffect(() => {
    setUtm(getEventContext() as Record<string, string>);
    setMaxDate(new Date(Date.now() + 366 * 86_400_000).toISOString().slice(0, 10));
  }, []);
  useEffect(() => {
    if (user?.email) setEmail((e) => e || user.email!);
  }, [user?.email]);

  const questions = visibleQuestions(answers);
  const missing = unansweredQuestions(answers);
  const complete = missing.length === 0;
  const answeredCount = questions.length - missing.length;
  const result = useMemo(() => scoreAudit(answers), [answers]);
  const startOk = validTenancyStart(tenancyStart);
  const dated = useMemo(
    () => (stage === "result" ? datedResult(tenancyStart, answers) : []),
    [stage, tenancyStart, answers],
  );

  const scrollTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const start = () => {
    setStage("questions");
    posthog.capture("audit_started", { ...utm });
  };

  const next = () => {
    if (!complete) return;
    const final = scoreAudit(answers);
    try {
      window.localStorage.setItem(
        "roostni_audit_last",
        JSON.stringify({ score: final.score, band: final.band }),
      );
    } catch {
      /* ignore */
    }
    setStage("result");
    setEmailState("idle");
    scrollTop();
    posthog.capture("audit_completed", {
      score: final.score,
      band: final.band,
      gap_count: final.gaps.length,
      has_start_date: startOk,
      signed_in: !!user,
      ...utm,
    });
    // Every completed check is recorded, with or without an email address.
    void recordCompletion({
      data: {
        answers,
        ...(startOk ? { tenancyStart } : {}),
        ...(user?.email ? { email: user.email.toLowerCase() } : {}),
        utm,
      },
    })
      .then((r) => {
        setAuditId(r.id);
        setClaimToken(r.claimToken);
      })
      .catch(() => {});
  };

  const onEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emailState === "sending") return;
    setEmailState("sending");
    try {
      const r = await sendResult({
        data: {
          ...(auditId && claimToken ? { auditId, claimToken } : {}),
          email: email.trim().toLowerCase(),
          ...(contactName.trim() ? { contactName: contactName.trim() } : {}),
          ...(propertyCount ? { propertyCount } : {}),
          updates,
          answers,
          ...(startOk ? { tenancyStart } : {}),
          utm,
        },
      });
      setEmailState(r.sent ? "sent" : "saved");
      posthog.capture("audit_saved", { score: result.score, band: result.band, updates, emailed: r.sent, ...utm });
    } catch {
      setEmailState("idle");
      toast.error("We couldn't send that just now. Please try again in a moment.");
    }
  };

  const nextStepCta = (source: string) =>
    user ? (
      <Link
        to="/dashboard"
        search={{ add: "tenanted" }}
        onClick={() => posthog.capture("audit_cta_clicked", { source: `${source}_signed_in`, ...utm })}
        className="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-verified bg-verified px-6 py-3 font-display text-base font-extrabold text-verified-foreground transition hover:-translate-y-0.5"
      >
        Add my tenanted home <ArrowRight className="h-5 w-5" />
      </Link>
    ) : (
      <Link
        to="/tenanted"
        onClick={() => posthog.capture("audit_cta_clicked", { source, ...utm })}
        className="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-verified bg-verified px-6 py-3 font-display text-base font-extrabold text-verified-foreground transition hover:-translate-y-0.5"
      >
        Add my tenanted home <ArrowRight className="h-5 w-5" />
      </Link>
    );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/70 bg-surface/85 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <LogoMark />
            <span className="font-display text-sm font-semibold tracking-tight sm:text-base">
              Roost<span className="text-verified">NI</span>
            </span>
          </Link>
          <Link
            to="/tenanted"
            className="rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
          >
            Add a tenanted home
          </Link>
        </div>
      </header>

      <main ref={topRef} className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
        {stage === "intro" ? (
          <section>
            <span className="inline-flex -rotate-2 items-center gap-2 border-2 border-background bg-verified px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-verified-foreground shadow-raised">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Self-check · no sign-up
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">
              Is your Northern Ireland tenancy paperwork in order<span className="text-verified">?</span>
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              A few plain questions on what Northern Ireland landlords are most often caught out
              by: registration, the Tenancy Information Notice, deposit protection, rent receipts,
              the energy certificate, alarms and gas safety. Add your tenancy start date and the
              result shows your own dates.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified" />
                About two minutes. You see the result straight away: no account and no email needed.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified" />
                Nothing about your tenant. This looks only at your own records.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified" />
                A self-check to help you get organised. It isn't legal advice.
              </li>
            </ul>
            <button
              type="button"
              onClick={start}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 font-display text-sm font-semibold text-[var(--color-primary-foreground)] shadow-raised transition hover:bg-foreground/92"
            >
              Start the check
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="mt-8 text-xs text-muted-foreground">
              RoostNI helps self-managing landlords in Northern Ireland keep tenancy records,
              dates and rent records in one place. {APPROVED_LINE} {BILLING_NO_CARD} RoostNI never
              vets or scores a tenant, and does not provide credit scores or legal advice.
            </p>
          </section>
        ) : null}

        {stage === "questions" ? (
          <section>
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Compliance check</span>
              <span>
                {answeredCount} of {questions.length} answered
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-verified transition-all"
                style={{ width: `${(answeredCount / questions.length) * 100}%` }}
              />
            </div>

            <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              A few plain questions
            </h1>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-border bg-surface p-5 shadow-resting">
                <label htmlFor="audit-start" className="block text-sm font-semibold text-foreground sm:text-base">
                  When did the tenancy start?{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Roughly is fine. It is only used to work out your own dates in the result: when
                  the Tenancy Information Notice and deposit protection fell due, and how much
                  notice applies today. Leave it blank to skip the dates.
                </p>
                <input
                  id="audit-start"
                  type="date"
                  value={tenancyStart}
                  max={maxDate}
                  onChange={(e) => setTenancyStart(e.target.value)}
                  className="mt-3 h-11 w-full max-w-xs rounded-2xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-verified"
                />
              </div>

              {questions.map((q) => (
                <fieldset
                  key={q.id}
                  className="rounded-3xl border border-border bg-surface p-5 shadow-resting"
                >
                  <legend className="sr-only">{q.question}</legend>
                  {q.intro ? (
                    <p className="mb-3 border-l-2 border-verified pl-3 text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">What is it? </span>
                      {q.intro}
                    </p>
                  ) : null}
                  <p className="text-sm font-semibold text-foreground sm:text-base">
                    {q.question}
                  </p>
                  {q.help ? (
                    <p className="mt-1.5 text-xs text-muted-foreground">{q.help}</p>
                  ) : null}
                  <div className="mt-3.5 space-y-2">
                    {q.options.map((opt) => {
                      const selected = answers[q.id] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))
                          }
                          className={`flex min-h-11 w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${
                            selected
                              ? "border-verified bg-verified-soft/60 text-foreground"
                              : "border-border bg-surface text-muted-foreground hover:bg-secondary"
                          }`}
                        >
                          <span
                            className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                              selected ? "border-verified bg-verified" : "border-border"
                            }`}
                          >
                            {selected ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-surface" />
                            ) : null}
                          </span>
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <p
              id="audit-result-hint"
              role="status"
              className={`mt-6 rounded-2xl border px-4 py-3 text-sm ${
                complete
                  ? "border-verified/40 bg-verified-soft/40 text-foreground"
                  : "border-border bg-surface-muted text-muted-foreground"
              }`}
            >
              {complete ? (
                "Every question is answered. Your result is ready."
              ) : (
                <>
                  <span className="font-semibold text-foreground">
                    "See my result" switches on once every question is answered,
                  </span>{" "}
                  so the score is not worked out from half the picture. Still to answer:{" "}
                  {missing.map((q) => (q.id === "has_gas" ? "Whether the home has gas" : q.area)).join(", ")}.
                </>
              )}
            </p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStage("intro")}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-secondary"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="button"
                onClick={next}
                disabled={!complete}
                aria-describedby="audit-result-hint"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-6 py-2.5 font-display text-sm font-semibold text-[var(--color-primary-foreground)] shadow-raised transition hover:bg-foreground/92 disabled:cursor-not-allowed disabled:opacity-45"
              >
                See my result
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        ) : null}

        {stage === "result" ? (
          <section>
            <div className="rounded-3xl border border-border bg-surface p-6 shadow-resting sm:p-8">
              <div className="flex flex-wrap items-center gap-5">
                <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full border-4 border-verified/30 bg-verified-soft/50">
                  <span className="font-display text-3xl font-semibold tracking-tight">
                    {result.score}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Your result · out of 100
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                    {result.band}
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">{result.bandNote}</p>
                </div>
              </div>

              <div className="mt-7 space-y-3">
                {result.areaScores.map((a) => (
                  <div key={a.area}>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-foreground">{a.area}</span>
                      <span className="text-muted-foreground">{a.score}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-foreground/70"
                        style={{ width: `${a.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <h2 className="mt-10 flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
              <CalendarDays className="h-5 w-5 text-verified" />
              Your dates
            </h2>
            {dated.length > 0 ? (
              <>
                <ul className="mt-4 space-y-3" aria-label="Your dates">
                  {dated.map((d) => (
                    <li key={d.key} className="rounded-2xl border border-border bg-surface p-5 shadow-resting">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        {d.title}
                      </p>
                      <p className="mt-1.5 text-sm text-foreground">{d.text}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted-foreground">
                  Worked out from the start date you gave, which may be approximate. Notice periods
                  are the ones in force in Northern Ireland today.
                </p>
              </>
            ) : (
              <p className="mt-3 rounded-2xl border border-border bg-surface-muted px-4 py-3 text-sm text-muted-foreground">
                You did not give a tenancy start date, so there are no dates to show.{" "}
                <button
                  type="button"
                  onClick={() => {
                    setStage("questions");
                    scrollTop();
                  }}
                  className="font-semibold text-foreground underline underline-offset-4"
                >
                  Add a start date
                </button>{" "}
                to see when the Tenancy Information Notice and deposit protection fell due, and the
                notice period that applies today.
              </p>
            )}

            <h2 className="mt-10 font-display text-xl font-semibold tracking-tight">
              {result.gaps.length === 0
                ? "Nothing outstanding"
                : `${result.gaps.length} ${result.gaps.length === 1 ? "gap" : "gaps"} to close`}
            </h2>
            {result.gaps.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                On your own answers, every item in this check is in place and evidenced.
                Worth re-running it whenever a certificate or tenancy changes.
              </p>
            ) : (
              <ol className="mt-4 space-y-3">
                {result.gaps.map((g, i) => (
                  <li
                    key={`${g.area}-${i}`}
                    className="rounded-2xl border border-border bg-surface p-5 shadow-resting"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {g.area}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">{g.gap}</p>
                    <p className="mt-1.5 flex gap-2 text-sm text-muted-foreground">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verified" />
                      {g.fix}
                    </p>
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-10 border-2 border-verified p-5 sm:p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-verified">// Next step</p>
              <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight">
                Add the home you already rent out
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                One short page. RoostNI then shows what is recorded and what is missing, with your
                own dates, and reminds you when something is due. The home stays private and is
                never advertised unless you choose to. {user ? "" : "See what it involves before you create an account. "}
                {BILLING_NO_CARD}
              </p>
              <div className="mt-4">{nextStepCta("audit_result_next_step")}</div>
            </div>

            <div className="mt-6 rounded-3xl border border-border bg-surface-muted/60 p-6 shadow-resting sm:p-8">
              {emailState === "sent" || emailState === "saved" ? (
                <div>
                  <p className="inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
                    <CheckCircle2 className="h-5 w-5 text-verified" />
                    {emailState === "sent" ? `Sent to ${email.trim()}` : "Result saved"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {emailState === "sent"
                      ? "One email with this result is on its way. Check your junk folder if it has not arrived in a few minutes."
                      : "Your result is saved, but the email could not be sent just now. Your result is still on this page."}{" "}
                    {updates
                      ? "You also asked for occasional landlord updates."
                      : "You will not get anything else from us."}
                  </p>
                </div>
              ) : (
                <form onSubmit={onEmail}>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    Email me this result
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Optional. Your result is already above and stays on this page.
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-medium text-foreground">Email</span>
                      <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="h-11 w-full rounded-2xl border border-border bg-surface pl-9 pr-3 text-sm text-foreground outline-none transition focus:border-verified"
                        />
                      </div>
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-foreground">
                        Name <span className="text-muted-foreground">(optional)</span>
                      </span>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="First name is fine"
                        className="mt-1.5 h-11 w-full rounded-2xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-verified"
                      />
                    </label>
                  </div>
                  <div className="mt-4">
                    <span className="text-xs font-medium text-foreground">
                      How many homes do you rent out?{" "}
                      <span className="text-muted-foreground">(optional)</span>
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {PROPERTY_COUNT_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={propertyCount === opt}
                          onClick={() => setPropertyCount(propertyCount === opt ? "" : opt)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                            propertyCount === opt
                              ? "border-verified bg-verified-soft/60 text-foreground"
                              : "border-border bg-surface text-muted-foreground hover:bg-secondary"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="mt-5 text-sm text-foreground">
                    We will send <strong>one email</strong> with this result to the address you
                    give, and keep the address with your result. We will not send you anything
                    else unless you tick the box below.
                  </p>
                  <label className="mt-3 flex items-start gap-3 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={updates}
                      onChange={(e) => setUpdates(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-verified)]"
                    />
                    <span>
                      Also send me occasional updates for Northern Ireland landlords, such as
                      changes to the rules. You can unsubscribe at any time.
                    </span>
                  </label>
                  <button
                    type="submit"
                    disabled={emailState === "sending"}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-6 py-3 font-display text-sm font-semibold text-[var(--color-primary-foreground)] shadow-raised transition hover:bg-foreground/92 disabled:opacity-60"
                  >
                    {emailState === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Email me this result
                  </button>
                  <p className="mt-3 text-xs text-muted-foreground">
                    How your details are used is set out in the{" "}
                    <Link to="/privacy" className="underline underline-offset-2">Privacy</Link> page.
                  </p>
                </form>
              )}
            </div>

            <h2 className="mt-12 font-display text-xl font-semibold tracking-tight">
              Beyond the paperwork — what else RoostNI does
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Keeping records straight is the main job. If the home falls vacant later, RoostNI
              also handles the letting itself.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: FileSignature,
                  title: "The whole tenancy in one place",
                  body: "Deposit dates, rent record and receipts, repair requests, certificates with expiry reminders, and the notice period worked out for you at the end.",
                },
                {
                  icon: Users,
                  title: "Applications that arrive organised",
                  body: "When you next let the home, applicants apply with a Tenant Passport: their own ID, income and references in one pack, clearly marked as what they provided versus what you still check yourself.",
                },
                {
                  icon: Banknote,
                  title: "Let direct, with no agent",
                  body: "Advertise a vacant home to NI tenants yourself and deal with applicants directly. No commission on rent.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-resting"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-verified-soft/70 text-foreground">
                    <item.icon className="h-4 w-4 text-verified" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{item.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 text-sm">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setTenancyStart("");
                  setAuditId(null);
                  setEmailState("idle");
                  setStage("intro");
                  scrollTop();
                }}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Start again
              </button>
              <Link
                to="/beta"
                className="font-medium text-muted-foreground underline-offset-4 hover:underline"
              >
                What is RoostNI?
              </Link>
            </div>

            <p className="mt-8 text-xs text-muted-foreground">
              This is a self-check based on your own answers. RoostNI doesn't inspect your home,
              verify documents, provide credit scores or give legal advice.
            </p>
          </section>
        ) : null}
      </main>
      <RelatedTools current="/audit" />

      <footer className="border-t border-border/70 py-8">
        <p className="mx-auto w-full max-w-3xl px-4 text-xs text-muted-foreground sm:px-6">
          RoostNI — tenancy admin built for Northern Ireland.
          {" "}<CookieSettingsLink className="underline hover:text-foreground" />
        </p>
        <LegalFooterLinks className="mx-auto mt-2 w-full max-w-3xl px-4 sm:px-6" />
      </footer>
    </div>
  );
}
