import { MapPin } from "lucide-react";
import type { ProjectProperties } from "@/lib/map/types";
import { formatCategory } from "./format";
import { StageBadge } from "./stage-badge";

type Props = {
  projects: ProjectProperties[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function ProjectList({ projects, selectedId, onSelect }: Props) {
  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm" aria-label="Daftar proyek di peta">
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-sm font-bold text-ink">Daftar wilayah proyek</h2>
        <span className="text-xs font-semibold text-muted">{projects.length} proyek</span>
      </header>
      {projects.length === 0 ? (
        <p className="p-4 text-xs text-muted">Tidak ada proyek untuk filter ini.</p>
      ) : (
        <ul className="max-h-[420px] divide-y divide-line overflow-y-auto lg:max-h-none lg:flex-1">
          {projects.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => onSelect(project.id)}
                aria-current={project.id === selectedId}
                className={`grid w-full gap-1.5 px-4 py-3 text-left transition hover:bg-surface-2 ${project.id === selectedId ? "bg-neon/10" : ""}`}
              >
                <StageBadge stage={project.stage} />
                <span className="text-sm font-bold leading-5 text-ink">{project.title}</span>
                <span className="flex items-center gap-1 text-[11px] text-muted">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{project.location || formatCategory(project.climateCategory)}</span>
                </span>
                {project.totalBudget !== null && (
                  <span className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <span className="block h-full rounded-full bg-neon" style={{ width: `${project.fundedPercent}%` }} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
