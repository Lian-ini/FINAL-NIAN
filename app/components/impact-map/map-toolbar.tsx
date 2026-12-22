import { PROJECT_STAGES, STAGE_META, type ProjectStage } from "@/lib/map/project-stage";
import { formatCategory } from "./format";
import { StageDot } from "./stage-badge";

export const CATEGORIES = ["ALL", "MANGROVE_BLUE_CARBON", "REFORESTATION", "RENEWABLE_ENERGY", "WASTE_CIRCULAR", "WATER_CONSERVATION"] as const;

type Props = {
  stageCounts: Record<ProjectStage, number>;
  activeStages: ProjectStage[];
  onToggleStage: (stage: ProjectStage) => void;
  category: string;
  onCategoryChange: (category: string) => void;
  showRisk: boolean;
  onToggleRisk: () => void;
};

/** Filter tahap (sekaligus legenda), kategori, dan overlay risiko. */
export function MapToolbar({ stageCounts, activeStages, onToggleStage, category, onCategoryChange, showRisk, onToggleRisk }: Props) {
  return (
    <div className="border-b border-line p-3">
      <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none]" role="group" aria-label="Filter tahap proyek">
        {PROJECT_STAGES.map((stage) => {
          const active = activeStages.includes(stage);
          return (
            <button
              key={stage}
              type="button"
              onClick={() => onToggleStage(stage)}
              aria-pressed={active}
              title={STAGE_META[stage].description}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition ${active ? "border-line bg-surface text-ink shadow-sm" : "border-transparent bg-surface-2 text-muted line-through decoration-1"}`}
            >
              <StageDot stage={stage} />
              {STAGE_META[stage].label}
              <span className="rounded-full bg-surface-2 px-1.5 text-[10px] text-ink-2">{stageCounts[stage]}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select
          aria-label="Filter kategori"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-ink-2 sm:flex-none"
        >
          {CATEGORIES.map((value) => (
            <option key={value} value={value}>{value === "ALL" ? "Semua kategori" : formatCategory(value)}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={onToggleRisk}
          aria-pressed={showRisk}
          className={`rounded-xl px-3 py-2 text-xs font-bold transition ${showRisk ? "bg-red-600 text-white" : "bg-red-500/10 text-red-700"}`}
        >
          Zona rawan banjir rob
        </button>
      </div>
      {showRisk && (
        <p className="mt-2 text-[11px] leading-4 text-red-700">Overlay demo: zona rawan banjir rob/abrasi pesisir, untuk melihat urgensi lokasi proyek terhadap risiko iklim.</p>
      )}
    </div>
  );
}
