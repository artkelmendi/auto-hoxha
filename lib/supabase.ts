import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/*
  Supabase (free tier) holds the catalogue the owner edits in /admin.
  The URL and the anon key are public by design: the database lets anyone read,
  and only logins whose email is in public.admins can write.
*/
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);
export const BUCKET = "photos";

let client: SupabaseClient | null = null;
export function db() {
  if (!client) client = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, storageKey: "hoxha-admin" } });
  return client;
}

export const photoUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
