"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { dateTime } from "@/lib/format";

/** Progress bar yang terisi halus saat nilainya berubah. */
export function ProgressBar({ value, tone = "leaf", size = "md", label }: { value: number; tone?: "leaf" | "warn" | "bad"; size?: "sm" | "md" | "lg"; label?: string }) {
  const color = tone === "warn" ? "bg-warn" : tone === "bad" ? "bg-bad" : "bg-leaf";
  const h = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2";
  const v = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={`${h} w-full overflow-hidden rounded-full bg-tint`}>
      <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }} />
    </div>
  );
}

/** Stepper milestone horizontal (menggulir di layar kecil). */
export function Stepper({ steps, current, issueAt }: { steps: readonly string[]; current: number; issueAt?: number }) {
  return (
    <ol className="no-scrollbar relative -mx-1 flex overflow-x-auto px-1 pb-1" aria-label="Tahapan">
      {steps.map((label, i) => {
        const done = i < current;
        const now = i === current;
        const issue = issueAt === i;
        return (
          <li key={label} className="flex min-w-[92px] flex-1 flex-col items-center text-center" aria-current={now ? "step" : undefined}>
            <div className="relative flex w-full items-center justify-center">
              {i > 0 && (
                <span className="absolute right-1/2 top-1/2 h-1 w-full -translate-y-1/2 overflow-hidden rounded-full bg-edge">
                  <motion.span className="block h-full bg-leaf" initial={{ width: 0 }} animate={{ width: i <= current ? "100%" : "0%" }} transition={{ duration: 0.6, delay: i * 0.12 }} />
                </span>
              )}
              <motion.span
                className={`relative z-10 grid size-9 place-items-center rounded-full border-2 text-sm font-bold ${issue ? "border-bad bg-bad-soft text-bad" : done ? "border-leaf bg-leaf text-white" : now ? "border-leaf bg-mint text-leaf-dark" : "border-edge bg-white text-mute"}`}
                initial={false}
                animate={now ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={{ duration: 1.6, repeat: now ? Infinity : 0, repeatDelay: 1.2 }}
              >
                {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
              </motion.span>
            </div>
            <span className={`mt-2 px-1 text-xs font-semibold ${now ? "text-deep" : done ? "text-deep-2" : "text-mute"}`}>{label}</span>
            <span className="sr-only">{done ? "selesai" : now ? "tahap saat ini" : "belum"}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Stepper wizard ringkas: "Langkah 2 dari 5" + batang segmen. */
export function WizardProgress({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-deep">{steps[current]}</p>
        <p className="num text-xs font-medium text-mute">Langkah {current + 1} dari {steps.length}</p>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden>
        {steps.map((s, i) => (
          <span key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-edge">
            <motion.span className="block h-full bg-leaf" initial={false} animate={{ width: i <= current ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
          </span>
        ))}
      </div>
    </div>
  );
}

export type TimelineItem = { label: string; who?: string; at?: string; done: boolean; issue?: boolean };

/** Timeline vertikal untuk jejak audit. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative">
      {items.map((it, i) => (
        <li key={it.label + i} className="relative flex gap-4 pb-6 last:pb-0">
          {i < items.length - 1 && <span className={`absolute left-[13px] top-7 h-[calc(100%-20px)] w-0.5 ${items[i + 1]?.done ? "bg-leaf" : "bg-edge"}`} aria-hidden />}
          <span className={`relative z-10 grid size-7 shrink-0 place-items-center rounded-full border-2 ${it.issue ? "border-bad bg-bad-soft text-bad" : it.done ? "border-leaf bg-leaf text-white" : "border-edge bg-white"}`}>
            {it.done && !it.issue && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
            {it.issue && <span className="text-xs font-bold">!</span>}
          </span>
          <div className="min-w-0 pt-0.5">
            <p className={`font-semibold ${it.done ? "text-deep" : "text-mute"}`}>{it.label}</p>
            {it.who && <p className="text-sm text-deep-2">{it.who}</p>}
            <p className="num text-xs text-mute">{it.at && it.done ? dateTime(it.at) : "Belum terjadi"}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
