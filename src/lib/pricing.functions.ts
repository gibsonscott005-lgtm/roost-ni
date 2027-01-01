import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { countHomesByAddress } from "./home-count";
import { foundingOrder, foundingState, type FoundingHomeRow, type FoundingState } from "./founding";
import { isInternalEmail } from "./internal-accounts";
import { DEFAULT_BILLING_CONFIG, FOUNDING_LANDLORD_LIMIT, type BillingConfig } from "./pricing";

export interface BillingSnapshot {
  config: BillingConfig;
  propertyCount: number;
  /** Founding place: held, still available to this landlord, or all taken. */
  founding: FoundingState;
}

/** Billing config plus the landlord's home count. Read-only — nothing here charges anyone. */
export const getBillingSnapshot = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<BillingSnapshot> => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [configRes, countRes, homesRes] = await Promise.all([
      supabaseAdmin.from("billing_config").select("payments_enabled, currency, notice").maybeSingle(),
      supabase
        .from("property_listings")
        .select("address")
        .eq("landlord_id", userId),
      supabaseAdmin
        .from("property_listings")
        .select("landlord_id, address, created_at")
        .eq("is_test", false)
        .order("created_at", { ascending: true })
        .limit(5000),
    ]);

    // First landlords to add a home, in order. Owner test accounts never take a
    // place, but the signed-in landlord always sees their own position.
    const order: string[] = [];
    for (const id of foundingOrder((homesRes.data ?? []) as FoundingHomeRow[])) {
      if (order.length > FOUNDING_LANDLORD_LIMIT) break;
      if (id !== userId) {
        const { data: u } = await supabaseAdmin.auth.admin.getUserById(id);
        if (isInternalEmail(u?.user?.email)) continue;
      }
      order.push(id);
    }

    const config = (configRes.data as BillingConfig | null) ?? DEFAULT_BILLING_CONFIG;
    return {
      config: { ...config, payments_enabled: !!config.payments_enabled },
      propertyCount: countHomesByAddress((countRes.data ?? []) as { address: string | null }[]),
      founding: foundingState(order, userId),
    };
  });
