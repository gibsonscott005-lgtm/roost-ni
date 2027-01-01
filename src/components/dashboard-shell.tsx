import { cleanName, welcomeWord } from "@/lib/display-name";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LogoMark } from "@/components/logo";
import {
  Inbox,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  Plus,
  IdCard,
  Settings,
  Shield,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "@/hooks/use-auth";
import type { User } from "@supabase/supabase-js";
import { NotificationsBell } from "@/components/notifications-bell";
import { BetaBanner } from "@/components/beta-feedback";

export type DashboardKey = "properties" | "add" | "applications" | "passport" | "settings" | "admin";

interface Props {
  user: User | null;
  profile: Profile | null;
  activeKey: DashboardKey;
  listingsCount?: number;
  applicationsCount?: number;
  onSelectTab?: (key: "properties" | "add") => void;
  children: React.ReactNode;
}

export function DashboardShell({
  user,
  profile,
  activeKey,
  listingsCount,
  applicationsCount,
  onSelectTab,
  children,
}: Props) {
  const navigate = useNavigate();
  const isLandlord = profile?.account_type === "landlord";
  const isAdmin = profile?.account_type === "admin";
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  // Defensive native-navigation fallback: if router click handling is
  // ever swallowed by a parent (preventDefault, overlay, etc.) we still
  // navigate via the browser.
  const goDashboard = (e: React.MouseEvent) => {
    e.stopPropagation();
    // allow cmd/ctrl/middle-click default behaviour
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || (e as React.MouseEvent).button === 1) return;
    e.preventDefault();
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b-2 border-border bg-surface/85 backdrop-blur supports-[backdrop-filter]:bg-surface/70">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <a
            href="/dashboard"
            onClick={goDashboard}
            style={{ cursor: "pointer", pointerEvents: "auto" }}
            className="flex min-w-0 items-center gap-2"
          >
            <LogoMark />
            <span className="truncate font-display text-sm font-semibold tracking-tight sm:text-base">
              Roost<span className="text-verified">NI</span>
            </span>
            {profile ? (
              <span
                role="link"
                tabIndex={0}
                onClick={goDashboard}
                title={user?.email ?? undefined}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") goDashboard(e as unknown as React.MouseEvent);
                }}
                style={{ cursor: "pointer", pointerEvents: "auto" }}
                className="ml-2 hidden rounded-full border border-border bg-surface-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground transition hover:bg-secondary sm:inline"
              >
                {profile.account_type}
              </span>
            ) : null}
          </a>
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href="/dashboard"
              onClick={goDashboard}
              style={{ cursor: "pointer", pointerEvents: "auto" }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-foreground px-2.5 py-1.5 text-xs font-medium text-[var(--color-primary-foreground)] transition hover:bg-foreground/90 sm:px-3"
              aria-label="Dashboard"
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Dashboard</span>
            </a>
            <Link
              to="/listings"
              className="hidden shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-secondary sm:inline"
            >
              Browse properties
            </Link>
            <NotificationsBell userId={user?.id} />
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-secondary sm:px-3"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="mb-4">
            <p className="inline-block -rotate-2 border-2 border-background bg-verified px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest text-verified-foreground shadow-raised">
              // {welcomeWord(user?.created_at)}
            </p>
            <p className="mt-3 truncate font-display text-xl font-extrabold tracking-tight">
              {cleanName(profile?.full_name) || "Your RoostNI account"}
            </p>
          </div>
          {isLandlord ? (
            <nav className="flex gap-2 overflow-x-auto border-2 border-border bg-surface p-2 shadow-raised lg:flex-col lg:overflow-visible">
              <NavButton
                active={activeKey === "properties"}
                onClick={() =>
                  activeKey === "applications"
                    ? navigate({ to: "/dashboard" })
                    : onSelectTab?.("properties")
                }
                icon={LayoutGrid}
                label="My properties"
                badge={listingsCount}
              />
              <NavButton
                active={activeKey === "add"}
                onClick={() =>
                  activeKey === "applications"
                    ? navigate({ to: "/dashboard" })
                    : onSelectTab?.("add")
                }
                icon={Plus}
                label="Add new property"
              />
              <NavLink
                to="/dashboard/applications"
                active={activeKey === "applications"}
                icon={Inbox}
                label="Received passports"
                badge={applicationsCount}
              />
              <NavLink
                to="/dashboard/settings"
                active={activeKey === "settings"}
                icon={Settings}
                label="Notifications"
              />
              {isAdmin ? (
                <NavLink
                  to="/dashboard/admin"
                  active={activeKey === "admin"}
                  icon={Shield}
                  label="Command centre"
                />
              ) : null}
              <NavLink to="/help" active={false} icon={LifeBuoy} label="Help & FAQ" />
            </nav>
          ) : (
            <nav className="flex gap-2 overflow-x-auto border-2 border-border bg-surface p-2 shadow-raised lg:flex-col lg:overflow-visible">
              <TenantNavLink
                to="/dashboard"
                active={pathname === "/dashboard"}
                icon={LayoutGrid}
                label="Overview"
              />
              <TenantNavLink
                to="/dashboard/passport"
                active={pathname.startsWith("/dashboard/passport")}
                icon={IdCard}
                label="My Passport"
              />
              <TenantNavLink
                to="/dashboard/settings"
                active={pathname.startsWith("/dashboard/settings")}
                icon={Settings}
                label="Notifications"
              />
              {isAdmin ? (
                <TenantNavLink
                  to="/dashboard/admin"
                  active={pathname.startsWith("/dashboard/admin")}
                  icon={Shield}
                  label="Command centre"
                />
              ) : null}
              <TenantNavLink to="/help" active={false} icon={LifeBuoy} label="Help & FAQ" />
            </nav>
          )}
        </aside>

        <section>
          <BetaBanner />
          {children}
        </section>
      </main>
    </div>
  );
}

function NavButton({
  active,
  onClick,
  icon: Icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={itemCx(active)}
    >
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {label}
      </span>
      {typeof badge === "number" ? <Badge value={badge} /> : null}
    </button>
  );
}

function NavLink({
  to,
  active,
  icon: Icon,
  label,
  badge,
}: {
  to: "/dashboard/applications" | "/dashboard/settings" | "/dashboard/admin" | "/help";
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  badge?: number;
}) {
  return (
    <Link to={to} className={itemCx(active)}>
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {label}
      </span>
      {typeof badge === "number" ? <Badge value={badge} /> : null}
    </Link>
  );
}

function TenantNavLink({
  to,
  active,
  icon: Icon,
  label,
}: {
  to: "/dashboard" | "/dashboard/passport" | "/dashboard/settings" | "/dashboard/admin" | "/help";
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link to={to} className={itemCx(active)}>
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {label}
      </span>
    </Link>
  );
}

function Badge({ value }: { value: number }) {
  return (
    <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
      {value}
    </span>
  );
}

function itemCx(active: boolean) {
  return `flex w-auto shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-sm px-3 py-2.5 text-sm transition lg:w-full ${
    active
      ? "bg-verified font-bold text-verified-foreground"
      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
  }`;
}