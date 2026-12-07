import { MEM_PATH } from "@/lib/wordmark";

/** The letter mem being written in ink – used while pages load */
export function InkLoader({ label = "רגע, הקלף נפרש…", className = "" }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-5 py-24 text-gold ${className}`}>
      <div className="relative">
        <svg viewBox="1930 885 946 1143" className="ink-draw h-24 w-20" aria-hidden="true">
          <path d={MEM_PATH} pathLength={1} />
        </svg>
        <span className="absolute -inset-6 -z-10 rounded-full bg-gold/10 blur-xl" aria-hidden="true" />
      </div>
      <p className="font-serif text-lg text-muted">{label}</p>
    </div>
  );
}

/** Shimmering placeholder block */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

/** Placeholder product card */
export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <Skeleton className="aspect-[8/7] w-full rounded-none" />
      <div className="flex flex-col gap-3 p-5">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}

/** Placeholder page title band */
export function TitleSkeleton() {
  return (
    <div className="paper border-b border-line bg-parchment">
      <div className="container-site flex flex-col gap-4 py-14">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-5 w-full max-w-2xl" />
      </div>
    </div>
  );
}
