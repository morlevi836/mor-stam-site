"use client";

import { supabase } from "@/lib/supabase-browser";

export const STATUS: Record<string, { label: string; cls: string }> = {
  new: { label: "חדשה", cls: "bg-[#E8F0FB] text-[#2B5FA8]" },
  talking: { label: "בשיחה", cls: "bg-[#FFF4E0] text-[#9A6A00]" },
  awaiting_payment: { label: "ממתין לתשלום", cls: "bg-[#FBE9EA] text-wax" },
  paid: { label: "שולם", cls: "bg-[#E7F5EC] text-[#1F7A45]" },
  in_work: { label: "בעבודה", cls: "bg-[#F1ECE2] text-muted" },
  delivered: { label: "נמסר", cls: "bg-[#ECECEC] text-[#555]" },
  cancelled: { label: "בוטל", cls: "bg-[#ECECEC] text-[#999] line-through" },
};

export const KIND: Record<string, string> = { order: "הזמנה", inquiry: "בירור", contact: "הודעה" };

export function Badge({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, cls: "bg-line" };
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-white p-4 md:p-5 ${className}`}>{children}</div>;
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "gold" | "outline" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  const v = {
    primary: "bg-ink text-parchment hover:bg-black",
    gold: "bg-gold text-white hover:bg-[#6c521f]",
    outline: "border-[1.5px] border-ink text-ink hover:bg-ink hover:text-parchment",
    danger: "border border-wax text-wax hover:bg-wax hover:text-white",
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center rounded-md px-4 py-2.5 text-sm font-bold transition-all duration-200 hover:-translate-y-px hover:shadow-md active:translate-y-0 active:shadow-none disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none ${v} ${className}`}>
      {children}
    </button>
  );
}

export const inputCls = "w-full rounded-md border border-line bg-page px-3 py-2 outline-none focus:border-gold";

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex items-center gap-2 text-sm">
      <span className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-gold" : "bg-line"}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${on ? "right-6" : "right-1"}`} />
      </span>
      {label}
    </button>
  );
}

export const money = (n: number | null | undefined) => (n === null || n === undefined ? "—" : "₪" + Math.round(n).toLocaleString("he-IL"));

export function fmtDate(s: string) {
  const d = new Date(s);
  return d.toLocaleDateString("he-IL", { day: "numeric", month: "numeric" }) + " " + d.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
}

/** 05X-XXXXXXX → 9725XXXXXXXX for wa.me links */
export function waPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("972")) return d;
  if (d.startsWith("0")) return "972" + d.slice(1);
  return d;
}

/** Tell the public site to refresh (after saving products / articles) */
export async function refreshSite(tags: ("catalog" | "articles" | "settings" | "content")[]) {
  const { data } = await supabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) return;
  await fetch("/api/revalidate", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ tags }),
  }).catch(() => {});
}

export function go(hash: string) {
  window.location.hash = hash;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-muted">{children}</div>;
}

/** Shimmering rows while admin data loads */
export function Loading({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="טוען" className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border border-line bg-white p-4" style={{ opacity: 1 - i * 0.12 }}>
          <div className="skeleton h-12 w-16 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-3 w-1/2" />
          </div>
          <div className="skeleton h-8 w-20" />
        </div>
      ))}
    </div>
  );
}

/** Small spinning circle for buttons */
export function Spin() {
  return <span className="spinner ml-2 align-[-2px]" aria-hidden="true" />;
}
