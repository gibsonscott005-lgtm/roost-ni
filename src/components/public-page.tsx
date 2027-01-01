import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LogoMark } from "@/components/logo";
import { CookieSettingsLink } from "@/components/cookie-consent";
import { LegalFooterLinks } from "@/components/site-footer";

/** Plain header and footer shared by the tenanted preview, Terms and Privacy pages. */
export function PublicPage({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <LogoMark />
            <span className="font-display text-xl font-extrabold tracking-tight">
              Roost<span className="text-verified">NI</span>
            </span>
          </Link>
          <nav className="flex items-center gap-4 font-mono text-sm font-bold uppercase">
            <Link to="/help" className="text-muted-foreground hover:text-foreground">Help</Link>
            <Link
              to="/auth"
              search={{ mode: "login" }}
              className="whitespace-nowrap border-2 border-foreground px-3 py-1.5 hover:bg-foreground hover:text-background"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">{children}</main>
      <footer className="border-t-2 border-foreground">
        <div className="mx-auto max-w-3xl space-y-3 px-4 py-8 sm:px-6">
          <LegalFooterLinks />
          <p className="text-xs text-muted-foreground">
            RoostNI provides general information, not legal advice. Check current guidance at nidirect.gov.uk.{" "}
            <CookieSettingsLink className="underline hover:text-foreground" />
          </p>
        </div>
      </footer>
    </div>
  );
}

export function OwnerReviewNote() {
  return (
    <p className="mt-6 border-2 border-amber-400 bg-amber-100 p-4 text-sm font-semibold text-amber-950">
      Draft for owner review. This page was written in plain English to describe how RoostNI works today. It
      has not yet been reviewed by a solicitor.
    </p>
  );
}
