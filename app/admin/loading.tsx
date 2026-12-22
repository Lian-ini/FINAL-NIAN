import { Skeleton, SkeletonChart, SkeletonKpis } from "../components/ui/states";

export default function Loading() {
  return (
    <div className="grid gap-6" role="status" aria-label="Memuat halaman">
      <div><Skeleton className="h-4 w-40" /><Skeleton className="mt-3 h-9 w-72" /></div>
      <SkeletonKpis count={6} />
      <SkeletonChart className="h-72" />
    </div>
  );
}
