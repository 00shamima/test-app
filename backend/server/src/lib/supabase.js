import dotenv from "dotenv";
dotenv.config();

import { createClient } from "@supabase/supabase-js";

const supabaseUrl        = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in environment");
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});


export const BUCKET = "gallery";


export async function uploadToStorage(buffer, storagePath, mimeType) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) throw new Error(`Supabase upload failed: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}


export async function deleteFromStorage(urlOrPath) {
  if (!urlOrPath) return;

  let storagePath = urlOrPath;
  const marker    = `/${BUCKET}/`;
  const idx       = urlOrPath.indexOf(marker);
  if (idx !== -1) {
    storagePath = urlOrPath.slice(idx + marker.length);
  }

  await supabase.storage.from(BUCKET).remove([storagePath]);
}