/**
 * Founding places: the first landlords to ADD A HOME (tenanted or vacant,
 * advertised or not). Pure helpers so the rule is testable.
 */
import { normaliseAddress } from "./home-count";
import { FOUNDING_LANDLORD_LIMIT } from "./pricing";

export interface FoundingHomeRow {
  landlord_id: string;
  address: string | null;
  created_at: string;
}

/** founding = holds a place; available = no home yet and places remain; full = standard price applies. */
export type FoundingState = "founding" | "available" | "full";

/** Landlord ids in the order they first added a home (rows without an address never count). */
export function foundingOrder(rows: FoundingHomeRow[]): string[] {
  const first = new Map<string, string>();
  for (const r of rows) {
    if (!normaliseAddress(r.address)) continue;
    const seen = first.get(r.landlord_id);
    if (!seen || r.created_at < seen) first.set(r.landlord_id, r.created_at);
  }
  return [...first.entries()].sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)).map(([id]) => id);
}

export function foundingState(
  order: string[],
  landlordId: string,
  limit: number = FOUNDING_LANDLORD_LIMIT,
): FoundingState {
  const i = order.indexOf(landlordId);
  if (i >= 0) return i < limit ? "founding" : "full";
  return order.length < limit ? "available" : "full";
}
