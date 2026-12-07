import { Skeleton } from "@/components/Loader";

export default function Loading() {
  return (
    <div role="status" aria-label="טוען את המוצר" className="container-site py-10">
      <Skeleton className="mb-8 h-4 w-56" />
      <div className="grid gap-12 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex flex-col gap-3 rounded-xl border border-line p-4">
              <Skeleton className="h-6 w-32" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 4 }, (_, j) => (
                  <Skeleton key={j} className="h-12 w-24" />
                ))}
              </div>
            </div>
          ))}
          <Skeleton className="h-14 w-full" />
        </div>
      </div>
    </div>
  );
}
