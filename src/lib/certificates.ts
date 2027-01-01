/** Shared certificate kinds, reminder wording and current-record rules. */

export const CERTIFICATE_KINDS = [
  {
    key: "EPC",
    label: "Energy Performance Certificate",
    hint: "Required before a property is advertised. Valid for 10 years.",
  },
  {
    key: "Gas Safety",
    label: "Gas Safety Record (CP12)",
    hint: "Required annually where there is a gas appliance.",
  },
  {
    key: "Electrical",
    label: "Electrical safety (EICR)",
    // Electrical Safety Standards for Private Tenancies Regulations (NI) 2024, SR 2024/201.
    hint: "Required by law. Inspect and test before a new tenancy starts, and at least every 5 years, or sooner if the report says so. Existing tenancies had until 1 December 2025.",
  },
  {
    key: "Alarms",
    label: "Smoke, heat & carbon monoxide alarms",
    hint: "Smoke and heat alarms must be interlinked. Carbon monoxide alarms do not need to be. Record the date the alarms were last checked.",
  },
  {
    key: "Other",
    label: "Other certificate",
    hint: "Oil tank inspection, boiler service, anything else you keep on file.",
  },
] as const;

export interface CertificateRecord {
  id: string;
  property_id: string;
  kind: string;
  expires_on: string | null;
  created_at: string;
  /** Blank means the whole property; used only to separate gas appliances. */
  appliance_label: string | null;
}

export const CERTIFICATE_LABELS: Record<string, string> = {
  EPC: "Energy Performance Certificate",
  "Gas Safety": "Gas safety record",
  Electrical: "Electrical safety report (EICR)",
  Alarms: "Smoke, heat and carbon monoxide alarm record",
  Other: "Other certificate",
};

export const GAS_CERTIFICATE_WARNING_DAYS = [60, 30, 14, 7, 3, 1, 0] as const;
export const STANDARD_CERTIFICATE_WARNING_DAYS = [30, 14, 7, 3, 1, 0] as const;

export function certificateReminderLabel(kind: string): string {
  return CERTIFICATE_LABELS[kind] ?? kind;
}

export function certificateWarningDays(kind: string): readonly number[] {
  return kind === "Gas Safety" ? GAS_CERTIFICATE_WARNING_DAYS : STANDARD_CERTIFICATE_WARNING_DAYS;
}

/** Certificates warn on their schedule, then weekly after expiry. */
export function shouldWarnForCertificate(kind: string, daysLeft: number): boolean {
  if (daysLeft < 0) return Math.abs(daysLeft) % 7 === 0;
  return certificateWarningDays(kind).includes(daysLeft);
}

function normaliseApplianceLabel(value: string | null): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, "");
}

function groupKey(cert: CertificateRecord): string {
  if (cert.kind === "Other") return `${cert.property_id}|Other|${cert.id}`;
  const appliance = cert.kind === "Gas Safety" ? normaliseApplianceLabel(cert.appliance_label) : "";
  return `${cert.property_id}|${cert.kind}|${appliance}`;
}

/** Newest first, with id as a deterministic tie-breaker. */
function compareNewest(a: CertificateRecord, b: CertificateRecord): number {
  const created = b.created_at.localeCompare(a.created_at);
  return created !== 0 ? created : b.id.localeCompare(a.id);
}

function currentInGroup<T extends CertificateRecord>(group: T[]): T | undefined {
  const dated = group.filter((cert) => Boolean(cert.expires_on));
  if (dated.length > 0) {
    return dated.reduce((current, candidate) => {
      const currentExpiry = current.expires_on;
      const candidateExpiry = candidate.expires_on;
      if (!currentExpiry || !candidateExpiry) return current;
      if (candidateExpiry !== currentExpiry) {
        return candidateExpiry > currentExpiry ? candidate : current;
      }
      return compareNewest(candidate, current) < 0 ? candidate : current;
    });
  }
  return [...group].sort(compareNewest)[0];
}

/**
 * Returns the records that may alert or count as current.
 * Older records remain available to the UI, but are not returned here.
 * "Other" records always stand alone because they may describe unrelated things.
 */
export function currentCertificates<T extends CertificateRecord>(certificates: readonly T[]): T[] {
  const groups = new Map<string, T[]>();
  const current: T[] = [];

  for (const cert of certificates) {
    if (cert.kind === "Other") {
      current.push(cert);
      continue;
    }
    const key = groupKey(cert);
    const group = groups.get(key) ?? [];
    group.push(cert);
    groups.set(key, group);
  }

  for (const group of groups.values()) {
    const selected = currentInGroup(group);
    if (selected) current.push(selected);
  }
  return current;
}

export function currentCertificateIds<T extends CertificateRecord>(certificates: readonly T[]): Set<string> {
  return new Set(currentCertificates(certificates).map((cert) => cert.id));
}

/** Current records first, then previous records, newest first within each group. */
export function orderCertificates<T extends CertificateRecord>(certificates: readonly T[]): T[] {
  const currentIds = currentCertificateIds(certificates);
  return [...certificates].sort((a, b) => {
    const currentDifference = Number(currentIds.has(b.id)) - Number(currentIds.has(a.id));
    return currentDifference !== 0 ? currentDifference : compareNewest(a, b);
  });
}
