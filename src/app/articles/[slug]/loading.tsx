import { Skeleton } from "@/components/Loader";

export default function Loading() {
  return (
    <div role="status" aria-label="טוען מאמר">
      <div className="paper border-b border-line bg-parchment">
        <div className="container-site grid items-center gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-16">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-7 w-28 rounded-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-3/4" />
            <Skeleton className="h-5 w-full" />
          </div>
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        </div>
      </div>
      <div className="mx-auto flex max-w-[720px] flex-col gap-4 px-6 py-14">
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className={`h-5 ${i % 4 === 3 ? "mt-6 h-8 w-1/2" : i % 3 === 2 ? "w-4/5" : "w-full"}`} />
        ))}
      </div>
    </div>
  );
}
