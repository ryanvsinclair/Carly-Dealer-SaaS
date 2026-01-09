import { createClient } from "@/lib/supabase/client";

export async function createConversation(
  listing_id: string
): Promise<{ conversation_id: string; error?: string }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { conversation_id: "", error: "Authentication required" };
  }

  // Check if user is a dealer (dealers cannot initiate conversations)
  const { data: dealerMembership } = await supabase
    .from("dealer_memberships")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (dealerMembership) {
    return {
      conversation_id: "",
      error: "Dealers cannot initiate conversations",
    };
  }

  // Create conversation using database function
  const { data, error } = await supabase.rpc("create_conversation", {
    p_listing_id: listing_id,
    p_initiated_by_user_id: user.id,
  });

  if (error) {
    return { conversation_id: "", error: error.message };
  }

  return { conversation_id: data };
}
