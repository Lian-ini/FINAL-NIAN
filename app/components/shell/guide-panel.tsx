"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HelpCircle, Lightbulb, X } from "lucide-react";
import type { Guide } from "./guides";

/**
 * Status panduan per halaman (localStorage): terbuka otomatis pada kunjungan pertama,
 * bisa disembunyikan, dan dibuka lagi lewat tombol "Bantuan" di bar atas.
 */
const KEY = "eg_guide_hidden";
const listeners = new Set<() => void>();
let cache: string | null = null;
const read = () => { if (cache === null) { try { cache = localStorage.getItem(KEY) ?? "[]"; } catch { cache = "[]"; } } return cache; };
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

function hiddenList(): string[] { try { return JSON.parse(read()) as string[]; } catch { return []; } }
export function setGuideHidden(key: string, hidden: boolean) {
  const list = hiddenList().filter((k) => k !== key);
  if (hidden) list.push(key);
  cache = JSON.stringify(list);
  try { localStorage.setItem(KEY, cache); } catch { /* abaikan */ }
  listeners.forEach((l) => l());
}

/** true = panduan halaman ini sedang terbuka. Di server selalu false (tidak ada lompatan hidrasi). */
export function useGuideOpen(key: string | undefined) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  if (!key || raw === null) return false;
  try { return !(JSON.parse(raw) as string[]).includes(key); } catch { return true; }
}

export function GuidePanel({ guideKey, title, guide, big }: { guideKey: string; title: string; guide: Guide; big: boolean }) {
  const open = useGuideOpen(guideKey);
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.section
          aria-label={`Cara pakai halaman ${title}`}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="mb-6 rounded-[22px] border border-info/25 bg-info-soft/60 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-info-ink shadow-card"><HelpCircle className="size-5" aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[.14em] text-info-ink">Cara pakai halaman ini</p>
                <p className={`mt-1 text-deep ${big ? "text-base" : "text-[15px]"}`}>{guide.what}</p>
                <ol className="mt-3 grid gap-2">
                  {guide.steps.map((s, i) => (
                    <li key={s} className={`flex gap-2.5 text-deep ${big ? "text-base" : "text-sm"}`}>
                      <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-info-ink ring-1 ring-info/30">{i + 1}</span>
                      <span className="pt-0.5">{s}</span>
                    </li>
                  ))}
                </ol>
                {guide.tip && <p className="mt-3 flex items-start gap-2 rounded-xl bg-white/70 px-3 py-2 text-sm text-deep-2"><Lightbulb className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden /> {guide.tip}</p>}
                <button type="button" onClick={() => setGuideHidden(guideKey, true)} className="mt-3 min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-info-ink ring-1 ring-info/30 hover:bg-info-soft">
                  Mengerti, sembunyikan panduan
                </button>
              </div>
              <button type="button" onClick={() => setGuideHidden(guideKey, true)} aria-label="Tutup panduan" className="grid size-10 shrink-0 place-items-center rounded-full text-info-ink hover:bg-white"><X className="size-5" aria-hidden /></button>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
