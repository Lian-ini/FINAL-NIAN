import type { LucideIcon } from "lucide-react";
import { Illustrative } from "./badge";

export function Card({ children, className = "", as: Tag = "div", ...rest }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "article" | "li" } & React.HTMLAttributes<HTMLElement>) {
  return <Tag className={`min-w-0 rounded-[20px] border border-edge bg-white shadow-card ${className}`} {...rest}>{children}</Tag>;
}

export function CardHead({ title, hint, action, icon: Icon }: { title: string; hint?: string; action?: React.ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint text-leaf"><Icon className="size-[18px]" aria-hidden /></span>}
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold leading-tight text-deep">{title}</h2>
          {hint && <p className="mt-0.5 text-sm text-mute">{hint}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/** Kartu KPI. `value` boleh berupa node (mis. <Counter/>). */
export function KpiCard({ label, value, hint, icon: Icon, illustrative = true, trend }: { label: string; value: React.ReactNode; hint?: string; icon?: LucideIcon; illustrative?: boolean; trend?: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-2">
        {Icon ? <span className="grid size-9 place-items-center rounded-xl bg-mint text-leaf"><Icon className="size-[18px]" aria-hidden /></span> : <span />}
        {illustrative && <Illustrative />}
      </div>
      <p className="mt-4 text-sm font-medium text-deep-2">{label}</p>
      <p className="num mt-1 font-display text-[28px] font-bold leading-tight tracking-[-.02em] text-deep">{value}</p>
      {(hint || trend) && (
        <p className="mt-1 text-xs text-mute">
          {trend && <span className="mr-1 font-semibold text-leaf-dark">{trend}</span>}
          {hint}
        </p>
      )}
    </Card>
  );
}
