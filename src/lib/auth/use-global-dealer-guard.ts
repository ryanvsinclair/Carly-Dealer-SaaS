"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useDealerContext } from "@/lib/auth/dealer-context";

export function useGlobalDealerGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const { activeDealershipId, isLoading } = useDealerContext();

  useEffect(() => {
    const checkAccess = async () => {
      // Skip checks for auth pages
      if (pathname === "/login" || pathname === "/signup" || pathname === "/onboarding") {
        return;
      }

      // Wait for context to load
      if (isLoading) {
        return;
      }

      // Check if user is authenticated
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      // Check seller_type
      const { data: profile } = await supabase
        .from("profiles")
        .select("seller_type")
        .eq("id", user.id)
        .single();

      if (profile?.seller_type !== "dealer") {
        router.push("/login");
        return;
      }

      // Check for valid dealership context
      if (!activeDealershipId) {
        router.push("/login");
        return;
      }

      // Revalidate membership
      const { data: membership } = await supabase
        .from("dealer_memberships")
        .select("id, role")
        .eq("user_id", user.id)
        .eq("dealership_id", activeDealershipId)
        .eq("status", "active")
        .single();

      if (!membership) {
        localStorage.removeItem("activeDealershipId");
        localStorage.removeItem("activeDealershipCode");
        localStorage.removeItem("activeDealershipName");
        localStorage.removeItem("activeRole");
        router.push("/login");
        return;
      }
    };

    checkAccess();
  }, [router, pathname, supabase, activeDealershipId, isLoading]);
}
