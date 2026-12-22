"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import type { Sector } from "@/lib/domain/types";
import { SectorPhoto } from "./sector";

/** Galeri foto bukti: foto utama + thumbnail, navigasi panah & keyboard. */
export function PhotoGallery({ photos, alt, sector, geotag }: { photos: string[]; alt: string; sector: Sector; geotag: string }) {
  const [i, setI] = useState(0);
  if (photos.length === 0) {
    return <SectorPhoto sector={sector} src={null} alt={alt} sizes="(max-width: 1024px) 100vw, 720px" className="aspect-[16/10] rounded-[24px]" />;
  }
  const go = (d: number) => setI((x) => (x + d + photos.length) % photos.length);
  return (
    <div onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-tint">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Image src={photos[i]!} alt={`${alt} — foto ${i + 1} dari ${photos.length}`} fill sizes="(max-width: 1024px) 100vw, 720px" preload={i === 0} className="object-cover" />
          </motion.div>
        </AnimatePresence>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 font-mono text-xs text-deep shadow-card"><MapPin className="size-3.5 text-leaf" aria-hidden /> {geotag}</span>
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Foto sebelumnya" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-deep shadow-card hover:bg-white"><ChevronLeft className="size-5" aria-hidden /></button>
            <button type="button" onClick={() => go(1)} aria-label="Foto berikutnya" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-deep shadow-card hover:bg-white"><ChevronRight className="size-5" aria-hidden /></button>
            <span className="num absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-deep">{String(i + 1).padStart(2, "0")}/{String(photos.length).padStart(2, "0")}</span>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <div className="mt-3 flex gap-2">
          {photos.map((src, j) => (
            <button key={src + j} type="button" onClick={() => setI(j)} aria-label={`Lihat foto ${j + 1}`} aria-pressed={i === j} className={`relative h-16 w-24 overflow-hidden rounded-xl ring-2 transition ${i === j ? "ring-leaf" : "ring-transparent opacity-70 hover:opacity-100"}`}>
              <Image src={src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
