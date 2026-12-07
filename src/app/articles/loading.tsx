import { Skeleton, TitleSkeleton } from "@/components/Loader";

export default function Loading() {
  return (
    <div role="status" aria-label="טוען מאמרים">
      <TitleSkeleton />
      <div className="container-site flex flex-col gap-12 py-14">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <Skeleton className="aspect-[16/10] w-full" />
              <Skeleton className="h-7 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
