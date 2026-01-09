"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function useDealerAuth() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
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
        router.push("/");
        return;
      }

      // Check for valid dealership context in localStorage
      const cachedDealershipId = localStorage.getItem("activeDealershipId");

      if (!cachedDealershipId) {
        router.push("/login");
        return;
      }

      // Revalidate membership for cached dealership
      const { data: membership } = await supabase
        .from("dealer_memberships")
        .select("id")
        .eq("user_id", user.id)
        .eq("dealership_id", cachedDealershipId)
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

    checkAuth();
  }, [router, supabase]);
}
