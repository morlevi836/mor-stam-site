import { revalidateTag } from "next/cache";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// Called by the admin after saving, so the public site shows the change right away.
// Only a logged-in user (valid Supabase token) may trigger it.
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ ok: false }, { status: 401 });

  const user = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` },
  });
  if (!user.ok) return Response.json({ ok: false }, { status: 401 });

  const { tags } = (await req.json().catch(() => ({}))) as { tags?: string[] };
  for (const t of tags ?? []) if (["catalog", "articles", "settings", "content"].includes(t)) revalidateTag(t, { expire: 0 });
  return Response.json({ ok: true });
}
