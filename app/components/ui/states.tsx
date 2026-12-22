import { CloudOff, RotateCcw, SearchX, Sprout, type LucideIcon } from "lucide-react";

/* ── Skeleton (shimmer mint, mengikuti bentuk konten asli) ─────────── */

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

export function SkeletonCards({ count = 3, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`} role="status" aria-label="Memuat">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-[20px] border border-edge bg-white p-5">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="mt-4 h-4 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
          <Skeleton className="mt-5 h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonKpis({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Memuat">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-[20px] border border-edge bg-white p-5">
          <Skeleton className="size-9 rounded-xl" />
          <Skeleton className="mt-4 h-3 w-24" />
          <Skeleton className="mt-2 h-7 w-36" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-edge bg-white" role="status" aria-label="Memuat tabel">
      <div className="border-b border-edge bg-tint px-5 py-3"><Skeleton className="h-3 w-1/3" /></div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-edge px-5 py-4 last:border-0">
          <Skeleton className="size-9 rounded-xl" />
          <Skeleton className="h-3 flex-1" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonMap({ className = "h-[420px]" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-edge ${className}`} role="status" aria-label="Memuat peta">
      <Skeleton className="absolute inset-0 rounded-none" />
      {[[30, 40], [55, 62], [70, 30], [42, 70]].map(([x, y]) => (
        <span key={`${x}-${y}`} className="absolute size-4 rounded-full bg-white/80 ring-4 ring-mint" style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
    </div>
  );
}

export function SkeletonChart({ className = "h-64" }: { className?: string }) {
  return (
    <div className={`flex items-end gap-2 rounded-[20px] border border-edge bg-white p-5 ${className}`} role="status" aria-label="Memuat grafik">
      {[40, 65, 50, 80, 60, 90, 72].map((h, i) => (
        <div key={i} className="flex-1" style={{ height: `${h}%` }}><Skeleton className="size-full rounded-b-none rounded-t-lg" /></div>
      ))}
    </div>
  );
}

/* ── Empty / error / no-results ────────────────────────────────────── */

export function EmptyState({ title, text, action, icon: Icon = Sprout, compact = false }: { title: string; text?: string; action?: React.ReactNode; icon?: LucideIcon; compact?: boolean }) {
  return (
    <div className={`flex flex-col items-center rounded-[20px] border border-dashed border-leaf/30 bg-tint/60 text-center ${compact ? "px-5 py-8" : "px-6 py-14"}`}>
      <span className="relative grid size-16 place-items-center rounded-3xl bg-white text-leaf shadow-card">
        <Icon className="size-7" aria-hidden />
        <span className="absolute -right-1 -top-1 size-4 rounded-full bg-mint ring-4 ring-tint" aria-hidden />
      </span>
      <h3 className="mt-5 font-display text-lg font-bold text-deep">{title}</h3>
      {text && <p className="mt-1.5 max-w-sm text-sm leading-6 text-deep-2">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function NoResults({ onReset }: { onReset?: () => void }) {
  return (
    <EmptyState
      icon={SearchX}
      compact
      title="Tidak ada yang cocok"
      text="Coba ubah atau hapus filter yang sedang aktif."
      action={onReset && <button type="button" onClick={onReset} className="inline-flex h-11 items-center gap-2 rounded-full border border-leaf/40 bg-white px-5 text-sm font-semibold text-deep hover:border-leaf"><RotateCcw className="size-4" aria-hidden /> Hapus filter</button>}
    />
  );
}

export function ErrorState({ onRetry, text = "Periksa koneksi internet Anda, lalu coba lagi." }: { onRetry?: () => void; text?: string }) {
  return (
    <div className="flex flex-col items-center rounded-[20px] border border-bad/20 bg-bad-soft/40 px-6 py-10 text-center" role="alert">
      <span className="grid size-14 place-items-center rounded-2xl bg-white text-bad shadow-card"><CloudOff className="size-6" aria-hidden /></span>
      <h3 className="mt-4 font-display text-lg font-bold text-deep">Data belum bisa dimuat</h3>
      <p className="mt-1 max-w-sm text-sm text-deep-2">{text}</p>
      {onRetry && <button type="button" onClick={onRetry} className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-leaf px-5 text-sm font-semibold text-white"><RotateCcw className="size-4" aria-hidden /> Coba lagi</button>}
    </div>
  );
}

/** Kerangka halaman detail (galeri + info + panel samping) selagi parameter URL dimuat. */
export function SkeletonDetail() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]" role="status" aria-label="Memuat">
      <div className="grid gap-4"><Skeleton className="aspect-[16/10] w-full rounded-[24px]" /><Skeleton className="h-8 w-3/4" /><Skeleton className="h-24 w-full" /></div>
      <div className="grid content-start gap-4"><Skeleton className="h-28 w-full rounded-[20px]" /><Skeleton className="h-56 w-full rounded-[20px]" /></div>
    </div>
  );
}
