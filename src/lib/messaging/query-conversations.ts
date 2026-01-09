import { createClient } from "@/lib/supabase/client";

export type ConversationWithDetails = {
  id: string;
  listing_id: string;
  initiated_by_user_id: string;
  created_at: string;
  last_message_at: string;
  listing: {
    id: string;
    year: number;
    make: string;
    model: string;
    trim?: string;
    seller_type: string;
  };
  last_message?: {
    body: string;
    created_at: string;
  };
  unread_count: number;
};

export async function getDealerConversations(
  dealership_id: string
): Promise<ConversationWithDetails[]> {
  const supabase = createClient();

  // Get conversations for this dealership
  const { data: participants, error: participantsError } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("dealership_id", dealership_id);

  if (participantsError || !participants) {
    return [];
  }

  const conversationIds = participants.map((p) => p.conversation_id);

  if (conversationIds.length === 0) {
    return [];
  }

  // Get conversation details
  const { data: conversations, error: conversationsError } = await supabase
    .from("conversations")
    .select(
      `
      id,
      listing_id,
      initiated_by_user_id,
      created_at,
      last_message_at,
      listings!inner(
        id,
        year,
        make,
        model,
        trim,
        seller_type
      )
    `
    )
    .in("id", conversationIds)
    .order("last_message_at", { ascending: false });

  if (conversationsError || !conversations) {
    return [];
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get last message and unread count for each conversation
  const conversationsWithDetails = await Promise.all(
    conversations.map(async (conv) => {
      // Get last message
      const { data: lastMessage } = await supabase
        .from("messages")
        .select("body, created_at")
        .eq("conversation_id", conv.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      // Get unread count
      const { count: unreadCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("conversation_id", conv.id)
        .neq("sender_user_id", user?.id || "")
        .is("read_at", null);

      return {
        id: conv.id,
        listing_id: conv.listing_id,
        initiated_by_user_id: conv.initiated_by_user_id,
        created_at: conv.created_at,
        last_message_at: conv.last_message_at,
        listing: Array.isArray(conv.listings)
          ? conv.listings[0]
          : conv.listings,
        last_message: lastMessage || undefined,
        unread_count: unreadCount || 0,
      };
    })
  );

  return conversationsWithDetails;
}

export async function getConversationMessages(conversation_id: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("messages")
    .select(
      `
      id,
      conversation_id,
      sender_user_id,
      body,
      created_at,
      read_at,
      message_attachments(
        id,
        file_type,
        file_name,
        file_url,
        created_at
      )
    `
    )
    .eq("conversation_id", conversation_id)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch messages: ${error.message}`);
  }

  return data;
}

export async function getConversationParticipants(conversation_id: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("conversation_participants")
    .select("*")
    .eq("conversation_id", conversation_id);

  if (error) {
    throw new Error(`Failed to fetch participants: ${error.message}`);
  }

  return data;
}
