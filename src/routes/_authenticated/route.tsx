import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ensureWelcomeEmail } from "@/lib/welcome-email-client";

export const Route = createFileRoute("/_authenticated")({
  staticData: { sitemap: "exclude-subtree" },
  ssr: false,
  beforeLoad: async () => {
    // Read the stored session locally so tab switches never wait on (or fail
    // from) a network round-trip. Server functions still verify the token.
    const { data } = await supabase.auth.getSession();
    if (!data.session?.user) throw redirect({ to: "/auth" });
    return { user: data.session.user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { user } = Route.useRouteContext();
  // Every signed-in page checks once that the welcome email went out, so it
  // does not depend on the sign-in page finishing before it navigates away.
  useEffect(() => {
    void ensureWelcomeEmail(user.id);
  }, [user.id]);
  return <Outlet />;
}