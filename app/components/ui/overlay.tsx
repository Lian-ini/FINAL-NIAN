"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

const subscribe = () => () => {};
/** true setelah hidrasi (portal hanya bisa dirender di klien). */
function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

/** Kunci scroll body, tutup dengan Esc, kembalikan fokus ke pemicu saat ditutup. */
function useOverlay(open: boolean, onClose: () => void, panel: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      const first = panel.current?.querySelector<HTMLElement>("[data-autofocus], button, a, input, select, textarea");
      first?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        // Fokus tetap di dalam panel
        const nodes = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!nodes.length) return;
        const first = nodes[0]!, last = nodes[nodes.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose, panel]);
}

export function Modal({ open, onClose, title, description, children, footer, size = "md" }: { open: boolean; onClose: () => void; title: string; description?: string; children?: React.ReactNode; footer?: React.ReactNode; size?: "md" | "lg" }) {
  const mounted = useMounted();
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  useOverlay(open, onClose, panel);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-end sm:place-items-center sm:p-6">
          <motion.div className="absolute inset-0 bg-deep/30 backdrop-blur-[2px]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-t`}
            aria-describedby={description ? `${id}-d` : undefined}
            className={`relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] bg-white p-6 shadow-float sm:rounded-[24px] ${size === "lg" ? "sm:max-w-2xl" : "sm:max-w-md"}`}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={`${id}-t`} className="font-display text-xl font-bold text-deep">{title}</h2>
                {description && <p id={`${id}-d`} className="mt-1 text-sm leading-6 text-deep-2">{description}</p>}
              </div>
              <button type="button" onClick={onClose} aria-label="Tutup" className="grid size-10 shrink-0 place-items-center rounded-full text-mute hover:bg-tint hover:text-deep"><X className="size-5" aria-hidden /></button>
            </div>
            {children && <div className="mt-5">{children}</div>}
            {footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Drawer({ open, onClose, title, children, side = "right" }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; side?: "right" | "left" }) {
  const mounted = useMounted();
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  useOverlay(open, onClose, panel);
  if (!mounted) return null;
  const x = side === "right" ? "100%" : "-100%";
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div className="absolute inset-0 bg-deep/25" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-t`}
            className={`absolute inset-y-0 ${side === "right" ? "right-0" : "left-0"} flex w-full max-w-md flex-col bg-white shadow-float`}
            initial={{ x }}
            animate={{ x: 0 }}
            exit={{ x }}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between border-b border-edge px-5 py-4">
              <h2 id={`${id}-t`} className="font-display text-lg font-bold text-deep">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Tutup" className="grid size-10 place-items-center rounded-full text-mute hover:bg-tint hover:text-deep"><X className="size-5" aria-hidden /></button>
            </div>
            <div className="flex-1 overflow-y-auto">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
