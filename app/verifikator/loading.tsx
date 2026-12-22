import { Skeleton } from "../components/ui/states";

export default function Loading() {
  return (
    <div className="grid gap-4" role="status" aria-label="Memuat halaman">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-44 w-full rounded-[24px]" />
      <div className="grid grid-cols-3 gap-3"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
      <Skeleton className="h-32 w-full rounded-[20px]" />
    </div>
  );
}
