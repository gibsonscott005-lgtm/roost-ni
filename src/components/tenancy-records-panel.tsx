import { TenantInviteCard } from "@/components/tenant-invite-card";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";
import { TENANCY_RECORD_EMBED, withTenancyRecord } from "@/lib/tenancy-record";
import {
  COMPLETION_TARGET_DAYS,
  catchUpItems,
  completionTargetDate,
  daysSinceAdded,
  tenancyChecklist,
} from "@/lib/tenancy-completeness";
import { certificateState, usePropertyCertificates } from "@/components/property-certificates";
import { CERTIFICATE_KINDS, currentCertificates } from "@/lib/certificates";

const FIELD_LABELS: Record<string, string> = {
  tenancy_start_date: "Tenancy start date",
  monthly_rent: "Rent amount",
  rent_frequency: "Rent frequency",
  deposit: "Deposit amount",
  deposit_received_at: "Date deposit received",
  deposit_scheme: "Deposit scheme",
  deposit_protected_at: "Date deposit protected",
  existing_tenant_name: "Tenant names",
  existing_tenant_email: "Tenant email",
  tenant_phone: "Tenant phone",
  tin_given_at: "Date Tenancy Information Notice given",
  ni_landlord_reg_number: "Landlord registration number",
};
const DATE_FIELDS = new Set(["tenancy_start_date", "deposit_received_at", "deposit_protected_at", "tin_given_at"]);
const MONEY_FIELDS = new Set(["monthly_rent", "deposit"]);

