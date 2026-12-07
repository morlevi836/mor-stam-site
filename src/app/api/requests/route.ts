// Receives order requests, inquiries and contact messages from the site.
// Saved in Supabase through the create_request() database function, which returns the request number
// (visitors can never read requests). Optional email notification via Resend.
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

type Item = { title?: unknown; options?: unknown; qty?: unknown; unit?: unknown };
type Body = {
  kind?: string;
  summary?: string;
  amount?: number;
  name?: string;
  phone?: string;
  address?: string;
  message?: string;
  website?: string;
  items?: Item[];
};

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : null);

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // honeypot

  const items = Array.isArray(body.items)
    ? body.items.slice(0, 50).map((i) => ({
        title: clip(i.title, 200),
        options: clip(i.options, 300),
        qty: Math.min(Math.max(Number(i.qty) || 1, 1), 999),
        unit: typeof i.unit === "number" && i.unit >= 0 ? Math.round(i.unit) : null,
      }))
    : null;

  const kind = ["order", "inquiry", "contact"].includes(body.kind ?? "") ? body.kind! : "contact";
  const record = {
    kind,
    name: clip(body.name, 120),
    phone: clip(body.phone, 40),
    address: clip(body.address, 300),
    message: clip(body.message, 2000),
    summary: clip(body.summary, 1000),
    amount: typeof body.amount === "number" && body.amount >= 0 ? Math.round(body.amount) : null,
    items,
  };
  if (!record.name || !record.phone) {
    return Response.json({ ok: false, error: "missing name or phone" }, { status: 400 });
  }

  let id: number | null = null;
  try {
    // a logged-in customer sends their access token, so the request is linked to their account
    const userToken = req.headers.get("x-user-token");
    const call = (token: string) =>
      fetch(`${SUPABASE_URL}/rest/v1/rpc/create_request`, {
        method: "POST",
        headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p: record }),
      });
    let res = await call(userToken || SUPABASE_PUBLISHABLE_KEY);
    if (userToken && (res.status === 401 || res.status === 403)) res = await call(SUPABASE_PUBLISHABLE_KEY); // expired login → save as guest
    if (!res.ok) {
      console.error("create_request failed", res.status, await res.text());
      return Response.json({ ok: false }, { status: 500 });
    }
    id = await res.json();
  } catch (e) {
    console.error("supabase unreachable – request only logged", e, JSON.stringify(record));
  }

  const resend = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (resend && to) {
    const title = { order: "בקשת הזמנה חדשה", inquiry: "פנייה לבירורים", contact: "הודעה חדשה מהאתר" }[kind];
    const lines = items?.map((i) => `• ${i.title} – ${i.options ?? ""} × ${i.qty}`) ?? [];
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || "מכון מור לסת״ם <onboarding@resend.dev>",
        to,
        subject: `${title} #${id ?? ""}: ${record.name}`,
        text: [record.summary, ...lines, `שם: ${record.name}`, `טלפון: ${record.phone}`, record.address && `כתובת: ${record.address}`, record.message && `הערות: ${record.message}`]
          .filter(Boolean)
          .join("\n"),
      }),
    }).catch((e) => console.error("email failed", e));
  }

  return Response.json({ ok: true, id });
}
