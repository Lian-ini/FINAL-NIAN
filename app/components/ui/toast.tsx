"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, BadgeCheck, Info, X, XCircle } from "lucide-react";

type ToastTone = "ok" | "warn" | "bad" | "info";
type ToastInput = { title: string; body?: string; tone?: ToastTone; leaves?: boolean; action?: { label: string; onClick: () => void } };
type ToastItem = ToastInput & { id: number };

const noopSubscribe = () => () => {};

const Ctx = createContext<{ toast: (t: ToastInput) => void } | null>(null);

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast harus dipakai di dalam <Providers>");
  return ctx.toast;
}

const ICONS = { ok: BadgeCheck, warn: AlertTriangle, bad: XCircle, info: Info };
const ICON_CLASS = { ok: "bg-mint text-leaf", warn: "bg-warn-soft text-warn-ink", bad: "bg-bad-soft text-bad", info: "bg-info-soft text-info-ink" };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [burst, setBurst] = useState(0);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const toast = useCallback((t: ToastInput) => {
    const id = ++seq.current;
    setItems((xs) => [...xs.slice(-2), { ...t, id }]);
    if (t.leaves) setBurst(id);
    setTimeout(() => dismiss(id), t.action ? 6500 : 4200);
  }, [dismiss]);

  const value = useMemo(() => ({ toast }), [toast]);
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  return (
    <Ctx.Provider value={value}>
      {children}
      {mounted && createPortal(
        <>
          <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:right-6 lg:left-auto lg:items-end" aria-live="polite" role="status">
            <AnimatePresence initial={false}>
              {items.map((t) => {
                const tone = t.tone ?? "ok";
                const Icon = ICONS[tone];
                return (
                  <motion.div
                    key={t.id}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-edge bg-white p-3.5 shadow-float"
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${ICON_CLASS[tone]}`}><Icon className="size-5" aria-hidden /></span>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="font-semibold text-deep">{t.title}</p>
                      {t.body && <p className="mt-0.5 text-sm text-deep-2">{t.body}</p>}
                      {t.action && (
                        <button type="button" className="mt-1.5 text-sm font-semibold text-leaf-dark hover:underline" onClick={() => { t.action!.onClick(); dismiss(t.id); }}>
                          {t.action.label}
                        </button>
                      )}
                    </div>
                    <button type="button" onClick={() => dismiss(t.id)} aria-label="Tutup notifikasi" className="grid size-8 shrink-0 place-items-center rounded-full text-mute hover:bg-tint"><X className="size-4" aria-hidden /></button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          <LeafBurst trigger={burst} />
        </>,
        document.body,
      )}
    </Ctx.Provider>
  );
}

/** Hujan daun kecil (±1,6 detik) untuk momen sukses: milestone terverifikasi, dana cair. */
export function LeafBurst({ trigger }: { trigger: number }) {
  const reduce = useReducedMotion();
  if (!trigger || reduce) return null;
  const leaves = Array.from({ length: 16 }, (_, i) => {
    // Nilai acak deterministik per daun (cukup untuk dekorasi).
    const r = (n: number) => ((Math.sin(trigger * 97 + i * 13.7 + n) + 1) / 2);
    return { x: 8 + r(1) * 84, delay: r(2) * 0.35, rot: r(3) * 360, drift: (r(4) - 0.5) * 120, size: 12 + r(5) * 10, hue: r(6) > 0.5 ? "#16A34A" : "#4ADE80" };
  });
  return (
    <div key={trigger} className="pointer-events-none fixed inset-0 z-[95] overflow-hidden" aria-hidden>
      {leaves.map((l, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 20 20"
          width={l.size}
          height={l.size}
          className="absolute top-0"
          style={{ left: `${l.x}%` }}
          initial={{ y: -30, opacity: 0, rotate: l.rot }}
          animate={{ y: "55vh", x: l.drift, opacity: [0, 1, 1, 0], rotate: l.rot + 220 }}
          transition={{ duration: 1.6, delay: l.delay, ease: "easeOut" }}
        >
          <path d="M10 1 C15 4 17 10 10 19 C3 10 5 4 10 1 Z" fill={l.hue} />
        </motion.svg>
      ))}
    </div>
  );
}
