import Image from "next/image";
import { X } from "lucide-react";
import { STAGE_META } from "@/lib/map/project-stage";
import type { ProjectProperties } from "@/lib/map/types";
import { formatCategory, formatDate, formatRupiah } from "./format";
import { StageBadge } from "./stage-badge";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-2 p-3">
      <p className="text-[10px] font-semibold text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-ink">{value}</p>
    </div>
  );
}

/** Panel detail: bottom sheet di seluler, panel samping di layar lebar. */
export function ProjectDetail({ project, onClose }: { project: ProjectProperties; onClose: () => void }) {
  return (
    <aside
      aria-label={`Detail ${project.title}`}
      className="fixed inset-x-0 bottom-0 z-40 max-h-[75vh] overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 shadow-2xl lg:absolute lg:inset-x-auto lg:bottom-auto lg:right-4 lg:top-4 lg:max-h-[calc(100%-2rem)] lg:w-[340px] lg:rounded-2xl"
    >
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-surface-2 lg:hidden" aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <StageBadge stage={project.stage} />
        <button type="button" onClick={onClose} className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label="Tutup detail">
          <X className="size-4" />
        </button>
      </div>
      <p className="mt-3 text-[10px] font-extrabold uppercase tracking-widest text-neon">{formatCategory(project.climateCategory)}</p>
      <h2 className="mt-1 text-lg font-bold leading-6 text-ink">{project.title}</h2>
      {(project.location || project.orgName) && (
        <p className="mt-1 text-xs text-muted">{[project.orgName, project.location].filter(Boolean).join(" · ")}</p>
      )}
      <p className="mt-3 text-xs leading-5 text-ink-2">{STAGE_META[project.stage].description}</p>

      {project.totalBudget !== null && (
        <div className="mt-4">
          <div className="flex justify-between text-[11px] font-bold text-ink-2">
            <span>Terkumpul {formatRupiah(project.fundedAmount ?? 0)}</span>
            <span>{project.fundedPercent}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-neon" style={{ width: `${project.fundedPercent}%` }} />
          </div>
          <p className="mt-1.5 text-[11px] text-muted">dari kebutuhan {formatRupiah(project.totalBudget)}</p>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Stat label="Estimasi serapan" value={`${project.estimatedCo2Ton.toLocaleString("id-ID")} t CO₂e`} />
        {project.areaHectares !== undefined && <Stat label="Luas area" value={`${project.areaHectares.toLocaleString("id-ID")} ha`} />}
      </div>

      {project.funders.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold text-ink">Didanai oleh</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {project.funders.map((funder) => <span key={funder} className="rounded-full bg-neon/10 px-2.5 py-1 text-[11px] font-semibold text-ink-2">{funder}</span>)}
          </div>
        </div>
      )}

      {project.fieldUpdates.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold text-ink">Bukti lapangan terverifikasi</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {project.fieldUpdates.map((update) => (
              <a key={`${update.mediaUrl}-${update.capturedAt}`} href={update.mediaUrl} target="_blank" rel="noreferrer" className="overflow-hidden rounded-xl bg-surface-2">
                <Image src={update.mediaUrl} alt={update.caption} width={160} height={80} className="h-20 w-full object-cover" />
                <span className="block p-2 text-[10px] leading-4 text-ink-2">{update.caption}<br />{formatDate(update.capturedAt)}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
