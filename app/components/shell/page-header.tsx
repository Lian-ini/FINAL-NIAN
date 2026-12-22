import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Breadcrumb + judul halaman + satu aksi utama di kanan. */
export function PageHeader({ crumbs = [], title, description, action, eyebrow }: { crumbs?: Array<[string, string?]>; title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; eyebrow?: React.ReactNode }) {
  return (
    <header className="mb-6 sm:mb-8">
      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-2">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-mute">
            {crumbs.map(([label, href], i) => (
              <li key={label} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                {href ? <Link href={href} className="hover:text-leaf-dark">{label}</Link> : <span aria-current="page" className="text-deep-2">{label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow}
          <h1 className="font-display text-balance text-[28px] font-bold leading-tight tracking-[-.03em] text-deep sm:text-[34px]">{title}</h1>
          {description && <div className="mt-1.5 max-w-2xl text-deep-2">{description}</div>}
        </div>
        {action && <div className="flex shrink-0 gap-2">{action}</div>}
      </div>
    </header>
  );
}
