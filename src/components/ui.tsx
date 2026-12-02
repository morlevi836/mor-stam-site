import Link from "next/link";
import { WORDMARK_PATHS, WORDMARK_VIEWBOX } from "@/lib/wordmark";
import { STOCK_LABEL, type StockStatus } from "@/lib/catalog";
import { SITE, whatsappLink } from "@/lib/site";

export function Quill({ className = "", color = "#A8843C" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 92 96" className={className} aria-hidden="true">
      <path d="M90,2 C62,4 32,26 22,68 C30,66 36,62 40,58 L36,54 L46,52 C62,42 80,26 90,2 Z" fill={color} />
      <path d="M86,6 C66,24 44,48 24,74" stroke="#F5EEDC" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M24,72 L14,90" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** "מכון מור לסת״ם" drawn from the STaM Sefarad font outlines */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} role="img" aria-label={SITE.name}>
      {WORDMARK_PATHS.map((d, i) => (
        <path key={i} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}

export function Logo({ light = false, size = "md" }: { light?: boolean; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-7" : "h-9";
  return (
    <Link href="/" className={`flex items-center gap-3 ${light ? "text-parchment" : "text-ink"}`} aria-label={`${SITE.name} – דף הבית`}>
      <Quill className={size === "sm" ? "h-9 w-9" : "h-11 w-11"} color={light ? "#F5EEDC" : "#A8843C"} />
      <span className="flex flex-col items-start gap-1">
        <Wordmark className={`${h} w-auto`} />
        <span className={`text-[11px] font-semibold ${light ? "text-gold-light" : "text-gold"}`}>{SITE.tagline}</span>
      </span>
    </Link>
  );
}

type BtnProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "gold" | "outline" | "outline-light";
  className?: string;
  external?: boolean;
};
export function Button({ href, children, variant = "primary", className = "", external }: BtnProps) {
  const styles = {
    primary: "bg-ink text-parchment hover:bg-black",
    gold: "bg-gold text-white hover:bg-[#967434]",
    outline: "border-[1.5px] border-ink text-ink hover:bg-ink hover:text-parchment",
    "outline-light": "border-[1.5px] border-gold-light text-parchment hover:bg-gold-light hover:text-ink",
  }[variant];
  const cls = `inline-flex items-center justify-center gap-2 rounded-md px-7 py-3.5 text-[17px] font-bold transition-colors ${styles} ${className}`;
  if (external)
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-10 flex flex-col items-center gap-3 text-center">
      <span className="text-sm font-semibold tracking-wide text-gold">{eyebrow}</span>
      <h2 className="font-serif text-3xl font-bold md:text-[38px]">{title}</h2>
      <Ornament />
    </div>
  );
}

export function Ornament() {
  return (
    <svg width="120" height="10" viewBox="0 0 120 10" aria-hidden="true">
      <rect x="0" y="4.25" width="50" height="1.5" fill="#A8843C" />
      <path d="M60 0L65 5L60 10L55 5Z" fill="#A8843C" />
      <rect x="70" y="4.25" width="50" height="1.5" fill="#A8843C" />
    </svg>
  );
}

/** Placeholder until real photos are added (replace with <Image>) */
export function ImagePlaceholder({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 bg-scroll text-muted ${className}`} role="img" aria-label={caption}>
      <Quill className="h-10 w-10 opacity-60" color="#C9B48A" />
      <span className="px-4 text-center text-sm">{caption}</span>
    </div>
  );
}

export function StockBadge({ status }: { status: StockStatus }) {
  const s = {
    in: "bg-[#E3F2E8] text-[#1F7A45]",
    low: "bg-[#FFF1DC] text-[#9A6A00]",
    mto: "bg-[#EFE9DF] text-muted",
    inquiry: "bg-[#F3E6E7] text-wax",
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${s}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STOCK_LABEL[status]}
    </span>
  );
}

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 3C8.8 3 3 8.6 3 15.6c0 2.4.7 4.7 1.9 6.6L3 29l7-1.8c1.8 1 3.9 1.5 6 1.5 7.2 0 13-5.6 13-12.6S23.2 3 16 3z" fill="currentColor" />
      <path d="M12.2 9.6c-.3-.7-.6-.7-.9-.7h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.4s1.5 3.9 1.7 4.2c.2.3 2.8 4.5 7 6.1 3.5 1.3 4.2 1.1 4.9 1 .8-.1 2.4-1 2.7-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5l-2.8-1.4c-.4-.2-.7-.2-.9.2-.3.4-1.1 1.4-1.3 1.6-.2.3-.5.3-.9.1-.4-.2-1.7-.6-3.3-2-1.2-1.1-2-2.4-2.3-2.8-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.7.1-.3.1-.5 0-.7l-1.2-3z" fill="#25D366" />
    </svg>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href={whatsappLink("שלום מור, הגעתי מהאתר ואשמח לשאול")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="שיחה בוואטסאפ"
      className="fixed bottom-6 left-6 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg transition-transform hover:scale-105"
    >
      <WhatsAppIcon className="h-8 w-8" />
    </a>
  );
}

export function PageTitle({ crumbs, title, intro }: { crumbs: { href?: string; label: string }[]; title: string; intro?: string }) {
  return (
    <section className="bg-parchment">
      <div className="container-site py-12">
        <nav aria-label="פירורי לחם" className="mb-3 text-sm text-muted">
          {crumbs.map((c, i) => (
            <span key={i}>
              {c.href ? <Link href={c.href} className="hover:text-gold">{c.label}</Link> : c.label}
              {i < crumbs.length - 1 && " / "}
            </span>
          ))}
        </nav>
        <h1 className="font-serif text-4xl font-bold md:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-3xl text-lg text-muted">{intro}</p>}
      </div>
    </section>
  );
}
