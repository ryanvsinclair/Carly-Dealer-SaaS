import { createClient } from "@/lib/supabase/client";
import { VINDecodedData } from "@/lib/vin/decode-vin";

export type CreateListingInput = {
  seller_type: "consumer" | "dealer";
  dealership_id?: string;
  vin: string;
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
  status?: string;
  stock_number?: string;
  price?: number;
  exterior_color?: string;
  interior_color?: string;
  doors?: number;
  seats?: number;
  mileage?: number;
};

export async function createListing(input: CreateListingInput) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Authentication required");
  }

  // ENFORCE: seller ownership must be explicit and mutually exclusive
  if (input.seller_type === "dealer") {
    if (!input.dealership_id) {
      throw new Error("Dealership ID required for dealer listings");
    }

    console.log("Creating dealer listing with:", {
      dealership_id: input.dealership_id,
      dealer_id: input.dealership_id,
      user_id: user.id,
      owner_user_id: null,
    });

    // DEALER LISTING: seller_type = 'dealer', dealership_id = X, dealer_id = X, owner_user_id = NULL
    const { data, error } = await supabase
      .from("listings")
      .insert({
        seller_type: "dealer",
        dealership_id: input.dealership_id,
        dealer_id: input.dealership_id, // ENFORCE: dealer_id = dealership_id (non-negotiable)
        owner_user_id: null, // MUST be NULL for dealer listings
        created_by_user_id: user.id,
        vin: input.vin,
        year: input.year,
        make: input.make,
        model: input.model,
        trim: input.trim,
        body_style: input.body_style,
        fuel_type: input.fuel_type,
        engine: input.engine,
        engine_description: input.engine_description,
        transmission: input.transmission,
        drivetrain: input.drivetrain,
        title: input.title,
        description: input.description,
        status: input.status || "draft",
        stock_number: input.stock_number || null,
        price: input.price || null,
        exterior_color: input.exterior_color || null,
        interior_color: input.interior_color || null,
        doors: input.doors || null,
        seats: input.seats || null,
        mileage: input.mileage || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to create dealer listing:", error);
      throw error;
    }

    console.log("Dealer listing created successfully:", {
      id: data.id,
      dealer_id: data.dealer_id,
      dealership_id: data.dealership_id,
    });

    return data;
  } else {
    // CONSUMER LISTING: seller_type = 'consumer', owner_user_id = auth.uid(), dealership_id = NULL
    const { data, error } = await supabase
      .from("listings")
      .insert({
        seller_type: "consumer",
        owner_user_id: user.id, // MUST be set for consumer listings
        dealership_id: null, // MUST be NULL for consumer listings
        created_by_user_id: user.id,
        vin: input.vin,
        year: input.year,
        make: input.make,
        model: input.model,
        trim: input.trim,
        body_style: input.body_style,
        fuel_type: input.fuel_type,
        engine: input.engine,
        engine_description: input.engine_description,
        transmission: input.transmission,
        drivetrain: input.drivetrain,
        title: input.title,
        description: input.description,
        status: input.status || "draft",
        stock_number: null, // Consumer listings cannot have stock numbers
        price: input.price || null,
        exterior_color: input.exterior_color || null,
        interior_color: input.interior_color || null,
        doors: input.doors || null,
        seats: input.seats || null,
        mileage: input.mileage || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
