"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import type { Program } from "@/lib/domain/types";
import { DemoMap } from "../ui/demo-map";
import { PROGRAM_TONE, ProgramPreview } from "../domain/activity-explorer";

/** Peta lokasi program dengan pin status + kartu pratinjau. */
export function PortfolioMap({ programs, className = "h-[360px]" }: { programs: Program[]; className?: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const p = programs.find((x) => x.id === sel);
  return (
    <div className="relative">
      <DemoMap
        points={programs.map((x) => ({ id: x.id, lat: x.lat, lng: x.lng, label: `${x.title}, ${x.regency}`, tone: PROGRAM_TONE[x.status] }))}
        selectedId={sel}
        onSelect={setSel}
        className={className}
      />
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-deep-2" aria-label="Legenda">
        {([["bg-ok", "Berjalan"], ["bg-warn", "Perlu perhatian"], ["bg-info", "Menunggu dana"], ["bg-draft", "Selesai"]] as const).map(([c, l]) => (
          <span key={l} className="inline-flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${c}`} /> {l}</span>
        ))}
      </div>
      <AnimatePresence>{p && <ProgramPreview key={p.id} program={p} onClose={() => setSel(null)} />}</AnimatePresence>
    </div>
  );
}
