import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY env vars. " +
      "Copy .env.local.example to .env.local and fill in your Supabase project values."
  );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// ---------------------------------------------------------------------------
// Storage helpers
// ---------------------------------------------------------------------------

export const PHOTOS_BUCKET = "recipe-photos";

/**
 * Upload a photo for a recipe and return the public URL.
 *
 * @param recipeId  - UUID of the parent recipe (used as a folder prefix).
 * @param file      - The File/Blob to upload.
 * @returns         - The public URL to embed in an <img> tag.
 */
export async function uploadRecipePhoto(
  recipeId: string,
  file: File
): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  // Unique path: <recipeId>/<timestamp>.<ext>
  const path = `${recipeId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(PHOTOS_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Photo upload failed: ${error.message}`);
  }

  return getPhotoPublicUrl(path);
}

/**
 * Derive the public URL for a storage path (no network call needed).
 */
export function getPhotoPublicUrl(storagePath: string): string {
  const { data } = supabase.storage
    .from(PHOTOS_BUCKET)
    .getPublicUrl(storagePath);
  return data.publicUrl;
}

/**
 * Delete a photo from the bucket.
 */
export async function deleteRecipePhoto(storagePath: string): Promise<void> {
  const { error } = await supabase.storage
    .from(PHOTOS_BUCKET)
    .remove([storagePath]);

  if (error) {
    throw new Error(`Photo delete failed: ${error.message}`);
  }
}
