import Image from "next/image";
import { Fish, Recycle, Sprout, SunMedium, Trees, Waves, type LucideIcon } from "lucide-react";
import { SECTORS } from "@/lib/domain/labels";
import type { Sector } from "@/lib/domain/types";

export const SECTOR_ICON: Record<Sector, LucideIcon> = {
  mangrove: Waves,
  reforestasi: Trees,
  energi: SunMedium,
  sampah: Recycle,
  laut: Fish,
  pertanian: Sprout,
};

export function SectorTag({ sector, className = "" }: { sector: Sector; className?: string }) {
  const Icon = SECTOR_ICON[sector];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-deep ${className}`}>
      <Icon className="size-3.5 text-leaf-dark" aria-hidden /> {SECTORS[sector].short}
    </span>
  );
}

/** Foto sektor; bila belum ada foto lapangan, tampilkan placeholder bergaris dengan ikon sektor. */
export function SectorPhoto({ sector, src, alt, sizes, className = "", preload = false }: { sector: Sector; src?: string | null; alt: string; sizes: string; className?: string; preload?: boolean }) {
  const photo = src === undefined ? SECTORS[sector].photo : src;
  if (photo) {
    return (
      <div className={`relative overflow-hidden bg-tint ${className}`}>
        <Image src={photo} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
      </div>
    );
  }
  const Icon = SECTOR_ICON[sector];
  return (
    <div role="img" aria-label={`${alt} (foto belum tersedia)`} className={`relative grid place-items-center overflow-hidden bg-gradient-to-br from-mint via-tint to-white ${className}`}>
      <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(circle_at_1px_1px,rgb(22_163_74/.18)_1px,transparent_0)] [background-size:16px_16px]" />
      <span className="relative grid size-14 place-items-center rounded-2xl bg-white text-leaf shadow-card"><Icon className="size-7" aria-hidden /></span>
    </div>
  );
}
