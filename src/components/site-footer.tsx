import { Link } from "@tanstack/react-router";
import { BUSINESS_IDENTITY, CONTACT_EMAIL } from "@/lib/site-info";

/** Terms, Privacy, business identity and a contact email that works without signing in. */
export function LegalFooterLinks({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-muted-foreground ${className}`}>
      {BUSINESS_IDENTITY} ·{" "}
      <Link to="/terms" className="underline underline-offset-2 hover:text-foreground">Terms</Link> ·{" "}
      <Link to="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy</Link> ·{" "}
      Contact:{" "}
      <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-foreground">
        {CONTACT_EMAIL}
      </a>
    </p>
  );
}
