"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function useDealerProfileCheck() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const checkProfile = async () => {
      if (pathname === "/dealer/onboarding/dealership-profile") {
        return;
      }

      const cachedDealershipId = localStorage.getItem("activeDealershipId");
      const activeRole = localStorage.getItem("activeRole");

      if (!cachedDealershipId || (activeRole !== "owner" && activeRole !== "manager")) {
        return;
      }

      const { data: profile } = await supabase
        .from("dealership_profiles")
        .select("dealership_id, is_complete")
        .eq("dealership_id", cachedDealershipId)
        .single();

      if (!profile || !profile.is_complete) {
        router.push("/dealer/onboarding/dealership-profile");
      }
    };

    checkProfile();
  }, [router, pathname, supabase]);
}
