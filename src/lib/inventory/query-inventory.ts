import { createClient } from "@/lib/supabase/client";

export async function getDealerInventory(dealership_id: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("listings")
    .select(`
      *,
      listing_images!listing_images_listing_id_fkey(
        id,
        image_url,
        position,
        is_primary
      )
    `)
    .eq("seller_type", "dealer")
    .eq("dealership_id", dealership_id)
    .in("status", ["draft", "active", "sold", "archived"])
    .order("created_at", { ascending: false });

  if (error) throw error;
  
  // Transform data to include primary image URL
  return data.map((listing: any) => {
    const primaryImage = listing.listing_images?.find((img: any) => img.is_primary);
    const firstImage = listing.listing_images?.[0];
    
    return {
      ...listing,
      image: primaryImage?.image_url || firstImage?.image_url || null,
    };
  });
}

export async function getConsumerInventory() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Authentication required");
  }

  const { data, error } = await supabase
    .from("listings")
    .select(`
      *,
      listing_images!listing_images_listing_id_fkey(
        id,
        image_url,
        position,
        is_primary
      )
    `)
    .eq("seller_type", "consumer")
    .eq("owner_user_id", user.id)
    .in("status", ["draft", "active", "sold", "archived"])
    .order("created_at", { ascending: false });

  if (error) throw error;
  
  // Transform data to include primary image URL
  return data.map((listing: any) => {
    const primaryImage = listing.listing_images?.find((img: any) => img.is_primary);
    const firstImage = listing.listing_images?.[0];
    
    return {
      ...listing,
      image: primaryImage?.image_url || firstImage?.image_url || null,
    };
  });
}
