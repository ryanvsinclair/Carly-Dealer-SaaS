import { createClient } from "@/lib/supabase/client";

export type SellerInfo = {
  type: "consumer" | "dealer";
  id: string;
  name: string;
  avatar_url?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  province?: string | null;
};

/**
 * Canonical seller resolution function.
 * Use this everywhere instead of ad-hoc branching.
 */
export async function resolveSeller(
  listing: {
    seller_type: "consumer" | "dealer";
    owner_user_id: string | null;
    dealership_id: string | null;
  }
): Promise<SellerInfo | null> {
  const supabase = createClient();

  if (listing.seller_type === "dealer") {
    if (!listing.dealership_id) {
      console.error("Dealer listing missing dealership_id");
      return null;
    }

    const { data, error } = await supabase
      .from("dealership_profiles")
      .select("dealership_id, display_name, logo_url, phone, email, city, province")
      .eq("dealership_id", listing.dealership_id)
      .single();

    if (error || !data) {
      console.error("Failed to fetch dealership profile:", error);
      return null;
    }

    return {
      type: "dealer",
      id: data.dealership_id,
      name: data.display_name || "Dealership",
      avatar_url: data.logo_url,
      phone: data.phone,
      email: data.email,
      city: data.city,
      province: data.province,
    };
  } else {
    if (!listing.owner_user_id) {
      console.error("Consumer listing missing owner_user_id");
      return null;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url")
      .eq("id", listing.owner_user_id)
      .single();

    if (error || !data) {
      console.error("Failed to fetch consumer profile:", error);
      return null;
    }

    return {
      type: "consumer",
      id: data.id,
      name: data.full_name || "Private Seller",
      avatar_url: data.avatar_url,
    };
  }
}
