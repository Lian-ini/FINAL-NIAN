"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CornerDownLeft, MapPin, Search, Sprout } from "lucide-react";
import type { Area } from "@/lib/areas";
import type { SearchEntry } from "@/lib/domain/types";
import { allItems } from "./nav-config";

type Cmd = { id: string; label: string; hint: string; href: string; group: string; icon: React.ComponentType<{ className?: string }> };

/** Palet perintah ⌘K / Ctrl+K: lompat ke halaman, program, atau kegiatan. */
const GROUP_ICON: Record<SearchEntry["group"], Cmd["icon"]> = { Program: Sprout, Kegiatan: MapPin };

export function CommandPalette({ area, entries, open, onClose }: { area: Area; entries: SearchEntry[]; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const all = useMemo<Cmd[]>(() => [
    ...allItems(area).map((n) => ({ id: n.href, label: n.label, hint: n.desc, href: n.href, group: "Navigasi", icon: n.icon })),
    ...entries.map((e) => ({ ...e, icon: GROUP_ICON[e.group] })),
  ], [area, entries]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (t ? all.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(t)) : all.filter((c) => c.group !== "Kegiatan")).slice(0, 12);
  }, [q, all]);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => input.current?.focus(), 20);
    return () => { clearTimeout(t); prev?.focus?.(); };
  }, [open]);

  const go = (c: Cmd | undefined) => { if (!c) return; onClose(); setQ(""); router.push(c.href); };

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] grid items-start justify-items-center px-4 pt-[12vh]">
          <motion.div className="absolute inset-0 bg-deep/25 backdrop-blur-[2px]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Cari dan lompat"
            className="relative w-full max-w-xl overflow-hidden rounded-[22px] border border-edge bg-white shadow-float"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(results.length - 1, x + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
              if (e.key === "Enter") { e.preventDefault(); go(results[i]); }
            }}
          >
            <div className="flex items-center gap-3 border-b border-edge px-4">
              <Search className="size-5 text-mute" aria-hidden />
              <input
                ref={input}
                value={q}
                onChange={(e) => { setQ(e.target.value); setI(0); }}
                placeholder="Cari halaman, program, atau kegiatan…"
                aria-label="Kata kunci"
                aria-controls="cmd-list"
                aria-activedescendant={results[i] ? `cmd-${results[i]!.id}` : undefined}
                className="h-14 flex-1 border-0 bg-transparent text-base text-deep outline-none focus:ring-0"
                style={{ backgroundColor: "transparent" }}
              />
              <kbd className="rounded-md border border-edge px-1.5 py-0.5 text-[11px] text-mute">Esc</kbd>
            </div>
            <ul id="cmd-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-mute">Tidak ada hasil untuk “{q}”.</li>}
              {results.map((c, idx) => {
                const Icon = c.icon;
                const on = idx === i;
                return (
                  <li key={c.group + c.id} id={`cmd-${c.id}`} role="option" aria-selected={on}>
                    <button type="button" onMouseEnter={() => setI(idx)} onClick={() => go(c)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${on ? "bg-mint/70" : ""}`}>
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tint text-leaf"><Icon className="size-[18px]" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-deep">{c.label}</span>
                        <span className="block truncate text-xs text-mute">{c.hint}</span>
                      </span>
                      {on ? <CornerDownLeft className="size-4 text-leaf" aria-hidden /> : <ArrowRight className="size-4 text-edge" aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