function showValue(key: string, v: string): string {
  if (DATE_FIELDS.has(key)) return new Date(`${v.slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB");
  if (MONEY_FIELDS.has(key)) return `£${Number(v).toLocaleString()}`;
  return v;
}

const SCHEMES = ["TDS Northern Ireland", "MyDeposits Northern Ireland"];

interface Row {
  id: string;
  listing_id: string;
  tenant_id: string | null;
  tenancy_start_date: string | null;
  rent_frequency: string | null;
  deposit_received_at: string | null;
  deposit_scheme: string | null;
  deposit_protected_at: string | null;
  tenant_phone: string | null;
  tin_given_at: string | null;
  listing: {
    created_at: string;
    monthly_rent: number | null;
    deposit: number | null;
    ni_landlord_reg_number: string | null;
    existing_tenant_name: string | null;
    existing_tenant_email: string | null;
    landlord_id?: string;
  } | null;
}

/** Records checklist for a tenancy that began before RoostNI. Never blocks any tool. */
export function TenancyRecordsPanel({ shareId }: { shareId: string }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["tenancy-records", shareId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("passport_shares")
        .select(
          `id, listing_id, tenant_id, tenancy_start_date, rent_frequency, deposit_received_at, deposit_scheme, deposit_protected_at, tenant_phone, tin_given_at, listing:property_listings!listing_id(created_at, monthly_rent, deposit, ni_landlord_reg_number, landlord_id, ${TENANCY_RECORD_EMBED})`,
        )
        .eq("id", shareId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const d = data as unknown as { listing: Record<string, unknown> | null };
      return { ...d, listing: withTenancyRecord(d.listing) } as unknown as Row | null;
    },
  });
  const row = q.data;
  const [form, setForm] = useState<Record<string, string>>({});
  // What was already saved (from the add-home form or an earlier visit). These
  // are summarised, not asked again, unless the landlord chooses to edit them.
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [editAll, setEditAll] = useState(false);
  const [openGuide, setOpenGuide] = useState<string | null>(null);
  const certs = usePropertyCertificates(row?.listing_id ?? null);

  useEffect(() => {
    if (!row) return;
    const l = row.listing;
    const next = {
      tenancy_start_date: row.tenancy_start_date ?? "",
      rent_frequency: row.rent_frequency ?? "",
      deposit_received_at: row.deposit_received_at ?? "",
      deposit_scheme: row.deposit_scheme ?? "",
      deposit_protected_at: row.deposit_protected_at?.slice(0, 10) ?? "",
      tenant_phone: row.tenant_phone ?? "",
      tin_given_at: row.tin_given_at ?? "",
      monthly_rent: l?.monthly_rent != null ? String(l.monthly_rent) : "",
      deposit: l?.deposit != null ? String(l.deposit) : "",
      ni_landlord_reg_number: l?.ni_landlord_reg_number && l.ni_landlord_reg_number !== "Pending" ? l.ni_landlord_reg_number : "",
      existing_tenant_name: l?.existing_tenant_name ?? "",
      existing_tenant_email: l?.existing_tenant_email ?? "",
    };
    setForm(next);
    setSaved(next);
  }, [row]);

  const save = useMutation({
    mutationFn: async () => {
      if (!row) return;
      const n = (v: string) => (v.trim() === "" ? null : v.trim());
      const { error: e1 } = await supabase
        .from("passport_shares")
        .update({
          tenancy_start_date: n(form.tenancy_start_date ?? ""),
          rent_frequency: n(form.rent_frequency ?? ""),
          deposit_received_at: n(form.deposit_received_at ?? ""),
          deposit_scheme: n(form.deposit_scheme ?? ""),
          deposit_protected_at: n(form.deposit_protected_at ?? ""),
          tenant_phone: n(form.tenant_phone ?? ""),
          tin_given_at: n(form.tin_given_at ?? ""),
        } as never)
        .eq("id", row.id);
      if (e1) throw e1;
      const rent = Number(form.monthly_rent);
      const dep = form.deposit?.trim() ? Number(form.deposit) : null;
      if (dep !== null && rent > 0 && dep > rent) {
        throw new Error("The deposit is more than one month's rent. Please check the amount.");
      }
      const { error: e2 } = await supabase
        .from("property_listings")
        .update({
          ...(rent > 0 ? { monthly_rent: rent } : {}),
          ...(dep !== null ? { deposit: dep } : {}),
          ni_landlord_reg_number: n(form.ni_landlord_reg_number ?? "") ?? "Pending",
        } as never)
        .eq("id", row.listing_id);
      if (e2) throw e2;
      const { error: e3 } = await supabase
        .from("property_tenancy_records")
        .upsert(
          {
            listing_id: row.listing_id,
            landlord_id: row.listing?.landlord_id,
            existing_tenant_name: n(form.existing_tenant_name ?? ""),
            existing_tenant_email: n(form.existing_tenant_email ?? ""),
          } as never,
          { onConflict: "listing_id" },
        );
      if (e3) throw e3;
    },
    onSuccess: () => {
      toast.success("Records saved");
      qc.invalidateQueries({ queryKey: ["tenancy-records", shareId] });
      qc.invalidateQueries({ queryKey: ["tenancy", shareId] });
    },
    onError: (e: unknown) =>
      toast.error("Could not save", { description: e instanceof Error ? e.message : "Please try again" }),
  });

  if (!row) return null;
  const list = tenancyChecklist({
    tenancy_start_date: form.tenancy_start_date || null,
    monthly_rent: Number(form.monthly_rent) || null,
    rent_frequency: form.rent_frequency || null,
    deposit: form.deposit ? Number(form.deposit) : null,
    deposit_received_at: form.deposit_received_at || null,
    deposit_scheme: form.deposit_scheme || null,
    deposit_protected_at: form.deposit_protected_at || null,
    tenant_name: form.existing_tenant_name || null,
    tenant_email: form.existing_tenant_email || null,
    tenant_phone: form.tenant_phone || null,
    tin_given_at: form.tin_given_at || null,
    ni_landlord_reg_number: form.ni_landlord_reg_number || null,
  });
  const done = list.filter((i) => i.done).length;
  const complete = done === list.length;
  const day = row.listing ? daysSinceAdded(row.listing.created_at) : 0;
  const daysLeft = Math.max(0, COMPLETION_TARGET_DAYS - day);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const input = "mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm";
  const alreadySaved = (k: string) => (saved[k] ?? "").trim() !== "";
  const field = (k: string, label: string, type = "text", extra?: React.ReactNode) =>
    !editAll && alreadySaved(k) ? null : (
      <label key={k} className="block text-xs font-medium">
        {label}
        {extra ?? <input id={`rec-${k}`} type={type} className={input} value={form[k] ?? ""} onChange={set(k)} />}
      </label>
    );
  const savedKeys = Object.keys(FIELD_LABELS).filter(alreadySaved);
  const openField = (k: string) => {
    setEditAll(true);
    setTimeout(() => {
      const el = document.getElementById(`rec-${k}`);
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      el?.focus();
    }, 50);
  };

  const catchUp = catchUpItems({
    tenancy_start_date: saved["tenancy_start_date"] || null,
    monthly_rent: Number(saved["monthly_rent"]) || null,
    rent_frequency: saved["rent_frequency"] || null,
    deposit: saved["deposit"] ? Number(saved["deposit"]) : null,
    deposit_received_at: saved["deposit_received_at"] || null,
    deposit_scheme: saved["deposit_scheme"] || null,
    deposit_protected_at: saved["deposit_protected_at"] || null,
    tenant_name: saved["existing_tenant_name"] || null,
    tenant_email: saved["existing_tenant_email"] || null,
    tenant_phone: saved["tenant_phone"] || null,
    tin_given_at: saved["tin_given_at"] || null,
    ni_landlord_reg_number: saved["ni_landlord_reg_number"] || null,
  });
  const currentCerts = currentCertificates(certs.data ?? []);
  const certLines = CERTIFICATE_KINDS.filter((k) => k.key !== "Other").map((k) => {
    const mine = currentCerts.filter((c) => c.kind === k.key);
    if (mine.length === 0) return { label: k.label, text: "No record", ok: false };
    const worst = mine
      .map((c) => ({ c, st: certificateState(c.expires_on) }))
      .sort((a, b) => (a.st.days ?? 99999) - (b.st.days ?? 99999))[0]!;
    const date = worst.c.expires_on
      ? new Date(`${worst.c.expires_on}T00:00:00`).toLocaleDateString("en-GB")
      : null;
    return {
      label: k.label,
      text: !date ? "On file, no expiry date recorded" : worst.st.state === "expired" ? `Expired on ${date}` : `Expires on ${date}`,
      ok: worst.st.state !== "expired",
    };
  });
  const certsMissing = certLines.filter((c) => c.text === "No record").length;
  const chip = (ok: boolean) =>
    `shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${ok ? "bg-verified-soft text-verified" : "bg-amber-100 text-amber-800"}`;

  return (
    <section className="rounded-sm border border-border bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">Catch up your tenancy records</h2>
        <span className="text-sm font-semibold">
          {done} of {list.length} done
        </span>
      </div>
      <Progress value={(done / list.length) * 100} className="mt-3 h-2" />
      <p className="mt-2 text-xs text-muted-foreground">
        {complete
          ? "All records in place. RoostNI will stop reminding you."
          : `RoostNI helps you stay on top of your legal duties. Aim to finish ${row.listing ? `by ${completionTargetDate(row.listing.created_at)}` : `within ${COMPLETION_TARGET_DAYS} days`}${daysLeft > 0 ? ` (${daysLeft} ${daysLeft === 1 ? "day" : "days"} left)` : ""}. This is RoostNI's target, not a legal deadline, and every tool stays open while you finish.`}
      </p>
      <ul className="mt-4 grid gap-3" aria-label="Catch-up checklist">
        {catchUp.map((item) => (
          <li key={item.key} className="rounded-sm border border-border p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
              </div>
              <span className={chip(item.status === "recorded")}>
                {item.status === "recorded" ? "Recorded" : "Record missing"}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => openField(item.field)}
                className="rounded-full border border-border px-3 py-1 font-semibold hover:bg-surface-muted"
              >
                {item.status === "recorded" ? "Change" : "Record what you have"}
              </button>
              <button
                type="button"
                onClick={() => setOpenGuide(openGuide === item.key ? null : item.key)}
                className="font-medium underline underline-offset-2"
                aria-expanded={openGuide === item.key}
              >
                What is this?
              </button>
            </div>
            {openGuide === item.key ? (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.guidance}</p>
            ) : null}
          </li>
        ))}
        <li className="rounded-sm border border-border p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="text-sm font-semibold">Safety certificates</p>
            <span className={chip(certsMissing === 0 && certLines.every((c) => c.ok))}>
              {certs.isLoading ? "Checking" : certsMissing > 0 ? "Record missing" : certLines.every((c) => c.ok) ? "Recorded" : "Expired"}
            </span>
          </div>
          <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
            {certLines.map((c) => (
              <li key={c.label}>
                {c.label}: <span className={c.ok ? "" : "font-semibold text-foreground"}>{c.text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">
            Add each certificate with its expiry date in the Documents tab below. Expiry dates come from the
            certificates you enter.
          </p>
        </li>
      </ul>

      {savedKeys.length > 0 && !editAll ? (
        <div className="mt-4 rounded-sm bg-surface-muted p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold">Already recorded. You will not be asked again.</p>
            <button type="button" onClick={() => setEditAll(true)} className="text-xs font-semibold underline underline-offset-2">
              Edit
            </button>
          </div>
          <dl className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
            {savedKeys.map((k) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{FIELD_LABELS[k]}</dt>
                <dd className="truncate font-medium">{showValue(k, saved[k] ?? "")}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {!editAll && complete ? null : (
        <p className="mt-4 text-xs font-semibold">{editAll ? "All records" : "Still to record"}</p>
      )}
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {field("tenancy_start_date", "Tenancy start date", "date")}
        {field("monthly_rent", "Rent amount (£)", "number")}
        {field(
          "rent_frequency",
          "Rent frequency",
          "",
          <select id="rec-rent_frequency" className={input} value={form.rent_frequency ?? ""} onChange={set("rent_frequency")}>
            <option value="">Choose…</option>
            <option value="weekly">Weekly</option>
            <option value="fortnightly">Fortnightly</option>
            <option value="monthly">Monthly</option>
          </select>,
        )}
        {field("deposit", "Deposit amount (£)", "number")}
        {field("deposit_received_at", "Date deposit received", "date")}
        {field(
          "deposit_scheme",
          "Deposit scheme",
          "",
          <select id="rec-deposit_scheme" className={input} value={form.deposit_scheme ?? ""} onChange={set("deposit_scheme")}>
            <option value="">Choose…</option>
            {SCHEMES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>,
        )}
        {field("deposit_protected_at", "Date deposit protected", "date")}
        {field("existing_tenant_name", "Tenant names")}
        {field("existing_tenant_email", "Tenant email", "email")}
        {field("tenant_phone", "Tenant phone", "tel")}
        {field("tin_given_at", "Date Tenancy Information Notice given", "date")}
        {field("ni_landlord_reg_number", "Landlord registration number")}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Rent frequency is for your records. The rent ledger still works month by month. These dates are your own
        records: RoostNI does not check them, and it does not start a countdown or call anything overdue from a
        date that has already passed.
      </p>
      <button
        type="button"
        onClick={() => save.mutate()}
        disabled={save.isPending}
        className="mt-4 inline-flex items-center rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background disabled:opacity-60"
      >
        {save.isPending ? "Saving…" : "Save records"}
      </button>
      <TenantInviteCard shareId={row.id} listingId={row.listing_id} landlordId={row.listing?.landlord_id} defaultEmail={row.listing?.existing_tenant_email} linked={!!row.tenant_id} />
    </section>
  );
}
