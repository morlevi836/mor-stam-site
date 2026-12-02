// Receives order requests, inquiries and contact messages from the site.
// - If Supabase is configured (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY) the request is saved
//   to the "requests" table (see supabase/schema.sql) and appears in the admin.
// - If RESEND_API_KEY + NOTIFY_EMAIL are set, an email notification is sent to Mor.
// - Otherwise the request is only written to the server log.

type Body = {
  kind?: string;
  summary?: string;
  amount?: number;
  name?: string;
  phone?: string;
  address?: string;
  message?: string;
  website?: string;
};

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : null);

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "bad json" }, { status: 400 });
  }

  // honeypot – bots fill hidden fields
  if (body.website) return Response.json({ ok: true });

  const kind = ["order", "inquiry", "contact"].includes(body.kind ?? "") ? body.kind! : "contact";
  const record = {
    kind,
    name: clip(body.name, 120),
    phone: clip(body.phone, 40),
    address: clip(body.address, 300),
    message: clip(body.message, 2000),
    summary: clip(body.summary, 500),
    amount: typeof body.amount === "number" && body.amount >= 0 ? Math.round(body.amount) : null,
    status: "new",
  };

  if (!record.name || !record.phone) {
    return Response.json({ ok: false, error: "missing name or phone" }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const res = await fetch(`${url}/rest/v1/requests`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(record),
    });
    if (!res.ok) {
      console.error("supabase insert failed", res.status, await res.text());
      return Response.json({ ok: false }, { status: 500 });
    }
  } else {
    console.log("[request]", JSON.stringify(record));
  }

  const resend = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (resend && to) {
    const title = { order: "בקשת הזמנה חדשה", inquiry: "פנייה לבירורים", contact: "הודעה חדשה מהאתר" }[kind];
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM ?? "site@resend.dev",
        to,
        subject: `${title}: ${record.name}`,
        text: [record.summary, `שם: ${record.name}`, `טלפון: ${record.phone}`, record.address && `כתובת: ${record.address}`, record.message && `הערות: ${record.message}`]
          .filter(Boolean)
          .join("\n"),
      }),
    }).catch((e) => console.error("email failed", e));
  }

  return Response.json({ ok: true });
}
