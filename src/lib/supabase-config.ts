// Supabase connection details.
// The publishable key is meant to be public (it is safe in the browser) – the database's
// row-level security decides what it may do. Environment variables, if set, take priority.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://pzwwfdtcqwqufywqqzfc.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_zuMidSJNp239Wz7BVQVC5g_QUmr-1Pa";
