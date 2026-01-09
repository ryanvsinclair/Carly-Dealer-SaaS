"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function useProfileGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkProfile = async () => {
      // Don't redirect if already on settings page
      if (pathname === "/settings") {
        setChecking(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const cachedDealershipId = localStorage.getItem("activeDealershipId");

      if (!cachedDealershipId) {
        router.push("/login");
        return;
      }

      const { data: membership } = await supabase
        .from("dealer_memberships")
        .select("profile_complete")
        .eq("user_id", user.id)
        .eq("dealership_id", cachedDealershipId)
        .eq("status", "active")
        .single();

      if (membership && !membership.profile_complete) {
        router.push("/settings");
        return;
      }

      setChecking(false);
    };

    checkProfile();
  }, [router, pathname, supabase]);

  return { checking };
}
