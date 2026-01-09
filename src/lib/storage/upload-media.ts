import { createClient } from "@/lib/supabase/client";

export type UploadImageResult = {
  id: string;
  image_path: string;
  image_url: string;
  position: number;
  is_primary: boolean;
};

export type UploadDocumentResult = {
  id: string;
  document_path: string;
  document_url: string;
  document_type?: string;
};

export async function uploadListingImage(
  file: File,
  listing_id: string,
  dealership_id: string,
  position: number,
  is_primary: boolean = false
): Promise<UploadImageResult> {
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
  const filePath = `dealership/${dealership_id}/listings/${listing_id}/${fileName}`;

  // Upload to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("vehicle-images")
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
  } = supabase.storage.from("vehicle-images").getPublicUrl(filePath);

  // If this is the primary image, unset other primary images
  if (is_primary) {
    await supabase
      .from("listing_images")
      .update({ is_primary: false })
      .eq("listing_id", listing_id);
  }

  // Create database record
  const { data, error } = await supabase
    .from("listing_images")
    .insert({
      listing_id,
      image_path: filePath,
      image_url: publicUrl,
      position,
      is_primary,
      uploaded_by_user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    // Cleanup storage if database insert fails
    await supabase.storage.from("vehicle-images").remove([filePath]);
    throw new Error(`Database insert failed: ${error.message}`);
  }

  return data;
}

export async function uploadListingDocument(
  file: File,
  listing_id: string,
  dealership_id: string
): Promise<UploadDocumentResult> {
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
  const filePath = `dealership/${dealership_id}/listings/${listing_id}/${fileName}`;

  // Upload to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  // Get public URL (for downloading)
  const {
    data: { publicUrl },
  } = supabase.storage.from("documents").getPublicUrl(filePath);

  // Create database record
  const { data, error } = await supabase
    .from("listing_documents")
    .insert({
      listing_id,
      document_path: filePath,
      document_url: publicUrl,
      document_type: fileExt,
      uploaded_by_user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    // Cleanup storage if database insert fails
    await supabase.storage.from("documents").remove([filePath]);
    throw new Error(`Database insert failed: ${error.message}`);
  }

  return data;
}

export async function deleteListingImage(
  image_id: string
): Promise<void> {
  const supabase = createClient();

  // Get image record to find storage path
  const { data: image, error: fetchError } = await supabase
    .from("listing_images")
    .select("image_path, listing_id, is_primary")
    .eq("id", image_id)
    .single();

  if (fetchError) {
    throw new Error(`Failed to fetch image: ${fetchError.message}`);
  }

  // Delete from storage
  const { error: storageError } = await supabase.storage
    .from("vehicle-images")
    .remove([image.image_path]);

  if (storageError) {
    console.error("Storage delete error:", storageError);
  }

  // Delete from database
  const { error: dbError } = await supabase
    .from("listing_images")
    .delete()
    .eq("id", image_id);

  if (dbError) {
    throw new Error(`Failed to delete image: ${dbError.message}`);
  }

  // If this was the primary image, set the first remaining image as primary
  if (image.is_primary) {
    const { data: remainingImages } = await supabase
      .from("listing_images")
      .select("id")
      .eq("listing_id", image.listing_id)
      .order("position", { ascending: true })
      .limit(1);

    if (remainingImages && remainingImages.length > 0) {
      await supabase
        .from("listing_images")
        .update({ is_primary: true })
        .eq("id", remainingImages[0].id);
    }
  }
}

export async function deleteListingDocument(
  document_id: string
): Promise<void> {
  const supabase = createClient();

  // Get document record to find storage path
  const { data: document, error: fetchError } = await supabase
    .from("listing_documents")
    .select("document_path")
    .eq("id", document_id)
    .single();

  if (fetchError) {
    throw new Error(`Failed to fetch document: ${fetchError.message}`);
  }

  // Delete from storage
  const { error: storageError } = await supabase.storage
    .from("documents")
    .remove([document.document_path]);

  if (storageError) {
    console.error("Storage delete error:", storageError);
  }

  // Delete from database
  const { error: dbError } = await supabase
    .from("listing_documents")
    .delete()
    .eq("id", document_id);

  if (dbError) {
    throw new Error(`Failed to delete document: ${dbError.message}`);
  }
}

export async function setPrimaryImage(
  image_id: string,
  listing_id: string
): Promise<void> {
  const supabase = createClient();

  // Unset all primary images for this listing
  await supabase
    .from("listing_images")
    .update({ is_primary: false })
    .eq("listing_id", listing_id);

  // Set the new primary image
  const { error } = await supabase
    .from("listing_images")
    .update({ is_primary: true })
    .eq("id", image_id);

  if (error) {
    throw new Error(`Failed to set primary image: ${error.message}`);
  }
}

export async function reorderListingImages(
  listing_id: string,
  imageIds: string[]
): Promise<void> {
  const supabase = createClient();

  // Update position for each image
  for (let i = 0; i < imageIds.length; i++) {
    await supabase
      .from("listing_images")
      .update({ position: i })
      .eq("id", imageIds[i])
      .eq("listing_id", listing_id);
  }
}

export async function getListingImages(listing_id: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("listing_images")
    .select("*")
    .eq("listing_id", listing_id)
    .order("position", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch images: ${error.message}`);
  }

  return data;
}

export async function getListingDocuments(listing_id: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("listing_documents")
    .select("*")
    .eq("listing_id", listing_id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch documents: ${error.message}`);
  }

  return data;
}
