import { createFileRoute, Link } from "@tanstack/react-router";
import { OwnerReviewNote, PublicPage } from "@/components/public-page";
import { APPROVED_LINE, BILLING_NO_CARD, FOUNDING_LINES, STATUTORY_NOTE } from "@/lib/plans-copy";
import { STANDARD_PLAN, planSummary } from "@/lib/pricing";
import { BUSINESS_IDENTITY, CONTACT_EMAIL } from "@/lib/site-info";

const TITLE = "Terms of Use | RoostNI";
const DESC =
  "Plain-English terms for using RoostNI in Northern Ireland: what RoostNI is and is not, pricing, the founding offer, and how tenants control their Tenant Passport.";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Terms of Use — RoostNI" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://roostni.co.uk/terms" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://roostni.co.uk/terms" }],
  }),
  component: TermsPage,
});

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-10 text-2xl font-extrabold sm:text-3xl">{children}</h2>;
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 leading-relaxed">{children}</p>;
}
function UL({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

function TermsPage() {
  return (
    <PublicPage>
      <p className="inline-block -rotate-1 border-2 border-verified px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-verified">
        // Terms of use
      </p>
      <h1 className="mt-5 text-4xl font-extrabold leading-[0.95] sm:text-6xl">The terms, in plain English.</h1>
      <OwnerReviewNote />
      <P>
        These terms apply when you use roostni.co.uk. RoostNI is run by {BUSINESS_IDENTITY}. If anything here
        is unclear, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline">{CONTACT_EMAIL}</a>.
      </P>

      <H>What RoostNI is</H>
      <P>
        RoostNI is an online service for private renting in Northern Ireland only. Landlords use it to keep
        tenancy records, track dates, record rent and repairs, and advertise a home direct. Tenants use it to
        build a Tenant Passport and apply for homes.
      </P>

      <H>What RoostNI is not</H>
      <UL
        items={[
          "RoostNI is not a letting agent or an estate agent. It does not act for a landlord or a tenant.",
          "RoostNI is not a vetting, referencing or credit-check agency. It organises the evidence a tenant provides so the landlord can check it directly. Documents on a Tenant Passport are self-certified by the tenant.",
          "RoostNI does not approve or reject anyone. Accepting or declining an applicant is always the landlord's decision.",
          "RoostNI does not give legal advice. Its guides, reminders and documents are general information about renting in Northern Ireland. You remain responsible for meeting your own legal duties. Check current guidance at nidirect.gov.uk or take your own advice.",
          "RoostNI does not hold deposits or rent. Deposits are protected by the landlord in an approved scheme, TDS Northern Ireland or MyDeposits Northern Ireland.",
        ]}
      />

      <H>Your account</H>
      <UL
        items={[
          "Give your real name and an email address you can read. Keep your password to yourself.",
          "Landlords: the records, dates and certificates you enter are your own records. RoostNI does not check them.",
          "Tenants: only upload your own documents. Never upload anyone else's identity or income documents.",
          "Do not use RoostNI to mislead, harass or discriminate against anyone, or to break the law.",
          "You can delete your account at any time in Settings.",
        ]}
      />

      <H>What it costs</H>
      <P>{APPROVED_LINE}</P>
      <P>
        <strong>{BILLING_NO_CARD}</strong>
      </P>
      <UL
        items={[
          `Standard price, once billing starts: ${planSummary(STANDARD_PLAN)} a month.`,
          "A home is counted by its address, not by the number of listings.",
          "Tenants never pay anything: not to apply, not for a Tenant Passport, not for an identity check.",
          STATUTORY_NOTE,
          "You will be shown the price before you confirm adding a home, and emailed before any price change.",
        ]}
      />
      <P>
        More detail is on{" "}
        <Link to="/how-roostni-is-funded" className="font-bold underline">How RoostNI is funded</Link>.
      </P>

      <H>The founding offer</H>
      <UL items={[FOUNDING_LINES.who, FOUNDING_LINES.price, FOUNDING_LINES.freeMonth]} />

      <H>Tenant Passport: the tenant stays in control</H>
      <UL
        items={[
          "A landlord only sees a tenant's Passport when the tenant applies for that landlord's home.",
          "Before a formal application, the landlord sees a summary only. Document files open only after the tenant makes a formal application.",
          "If the tenant withdraws, or the application is declined, the landlord's access ends straight away.",
          "Passport details are never used for marketing or referrals without the tenant's clear permission.",
        ]}
      />
      <P>
        How personal information is handled is set out in the{" "}
        <Link to="/privacy" className="font-bold underline">Privacy notice</Link>.
      </P>

      <H>The service</H>
      <P>
        RoostNI is new and still being improved. We work to keep it available and accurate, but it may
        change, and it may sometimes be unavailable. Keep your own copies of important documents.
      </P>

      <H>Changes and contact</H>
      <P>
        If these terms change in a way that affects you, we will tell you by email or on the site before the
        change applies. These terms are governed by the law of Northern Ireland. To contact RoostNI, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline">{CONTACT_EMAIL}</a>.
      </P>
    </PublicPage>
  );
}
