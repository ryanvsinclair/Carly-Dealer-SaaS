"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface DealerContextType {
  activeDealershipId: string | null;
  activeRole: string | null;
  dealershipName: string | null;
  dealershipCode: string | null;
  isLoading: boolean;
  setActiveDealership: (dealershipId: string) => void;
  refreshDealerships: () => Promise<void>;
}

const DealerContext = createContext<DealerContextType | undefined>(undefined);

export function DealerProvider({ children }: { children: React.ReactNode }) {
  const [activeDealershipId, setActiveDealershipId] = useState<string | null>(null);
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [dealershipName, setDealershipName] = useState<string | null>(null);
  const [dealershipCode, setDealershipCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  const loadDealerships = async () => {
    setIsLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setIsLoading(false);
        return;
      }

      // Fetch user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("seller_type")
        .eq("id", user.id)
        .single();

      if (profile?.seller_type !== "dealer") {
        setIsLoading(false);
        return;
      }

      // Check if we have cached dealership context from login
      const cachedDealershipId = localStorage.getItem("activeDealershipId");
      const cachedDealershipCode = localStorage.getItem("activeDealershipCode");
      const cachedDealershipName = localStorage.getItem("activeDealershipName");
      const cachedRole = localStorage.getItem("activeRole");

      if (cachedDealershipId) {
        // Revalidate cached membership
        const { data: membership } = await supabase
          .from("dealer_memberships")
          .select("role, status")
          .eq("user_id", user.id)
          .eq("dealership_id", cachedDealershipId)
          .eq("status", "active")
          .single();

        if (membership) {
          // Valid cached context
          setActiveDealershipId(cachedDealershipId);
          setActiveRole(membership.role);
          setDealershipName(cachedDealershipName);
          setDealershipCode(cachedDealershipCode);
          setIsLoading(false);
          return;
        }
      }

      // No valid cached context - fetch first active membership
      const { data: memberships } = await supabase
        .from("dealer_memberships")
        .select(`
          dealership_id,
          role,
          dealerships (
            dealership_code,
            dealership_name
          )
        `)
        .eq("user_id", user.id)
        .eq("status", "active")
        .limit(1)
        .single();

      if (memberships) {
        const dealership = memberships.dealerships as any;
        setActiveDealershipId(memberships.dealership_id);
        setActiveRole(memberships.role);
        setDealershipName(dealership?.dealership_name || null);
        setDealershipCode(dealership?.dealership_code || null);
        
        // Cache the new active context
        localStorage.setItem("activeDealershipId", memberships.dealership_id);
        localStorage.setItem("activeRole", memberships.role);
        if (dealership?.dealership_name) {
          localStorage.setItem("activeDealershipName", dealership.dealership_name);
        }
        if (dealership?.dealership_code) {
          localStorage.setItem("activeDealershipCode", dealership.dealership_code);
        }
      } else {
        // No active memberships - clear everything
        localStorage.removeItem("activeDealershipId");
        localStorage.removeItem("activeDealershipCode");
        localStorage.removeItem("activeDealershipName");
        localStorage.removeItem("activeRole");
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error("Error loading dealerships:", error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDealerships();
  }, []);

  const setActiveDealership = (dealershipId: string) => {
    setActiveDealershipId(dealershipId);
    localStorage.setItem("activeDealershipId", dealershipId);
  };

  const refreshDealerships = async () => {
    await loadDealerships();
  };

  return (
    <DealerContext.Provider
      value={{
        activeDealershipId,
        activeRole,
        dealershipName,
        dealershipCode,
        isLoading,
        setActiveDealership,
        refreshDealerships,
      }}
    >
      {children}
    </DealerContext.Provider>
  );
}

export function useDealerContext() {
  const context = useContext(DealerContext);
  if (context === undefined) {
    throw new Error("useDealerContext must be used within a DealerProvider");
  }
  return context;
}
