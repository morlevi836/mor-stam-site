import Link from "next/link";
import FadeImg from "./FadeImg";
import { WORDMARK_PATHS, WORDMARK_VIEWBOX } from "@/lib/wordmark";
import { STOCK_LABEL, type Product, type StockStatus } from "@/lib/catalog";
import { SITE } from "@/lib/site";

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
  const h = size === "sm" ? "h-7" : "h-6 sm:h-7 md:h-9";
  return (
    <Link href="/" className={`flex min-w-0 shrink items-center gap-2 md:gap-3 ${light ? "text-parchment" : "text-ink"}`} aria-label={`${SITE.name}, ${SITE.tagline} – לדף הבית`}>
      <Quill className={size === "sm" ? "h-9 w-9 shrink-0" : "h-8 w-8 shrink-0 md:h-11 md:w-11"} color={light ? "#F5EEDC" : "#A8843C"} />
      <span className="flex min-w-0 flex-col items-start gap-0.5 md:gap-1">
        <Wordmark className={`${h} w-auto max-w-full`} />
        <span className={`truncate text-[10px] font-semibold sm:text-[11px] ${light ? "text-gold-light" : "text-gold"}`}>{SITE.tagline}</span>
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
  className = `shine ${className}`;
  const styles = {
    primary: "bg-ink text-parchment hover:bg-black",
    gold: "bg-gold text-white hover:bg-[#6c521f]",
    outline: "border-[1.5px] border-ink text-ink hover:bg-ink hover:text-parchment",
    "outline-light": "border-[1.5px] border-gold-light text-parchment hover:bg-gold-light hover:text-ink",
  }[variant];
  const cls = `press inline-flex items-center justify-center gap-2 rounded-md px-7 py-3.5 text-[17px] font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(30,26,22,.55)] active:translate-y-0 active:shadow-none ${styles} ${className}`;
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

export function SectionHeading({ eyebrow, title, intro, light = false }: { eyebrow: string; title: string; intro?: string; light?: boolean }) {
  return (
    <div className="mb-8 flex flex-col items-center gap-3 text-center md:mb-12">
      <span className={`flex items-center gap-3 text-sm font-semibold tracking-[0.2em] ${light ? "text-gold-light" : "text-gold"}`}>
        <span className="h-px w-8 bg-current opacity-60" />
        {eyebrow}
        <span className="h-px w-8 bg-current opacity-60" />
      </span>
      <h2 className="font-serif text-[28px] font-bold leading-tight md:text-4xl lg:text-[42px]">{title}</h2>
      {intro && <p className={`max-w-2xl text-lg ${light ? "text-gold-light" : "text-muted"}`}>{intro}</p>}
      <Ornament />
    </div>
  );
}

/** Gold divider: line · diamond with dots · line */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg width="180" height="16" viewBox="0 0 180 16" aria-hidden="true" className={`mx-auto block ${className}`}>
      <defs>
        <linearGradient id="orn-l" x1="0" x2="1">
          <stop offset="0" stopColor="#A8843C" stopOpacity="0" />
          <stop offset="1" stopColor="#A8843C" />
        </linearGradient>
        <linearGradient id="orn-r" x1="1" x2="0">
          <stop offset="0" stopColor="#A8843C" stopOpacity="0" />
          <stop offset="1" stopColor="#A8843C" />
        </linearGradient>
      </defs>
      <rect x="0" y="7.4" width="70" height="1.2" fill="url(#orn-l)" />
      <circle cx="76" cy="8" r="1.6" fill="#A8843C" />
      <path d="M90 1L97 8L90 15L83 8Z" fill="none" stroke="#A8843C" strokeWidth="1.3" />
      <path d="M90 5L93 8L90 11L87 8Z" fill="#A8843C" />
      <circle cx="104" cy="8" r="1.6" fill="#A8843C" />
      <rect x="110" y="7.4" width="70" height="1.2" fill="url(#orn-r)" />
    </svg>
  );
}

/** Product photo from the admin, or a placeholder */
export function ProductImage({ p, className = "" }: { p: Pick<Product, "imageUrl" | "imageCaption" | "title">; className?: string }) {
  if (p.imageUrl)
    return <FadeImg src={p.imageUrl} alt={p.title} className={`object-cover ${className}`} loading="lazy" />;
  return <ImagePlaceholder caption={p.imageCaption} className={className} />;
}

/** A picture uploaded in the admin, or a placeholder until one is uploaded */
export function Picture({ src, caption, className = "" }: { src?: string | null; caption: string; className?: string }) {
  if (src)
    return <FadeImg src={src} alt={caption.replace(/^תמונה:\s*/, "")} className={`object-cover ${className}`} loading="lazy" />;
  return <ImagePlaceholder caption={caption} className={className} />;
}

/** Placeholder until real photos are added */
export function ImagePlaceholder({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <div className={`paper relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-scroll text-muted ${className}`} role="img" aria-label={caption}>
      <span aria-hidden="true" className="font-stam pointer-events-none absolute inset-0 flex select-none items-center justify-center text-[9rem] leading-none text-gold/10">
        {caption.replace(/^תמונה:\s*/, "").trim()[0] ?? "א"}
      </span>
      <Quill className="relative h-10 w-10 opacity-60" color="#C9B48A" />
      <span className="relative px-4 text-center text-sm">{caption}</span>
    </div>
  );
}

export function StockBadge({ status }: { status: StockStatus | "out" }) {
  const s = {
    out: "bg-[#ECECEC] text-[#555]",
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

export function PageTitle({ crumbs, title, intro }: { crumbs: { href?: string; label: string }[]; title: string; intro?: string }) {
  return (
    <section className="paper relative overflow-hidden border-b border-line bg-parchment">
      <span aria-hidden="true" className="font-stam pointer-events-none absolute -top-6 left-4 select-none text-[140px] leading-none text-gold/10 md:-top-8 md:left-24 md:text-[220px]">
        {title.trim()[0]}
      </span>
      <div className="container-site relative py-10 md:py-14">
        <nav aria-label="פירורי לחם" className="mb-3 text-sm text-muted">
          {crumbs.map((c, i) => (
            <span key={i}>
              {c.href ? <Link href={c.href} className="hover:text-gold">{c.label}</Link> : c.label}
              {i < crumbs.length - 1 && " / "}
            </span>
          ))}
        </nav>
        <h1 className="font-serif text-[34px] font-black leading-tight md:text-5xl lg:text-[56px]">{title}</h1>
        <div className="mt-3 h-[3px] w-16 rounded bg-gradient-to-l from-gold to-gold-light" />
        {intro && <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{intro}</p>}
      </div>
    </section>
  );
}
