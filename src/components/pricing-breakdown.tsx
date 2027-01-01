import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Info, ReceiptText } from "lucide-react";
import { getBillingSnapshot, type BillingSnapshot } from "@/lib/pricing.functions";
import {
  DEFAULT_BILLING_CONFIG,
  FOUNDING_PLAN,
  STANDARD_PLAN,
  formatGBP,
  monthlyPence,
  paymentsActive,
  planSummary,
} from "@/lib/pricing";
import { BILLING_NO_CARD, FOUNDING_LINES, SHORT_LINES, STANDARD_LINES } from "@/lib/plans-copy";

const FALLBACK: BillingSnapshot = { config: DEFAULT_BILLING_CONFIG, propertyCount: 0, founding: "full" };

/** Reads billing config and the landlord's home count. Never charges anything. */
export function useBillingSnapshot(enabled = true) {
  const fetchSnapshot = useServerFn(getBillingSnapshot);
  const query = useQuery({
    enabled,
    queryKey: ["billing-snapshot"],
    staleTime: 60_000,
    queryFn: () => fetchSnapshot(),
  });
  const snapshot = query.data ?? FALLBACK;
  return { ...query, snapshot, active: paymentsActive(snapshot.config) };
}

export function SimulatedBillingNotice({ className = "" }: { className?: string }) {
  return (
    <p
      className={`flex items-start gap-2 rounded-xl border border-amber-300/70 bg-amber-50 px-3 py-2 text-xs text-amber-900 ${className}`}
    >
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>
        <strong className="font-semibold">{BILLING_NO_CARD}</strong> Every tool keeps working and
        nothing is restricted.
      </span>
    </p>
  );
}

function Row({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-sm">
        {label}
        {note ? <span className="mt-0.5 block text-xs text-muted-foreground">{note}</span> : null}
      </span>
      <span className="shrink-0 text-sm font-semibold tabular-nums">{value}</span>
    </div>
  );
}

/** Founding status for the signed-in landlord: place held, the founding price, and the free-month state. */
export function FoundingStatusCard({ className = "" }: { className?: string }) {
  const { snapshot, active, isPending, isError } = useBillingSnapshot();
  if (isPending || isError) return null;
  const founding = snapshot.founding !== "full";
  return (
    <section
      aria-label="Founding status"
      className={`rounded-sm border p-4 sm:p-5 ${founding ? "border-verified/40 bg-verified-soft/40" : "border-border bg-surface"} ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-verified">
        {founding ? "Founding landlord" : "Standard price"}
      </p>
      <p className="mt-1 font-display text-base font-semibold tracking-tight">
        {founding ? FOUNDING_LINES.held : "Founding places are full."}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {founding ? `${FOUNDING_LINES.oneHome} ${FOUNDING_LINES.freeMonth}` : FOUNDING_LINES.full}
      </p>
      {founding ? <p className="mt-1 text-xs text-muted-foreground">{FOUNDING_LINES.moreHomes}</p> : null}
      {active ? null : <p className="mt-2 text-xs font-semibold text-foreground">{BILLING_NO_CARD}</p>}
    </section>
  );
}

/** Preview of the monthly price for the landlord's homes. Informational while billing is off. */
export function PricingBreakdown({
  title = "Pricing preview",
  className = "",
  adding = 0,
}: {
  title?: string;
  itemKeys?: string[];
  showCompletionFee?: boolean;
  className?: string;
  /** Homes about to be added (the add-home form passes 1), so the price is shown before saving. */
  adding?: number;
}) {
  const { snapshot, active, isPending } = useBillingSnapshot();
  const homes = snapshot.propertyCount;
  const priced = homes + adding;
  const founding = !isPending && snapshot.founding !== "full";

  return (
    <section className={`rounded-3xl border border-border bg-surface p-5 ${className}`}>
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface-muted">
          <ReceiptText className="h-4 w-4 text-foreground" />
        </span>
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isPending
              ? "Counting your homes…"
              : adding > 0
                ? `${homes} ${homes === 1 ? "home" : "homes"} on your account now, ${priced} with this one`
                : `${homes} ${homes === 1 ? "home" : "homes"} on your account`}
          </p>
        </div>
      </div>

      <div className="mt-3 divide-y divide-border/70">
        {founding ? (
          <Row
            label="Founding landlord monthly price"
            note={`${snapshot.founding === "founding" ? FOUNDING_LINES.held : "A founding place is open to you when you add this home."} ${priced <= 1 ? FOUNDING_LINES.oneHome : FOUNDING_LINES.price} ${FOUNDING_LINES.freeMonth}`}
            value={formatGBP(monthlyPence(priced, FOUNDING_PLAN))}
          />
        ) : null}
        <Row
          label={founding ? "Standard monthly price, for comparison" : "Standard monthly price"}
          note={
            founding
              ? `${priced <= 1 ? STANDARD_LINES.oneHome : `${planSummary(STANDARD_PLAN)}.`} You pay the founding price instead.`
              : `${isPending ? "" : "Founding places are full. "}${priced <= 1 ? STANDARD_LINES.oneHome : `${planSummary(STANDARD_PLAN)}.`} Every tool is included.`
          }
          value={formatGBP(monthlyPence(priced, STANDARD_PLAN))}
        />
        <Row label="Tenants" note={SHORT_LINES.noCommission} value={SHORT_LINES.tenantsNeverPay} />
      </div>

      {priced <= 1 ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {founding ? FOUNDING_LINES.moreHomes : STANDARD_LINES.moreHomes}
        </p>
      ) : null}
      {active ? null : <SimulatedBillingNotice className="mt-3" />}
    </section>
  );
}
