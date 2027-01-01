import { supabase } from "@/integrations/supabase/client";

/**
 * How many real homes are advertised right now (test and example listings
 * excluded). Browse is shown prominently only when this is above zero, so it
 * returns to the front by itself once a landlord publishes a real home.
 * Returns 0 on any failure, which keeps Browse demoted rather than breaking a page.
 */
export async function countRealPublishedHomes(): Promise<number> {
  try {
    const { count, error } = await supabase
      .from("property_listings")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .eq("is_test", false)
      .not("title", "ilike", "[TEST LISTING%");
    return error ? 0 : (count ?? 0);
  } catch {
    return 0;
  }
}
