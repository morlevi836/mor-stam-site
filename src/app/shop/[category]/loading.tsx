import { ProductCardSkeleton, Skeleton, TitleSkeleton } from "@/components/Loader";

export default function Loading() {
  return (
    <div role="status" aria-label="טוען את החנות">
      <TitleSkeleton />
      <div className="container-site flex flex-col gap-8 py-10">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-28 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 md:gap-7 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
