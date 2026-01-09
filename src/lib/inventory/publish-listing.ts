import { createClient } from "@/lib/supabase/client";

export type StatusTransition = "publish" | "mark-sold" | "archive";

export async function canPublishListing(listing_id: string): Promise<{
  canPublish: boolean;
  errorMessage?: string;
}> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("can_publish_listing", {
    listing_id,
  });

  if (error) {
    return {
      canPublish: false,
      errorMessage: error.message,
    };
  }

  if (!data || data.length === 0) {
    return {
      canPublish: false,
      errorMessage: "Unable to verify publish conditions",
    };
  }

  return {
    canPublish: data[0].can_publish,
    errorMessage: data[0].error_message,
  };
}

export async function transitionListingStatus(
  listing_id: string,
  new_status: "active" | "sold" | "archived"
): Promise<{ success: boolean; error?: string }> {
  const supabase = createClient();

  // Get listing state before transition
  const { data: listing, error: fetchError } = await supabase
    .from("listings")
    .select("seller_type, dealer_id, dealership_id, exterior_color, interior_color, doors, seats, price, drivetrain, transmission")
    .eq("id", listing_id)
    .single();

  if (fetchError) {
    console.error("Failed to fetch listing:", fetchError);
    return {
      success: false,
      error: "Failed to fetch listing",
    };
  }

  console.log("Pre-transition listing state:", {
    listing_id,
    seller_type: listing.seller_type,
    dealer_id: listing.dealer_id,
    dealership_id: listing.dealership_id,
    exterior_color: listing.exterior_color,
    interior_color: listing.interior_color,
    doors: listing.doors,
    seats: listing.seats,
    price: listing.price,
    drivetrain: listing.drivetrain,
    transmission: listing.transmission,
  });

  // ENFORCE: dealer_id MUST be set for dealer listings (non-negotiable)
  if (new_status === "active" && listing.seller_type === "dealer") {
    if (!listing.dealership_id) {
      return {
        success: false,
        error: "Cannot publish dealer listing without dealership_id",
      };
    }

    if (!listing.dealer_id) {
      return {
        success: false,
        error: "Cannot publish dealer listing without dealer_id. This is a data integrity error.",
      };
    }

    // Validate dealership location exists before attempting publish
    const { data: profile, error: profileError } = await supabase
      .from("dealership_profiles")
      .select("city, province, latitude, longitude")
      .eq("dealership_id", listing.dealership_id)
      .single();

    if (profileError || !profile) {
      console.error("Dealership profile not found:", profileError);
      return {
        success: false,
        error: "Dealership profile not found. Cannot publish without dealer location.",
      };
    }

    // Verify dealership location has required fields
    if (!profile.city || !profile.province) {
      return {
        success: false,
        error: "Dealership location incomplete. Please complete dealership profile first.",
      };
    }

    // Write dealer location snapshot BEFORE status transition
    const { error: locationError } = await supabase
      .from("listings")
      .update({
        dealer_city: profile.city,
        dealer_province: profile.province,
        dealer_latitude: profile.latitude,
        dealer_longitude: profile.longitude,
      })
      .eq("id", listing_id);

    if (locationError) {
      console.error("Failed to write dealer location snapshot:", locationError);
      console.error("Attempted UPDATE payload:", {
        dealer_city: profile.city,
        dealer_province: profile.province,
        dealer_latitude: profile.latitude,
        dealer_longitude: profile.longitude,
      });
      return {
        success: false,
        error: "Failed to write dealer location snapshot",
      };
    }

    console.log("Dealer location snapshot written:", {
      listing_id,
      dealer_city: profile.city,
      dealer_province: profile.province,
    });
  }

  const { data, error } = await supabase.rpc("transition_listing_status", {
    listing_id,
    new_status,
  });

  if (error) {
    console.error("Status transition error:", error);
    console.error("Listing state at failure:", {
      listing_id,
      seller_type: listing.seller_type,
      dealer_id: listing.dealer_id,
      dealership_id: listing.dealership_id,
    });
    return {
      success: false,
      error: error.message,
    };
  }

  return { success: true };
}

export async function publishListing(listing_id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  return transitionListingStatus(listing_id, "active");
}

export async function markListingAsSold(listing_id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  return transitionListingStatus(listing_id, "sold");
}

export async function archiveListing(listing_id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  return transitionListingStatus(listing_id, "archived");
}
