"use server";

import { createClient } from "@/lib/supabase/server";

export type UpdateListingInput = {
  id: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  body_style?: string;
  fuel_type?: string;
  engine?: string;
  engine_description?: string;
  transmission?: string;
  drivetrain?: string;
  title?: string;
  description?: string;
  stock_number?: string;
  price?: number | null;
  mileage?: number | null;
  exterior_color?: string;
  interior_color?: string;
  doors?: number;
  seats?: number;
};

export async function updateListing(input: UpdateListingInput) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Fetch the listing to verify ownership and status
  const { data: listing, error: fetchError } = await supabase
    .from("listings")
    .select("*, dealership_id, status, seller_type, owner_user_id")
    .eq("id", input.id)
    .single();

  if (fetchError || !listing) {
    throw new Error("Listing not found");
  }

  // Verify ownership based on seller_type
  if (listing.seller_type === "dealer") {
    if (!listing.dealership_id) {
      throw new Error("Listing has no dealership");
    }

    // Check dealer_memberships table for active membership
    const { data: membership } = await supabase
      .from("dealer_memberships")
      .select("dealership_id, status")
      .eq("dealership_id", listing.dealership_id)
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (!membership) {
      throw new Error("You do not have permission to edit this listing");
    }
  } else if (listing.seller_type === "consumer") {
    // Consumer listing
    if (listing.owner_user_id !== user.id) {
      throw new Error("You do not have permission to edit this listing");
    }
  } else {
    throw new Error("Invalid seller type");
  }

  // Check if listing is in an editable state
  if (listing.status === "sold" || listing.status === "archived") {
    throw new Error(
      `Cannot edit listing in ${listing.status} state. Only draft and active listings can be edited.`
    );
  }

  // Prepare update object (only include fields that were provided)
  const updateData: any = {};
  
  if (input.year !== undefined) updateData.year = input.year;
  if (input.make !== undefined) updateData.make = input.make;
  if (input.model !== undefined) updateData.model = input.model;
  if (input.trim !== undefined) updateData.trim = input.trim;
  if (input.body_style !== undefined) updateData.body_style = input.body_style;
  if (input.fuel_type !== undefined) updateData.fuel_type = input.fuel_type;
  if (input.engine !== undefined) updateData.engine = input.engine;
  if (input.engine_description !== undefined) updateData.engine_description = input.engine_description;
  if (input.transmission !== undefined) updateData.transmission = input.transmission;
  if (input.drivetrain !== undefined) updateData.drivetrain = input.drivetrain;
  if (input.title !== undefined) updateData.title = input.title;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.stock_number !== undefined) updateData.stock_number = input.stock_number;
  if (input.price !== undefined) updateData.price = input.price;
  if (input.mileage !== undefined) updateData.mileage = input.mileage;
  if (input.exterior_color !== undefined) updateData.exterior_color = input.exterior_color;
  if (input.interior_color !== undefined) updateData.interior_color = input.interior_color;
  if (input.doors !== undefined) updateData.doors = input.doors;
  if (input.seats !== undefined) updateData.seats = input.seats;

  updateData.updated_at = new Date().toISOString();

  // Perform the update
  const { data, error } = await supabase
    .from("listings")
    .update(updateData)
    .eq("id", input.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
