import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { tagAsInternalUser, identifyUser, resetIdentity } from "@/integrations/posthog/client";
import { isInternalEmail } from "@/lib/internal-accounts";

export type AccountType = "tenant" | "landlord" | "admin";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  account_type: AccountType;
  hear_about_us: string | null;
}

/**
 * Reads the signed-in person's own profile. The phone number is readable only
 * by its owner, through a dedicated database function, never from the table.
 */
async function loadOwnProfile(userId: string): Promise<Profile | null> {
  const [{ data }, { data: phone }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, account_type, hear_about_us")
      .eq("id", userId)
      .maybeSingle(),
    supabase.rpc("get_my_phone"),
  ]);
  if (!data) return null;
  return { ...(data as Omit<Profile, "phone">), phone: typeof phone === "string" ? phone : null };
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let currentUserId: string | null = null;
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      // Ignore noisy events (INITIAL_SESSION on every mount, TOKEN_REFRESHED
      // hourly and on tab focus, PASSWORD_RECOVERY, etc.) — they create new
      // user object references that churn dependent effects and swallow
      // in-flight UI interactions.
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const nextUserId = s?.user?.id ?? null;
      if (nextUserId === currentUserId && event !== "USER_UPDATED") return;
      currentUserId = nextUserId;
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) identifyUser(s.user.id);
      else if (event === "SIGNED_OUT") resetIdentity();
      if (!s?.user) {
        setProfile(null);
      } else {
        setTimeout(() => {
          loadOwnProfile(s.user.id)
            .then((data) => {
              const p = data;
              setProfile(p);
              if (p?.account_type === "admin" || isInternalEmail(s.user.email)) tagAsInternalUser();
            });
        }, 0);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      currentUserId = data.session?.user?.id ?? null;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        identifyUser(data.session.user.id);
        loadOwnProfile(data.session.user.id)
          .then((p) => {
            const prof = p;
            setProfile(prof);
            if (prof?.account_type === "admin" || isInternalEmail(data.session?.user?.email)) tagAsInternalUser();
            setLoading(false);
          });
      } else {
        setLoading(false);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, user, profile, loading };
}