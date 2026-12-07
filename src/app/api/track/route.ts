import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// Order tracking: request number + phone → status (via the track_request database function)
export async function POST(req: Request) {
  const { id, phone } = (await req.json().catch(() => ({}))) as { id?: unknown; phone?: unknown };
  const num = Number(String(id ?? "").replace(/\D/g, ""));
  if (!num || typeof phone !== "string") return Response.json({ found: false }, { status: 400 });
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/track_request`, {
    method: "POST",
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_id: num, p_phone: phone }),
  }).catch(() => null);
  if (!res?.ok) return Response.json({ found: false }, { status: 502 });
  const rows = (await res.json()) as { id: number; kind: string; status: string; created_at: string; summary: string | null }[];
  return Response.json(rows[0] ? { found: true, ...rows[0] } : { found: false });
}
