import { createFileRoute, Link } from "@tanstack/react-router";
import { OwnerReviewNote, PublicPage } from "@/components/public-page";
import { CookieSettingsLink } from "@/components/cookie-consent";
import { BUSINESS_IDENTITY, CONTACT_EMAIL } from "@/lib/site-info";

const TITLE = "Privacy Notice | RoostNI";
const DESC =
  "What personal information RoostNI holds, why it holds it, who can see a Tenant Passport, what the site records about visits, and how to contact RoostNI.";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Privacy Notice — RoostNI" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://roostni.co.uk/privacy" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://roostni.co.uk/privacy" }],
  }),
  component: PrivacyPage,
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

function PrivacyPage() {
  return (
    <PublicPage>
      <p className="inline-block -rotate-1 border-2 border-verified px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-verified">
        // Privacy notice
      </p>
      <h1 className="mt-5 text-4xl font-extrabold leading-[0.95] sm:text-6xl">What we hold, and why.</h1>
      <OwnerReviewNote />
      <P>
        RoostNI is run by {BUSINESS_IDENTITY}. This notice explains what personal information the site holds
        and what it is used for. Questions or requests:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline">{CONTACT_EMAIL}</a>.
      </P>

      <H>What we hold and why</H>
      <UL
        items={[
          <><strong>Your account:</strong> your name, email address, password (stored in protected form, never readable by us) and whether you are a landlord or a tenant. Used to sign you in, greet you and send you the emails the service needs.</>,
          <><strong>Landlords, your homes and tenancies:</strong> the address, rent and deposit, tenancy dates, deposit scheme details, your landlord registration number, certificates, rent receipts, notices, repair requests and photos, and your tenant's name and contact details if you enter them. Used to keep your records and send your reminders.</>,
          <><strong>Tenants, your Tenant Passport:</strong> identity document and its details, proof of address, income evidence, references or guarantor details, and your applications. Used so you can apply for a home without sending the same documents each time.</>,
          <><strong>Listing alerts:</strong> your email address and search, if you ask to be told about new homes. Every alert email has an unsubscribe link.</>,
          <><strong>Messages you send us:</strong> feedback and emails, so we can reply and fix problems.</>,
        ]}
      />
      <P>
        We do not sell personal information. Tenant Passport details are never used for marketing or
        referrals without the tenant's clear permission.
      </P>

      <H>Tenant Passport: you stay in control</H>
      <UL
        items={[
          "A landlord only sees your Passport when you apply for that landlord's home.",
          "Before a formal application the landlord sees a summary only. Your document files open only after you make a formal application.",
          "Your identity document number is never shown to a landlord.",
          "If you withdraw an application, or it is declined, that landlord's access ends straight away.",
          "You can remove your identity, income and reference files from your Passport at any time.",
        ]}
      />
      <P>
        RoostNI is not a vetting or credit-check agency. It organises the evidence you provide; it does not
        check it with anyone else.
      </P>

      <H>A tenant's details entered by a landlord</H>
      <P>
        A landlord who adds a home that already has a tenant can record that tenant's name, email address
        and phone number. Only that landlord can see them. They are used for the landlord's own records,
        receipts and, if the landlord chooses, an invitation to the tenant.
      </P>

      <H>How long we keep it</H>
      <P>
        We keep your information while you have an account. You can delete your account in Settings, which
        deletes your account and the files you uploaded. To ask for a copy of your information, a
        correction or deletion, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline">{CONTACT_EMAIL}</a>.
      </P>

      <H>Who helps us run RoostNI</H>
      <UL
        items={[
          <>
            <strong>Lovable</strong> hosts the site and its database, file storage and email sending, and
            records basic visit statistics (below). Lovable collects this data for us.{" "}
            <a href="https://lovable.dev/privacy" className="font-bold underline" rel="noopener noreferrer" target="_blank">
              Lovable's privacy policy
            </a>{" "}
            explains how it handles it.
          </>,
          <>
            <strong>PostHog</strong>, an analytics service, is used only if you choose Accept on the cookie
            banner. It then receives the pages you visit, what you click and how you use the page, which can
            include a recording of your visit, along with the campaign link you arrived from. If you are
            signed in it is linked to an account ID, never your email address. It stores cookies and data in
            your browser. Choosing Reject, or withdrawing your choice later, stops it and clears what it
            stored.
          </>,
        ]}
      />

      <H>What the site records about visits</H>
      <P>
        Where we ask first, we record clicks and other actions only after you accept. Elsewhere, we record
        them until you say no. If your browser sends a Global Privacy Control signal, we never record them.
        Your choice is saved in your browser for 6 months after you reject and 12 months after you accept.
      </P>
      <P>
        We count basic visit statistics for every visitor, whatever you choose on our cookie banner: pages
        visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.
      </P>
      <P>
        These statistics are: the pages visited, where visitors came from, their country, browser, operating
        system and device type, how long they stay, how fast pages load, errors, and which buttons and links
        are clicked. They use no cookies, store nothing on your device, do not keep IP addresses and do not
        identify visitors. Detailed data is kept for 90 days and daily summaries for a year.
      </P>

      <H>Cookies and browser storage</H>
      <UL
        items={[
          "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.",
          "When you sign in, your browser stores what is needed to keep you signed in. Signing out removes it.",
          "Your cookie choice is stored in your browser so we do not ask on every page.",
          "A few settings are stored in your browser so the site works as you left it, for example the result of the compliance check.",
          "Analytics cookies and storage from PostHog are only set after you choose Accept.",
        ]}
      />
      <P>
        You can change your choice at any time: <CookieSettingsLink className="font-bold underline" />.
      </P>

      <H>Changes and contact</H>
      <P>
        If this notice changes in a way that affects you, we will say so on the site or by email. See also
        the <Link to="/terms" className="font-bold underline">Terms</Link>. Contact:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline">{CONTACT_EMAIL}</a>.
      </P>
    </PublicPage>
  );
}
