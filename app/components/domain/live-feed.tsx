"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Banknote, Camera, ShieldCheck } from "lucide-react";
import type { FeedItem } from "@/lib/domain/types";
import { relTime } from "@/lib/format";

const ICON = { lapor: Camera, verif: ShieldCheck, dana: Banknote };
const ICON_CLASS = { lapor: "bg-mint text-leaf", verif: "bg-info-soft text-info-ink", dana: "bg-warn-soft text-warn-ink" };

/**
 * Feed aktivitas "langsung": item baru meluncur masuk dari atas setiap beberapa detik
 * (demo: memutar ulang data yang ada). Berhenti bila pengguna memilih kurangi gerak.
 */
export function LiveFeed({ items, limit = 6, live = true }: { items: FeedItem[]; limit?: number; live?: boolean }) {
  const reduce = useReducedMotion();
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (!live || reduce || items.length <= limit) return;
    const t = setInterval(() => setOffset((o) => (o + 1) % items.length), 4200);
    return () => clearInterval(t);
  }, [live, reduce, items.length, limit]);

  // Rotasi: item "terbaru" berpindah ke atas, terasa seperti feed langsung.
  const visible = Array.from({ length: Math.min(limit, items.length) }, (_, i) => items[(i - offset + items.length * 10) % items.length]!);

  return (
    <ol className="grid gap-2" aria-live="off">
      <AnimatePresence initial={false}>
        {visible.map((it, i) => {
          const Icon = ICON[it.kind];
          return (
            <motion.li key={it.id} layout initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: "easeOut" }}>
              <Link href={it.href} className={`flex items-start gap-3 rounded-2xl border p-3 transition hover:border-leaf/40 hover:bg-tint/60 ${i === 0 && live ? "border-leaf/30 bg-mint/40" : "border-edge bg-white"}`}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${ICON_CLASS[it.kind]}`}><Icon className="size-[18px]" aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-5 text-deep">{it.text}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-mute">
                    {relTime(it.at)}
                    {it.status && <span className="inline-flex items-center gap-1 font-semibold text-leaf-dark"><BadgeCheck className="size-3.5" aria-hidden /> {it.status}</span>}
                  </span>
                </span>
              </Link>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}

