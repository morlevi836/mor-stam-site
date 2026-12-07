"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase-config";

let client: SupabaseClient | null = null;

/** Supabase client for the admin (runs in the browser, keeps Mor logged in) */
export function supabase() {
  if (!client) client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: true } });
  return client;
}
