import { createClient } from "@/lib/supabase/client";

export type MessageAttachment = {
  file: File;
  file_type: "image" | "document";
};

export async function sendMessage(
  conversation_id: string,
  body: string | null,
  attachments: MessageAttachment[] = []
): Promise<{ success: boolean; error?: string; message_id?: string }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Authentication required" };
  }

  // Validate at least body or attachments
  if (!body && attachments.length === 0) {
    return {
      success: false,
      error: "Message must contain text or attachments",
    };
  }

  // Validate attachment limit
  if (attachments.length > 5) {
    return { success: false, error: "Maximum 5 attachments per message" };
  }

  // Insert message
  const { data: message, error: messageError } = await supabase
    .from("messages")
    .insert({
      conversation_id,
      sender_user_id: user.id,
      body,
    })
    .select()
    .single();

  if (messageError) {
    return { success: false, error: messageError.message };
  }

  // Upload attachments if any
  if (attachments.length > 0) {
    try {
      for (const attachment of attachments) {
        await uploadMessageAttachment(
          attachment.file,
          message.id,
          conversation_id,
          attachment.file_type
        );
      }
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to upload attachments: ${error.message}`,
      };
    }
  }

  return { success: true, message_id: message.id };
}

async function uploadMessageAttachment(
  file: File,
  message_id: string,
  conversation_id: string,
  file_type: "image" | "document"
): Promise<void> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Authentication required");
  }

  // Generate unique filename
  const fileExt = file.name.split(".").pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;

  const bucket = file_type === "image" ? "vehicle-images" : "documents";
  const filePath = `conversations/${conversation_id}/${fileName}`;

  // Upload to storage
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(filePath);

  // Create database record
  const { error } = await supabase.from("message_attachments").insert({
    message_id,
    conversation_id,
    file_type,
    file_name: file.name,
    file_path: filePath,
    file_url: publicUrl,
    uploaded_by_user_id: user.id,
  });

  if (error) {
    // Cleanup storage if database insert fails
    await supabase.storage.from(bucket).remove([filePath]);
    throw new Error(`Database insert failed: ${error.message}`);
  }
}

export async function markMessageAsRead(message_id: string): Promise<void> {
  const supabase = createClient();

  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("id", message_id)
    .is("read_at", null);
}
