import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PublicPage } from "@/components/public-page";
import { posthog } from "@/integrations/posthog/client";
import { BILLING_NO_CARD, FOUNDING_LINES, SHORT_LINES, STATUTORY_NOTE } from "@/lib/plans-copy";
import { TENANTED_NEXT } from "@/lib/site-info";

const TITLE = "Add a Home You Already Rent Out in Northern Ireland | RoostNI";
const DESC =
  "Already have a tenant and no agent? See what adding your home to RoostNI involves, what you need to hand and what can wait. The home stays private. Billing is not switched on yet.";

export const Route = createFileRoute("/tenanted")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Add a home you already rent out — RoostNI" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://roostni.co.uk/tenanted" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://roostni.co.uk/tenanted" }],
  }),
  component: TenantedPage,
});

const NEED_NOW = [
  "The address and postcode of the home",
  "The monthly rent",
  "The deposit amount",
  "Your tenant's name",
  "The tenancy start date, if you know it",
];

const ADD_LATER = [
  "Your NI Landlord Registration Number. It is not the first step and it is not needed to add the home.",
  "The deposit scheme and reference",
  "Your tenant's email address",
  "Safety certificates: EPC, gas safety, electrical and alarms",
];

const AFTER = [
  "A short checklist shows what you have recorded and what is still missing: Tenancy Information Notice, deposit protection, certificates and landlord registration.",
  "You record what you have, with the dates from your own paperwork. RoostNI does not invent deadlines for a tenancy that began before you joined.",
  "From then on RoostNI keeps rent records, cash receipts and repair requests in one place, and reminds you when a certificate is due to expire.",
];

function Cta({ source }: { source: string }) {
  return (
    <Link
      to="/auth"
      search={{ role: "landlord", next: TENANTED_NEXT }}
      onClick={() => posthog.capture("move_tenanted_home_clicked", { source })}
      className="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-verified bg-verified px-6 py-3 font-display text-base font-extrabold text-verified-foreground transition hover:-translate-y-0.5"
    >
      Add my tenanted home <ArrowRight className="h-5 w-5" />
    </Link>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 border-2 border-border p-3">
          <span aria-hidden className="font-display font-extrabold text-verified">+</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function TenantedPage() {
  return (
    <PublicPage>
      <p className="inline-block -rotate-1 border-2 border-verified px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-verified">
        // Already have a tenant?
      </p>
      <h1 className="mt-5 text-4xl font-extrabold leading-[0.95] sm:text-6xl">
        Add the home you already rent out.
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        For Northern Ireland landlords who manage one home themselves, with no agent. It is one short page,
        not a wizard, and takes about five minutes.
      </p>
      <div className="mt-6">
        <Cta source="tenanted_page_top" />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{BILLING_NO_CARD}</p>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Your home stays private</h2>
        <p className="mt-4 leading-relaxed">
          A home that already has a tenant is never advertised and never appears in the public listings. It
          is only advertised if you choose to advertise it later, for example when the tenancy ends.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">What you will need</h2>
        <List items={NEED_NOW} />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">What you can add later</h2>
        <List items={ADD_LATER} />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">What happens after you add it</h2>
        <ol className="mt-4 space-y-2">
          {AFTER.map((step, i) => (
            <li key={step} className="flex gap-4 border-2 border-foreground p-4">
              <span className="font-display text-2xl font-extrabold text-verified">{i + 1}</span>
              <span className="self-center">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 border-2 border-verified p-5 sm:p-6">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-verified">// {FOUNDING_LINES.open}</p>
        <p className="mt-3 text-lg font-extrabold leading-snug">{FOUNDING_LINES.who}</p>
        <p className="mt-2 font-bold leading-relaxed">{FOUNDING_LINES.oneHome}</p>
        <p className="mt-2 leading-relaxed">{FOUNDING_LINES.freeMonth}</p>
        <p className="mt-3 font-bold">{BILLING_NO_CARD}</p>
        <p className="mt-2 text-sm text-muted-foreground">{FOUNDING_LINES.moreHomes}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {SHORT_LINES.noCommissionSentence} {STATUTORY_NOTE}{" "}
          <Link to="/how-roostni-is-funded" className="underline underline-offset-2">How RoostNI is funded</Link>
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Ready?</h2>
        <p className="mt-4 leading-relaxed">
          Create your account, confirm your email with the code we send you, then add your home.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Cta source="tenanted_page_bottom" />
          <Link
            to="/audit"
            className="inline-flex min-h-12 items-center justify-center border-2 border-foreground px-6 py-3 font-display text-base font-extrabold transition hover:bg-foreground hover:text-background"
          >
            Check my compliance first
          </Link>
        </div>
      </section>
    </PublicPage>
  );
}
