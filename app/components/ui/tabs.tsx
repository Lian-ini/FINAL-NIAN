"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { HelpCircle, type LucideIcon } from "lucide-react";

type Tab<T extends string> = { value: T; label: string; icon?: LucideIcon; count?: number };

/** Tab dengan garis bawah hijau yang bergeser (layoutId). Navigasi panah kiri/kanan. */
export function Tabs<T extends string>({ tabs, value, onChange, label, variant = "underline" }: { tabs: Tab<T>[]; value: T; onChange: (v: T) => void; label: string; variant?: "underline" | "pill" }) {
  const id = useId();
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = tabs.findIndex((t) => t.value === value);
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]!;
    onChange(next.value);
    document.getElementById(`${id}-${next.value}`)?.focus();
  };
  const pill = variant === "pill";
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className={`no-scrollbar flex overflow-x-auto ${pill ? "gap-1 rounded-full bg-tint p-1" : "gap-1 border-b border-edge"}`}>
      {tabs.map(({ value: v, label: l, icon: Icon, count }) => {
        const on = v === value;
        return (
          <button
            key={v}
            id={`${id}-${v}`}
            role="tab"
            type="button"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(v)}
            className={`relative flex min-h-11 shrink-0 items-center gap-2 px-4 text-sm font-semibold transition ${pill ? "rounded-full" : "-mb-px"} ${on ? "text-deep" : "text-mute hover:text-deep"}`}
          >
            {on && (pill
              ? <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-full bg-white shadow-card" transition={{ type: "spring", stiffness: 500, damping: 40 }} />
              : <motion.span layoutId={`${id}-bar`} className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-leaf" transition={{ type: "spring", stiffness: 500, damping: 40 }} />)}
            <span className="relative flex items-center gap-2">
              {Icon && <Icon className={`size-4 ${on ? "text-leaf" : ""}`} aria-hidden />}
              {l}
              {count !== undefined && <span className="num rounded-full bg-tint px-1.5 text-xs text-mute">{count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Istilah dengan penjelasan (mis. "Termin") — tooltip saat hover/fokus, terbaca screen reader. */
export function Term({ children, tip }: { children: React.ReactNode; tip: string }) {
  const id = useId();
  return (
    <span className="group relative inline-flex items-center gap-1">
      <span className="underline decoration-leaf/50 decoration-dotted underline-offset-4">{children}</span>
      <button type="button" aria-describedby={id} aria-label={`Apa itu ${typeof children === "string" ? children : "istilah ini"}?`} className="grid size-6 place-items-center rounded-full text-mute hover:text-leaf-dark focus-visible:text-leaf-dark">
        <HelpCircle className="size-4" aria-hidden />
      </button>
      <span id={id} role="tooltip" className="pointer-events-none absolute bottom-full left-0 z-40 mb-2 hidden w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-deep px-3 py-2 text-left text-xs font-normal leading-5 text-white shadow-float group-hover:block group-focus-within:block">
        {tip}
      </span>
    </span>
  );
}

export const TERMIN_TIP = "Termin adalah pembayaran bertahap. Dana dibagi beberapa bagian dan setiap bagian cair setelah kegiatan sebelumnya diperiksa.";
