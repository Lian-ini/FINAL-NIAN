import { STAGE_META, type ProjectStage } from "@/lib/map/project-stage";

export function StageDot({ stage }: { stage: ProjectStage }) {
  return <span aria-hidden className="size-2.5 shrink-0 rounded-full ring-2 ring-surface" style={{ backgroundColor: STAGE_META[stage].color }} />;
}

export function StageBadge({ stage }: { stage: ProjectStage }) {
  const { label, color } = STAGE_META[stage];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide" style={{ color, backgroundColor: `${color}1a` }}>
      <StageDot stage={stage} />
      {label}
    </span>
  );
}
