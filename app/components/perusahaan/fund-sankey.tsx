"use client";

import { ResponsiveContainer, Sankey, Tooltip } from "recharts";
import { SECTORS } from "@/lib/domain/labels";
import type { Program, Sector } from "@/lib/domain/types";
import { idrShort } from "@/lib/format";

/** Sankey: Anggaran CSR → sektor → komunitas. Garis bertanda gerak putus-putus (aliran dana). */
export function FundSankey({ programs: mine, budget }: { programs: Program[]; budget: number }) {
  const sectors = Array.from(new Set(mine.map((p) => p.sector))) as Sector[];
  const allocated = mine.reduce((a, p) => a + p.budget, 0);
  const nodes = [
    { name: "Anggaran CSR 2026" },
    ...sectors.map((s) => ({ name: SECTORS[s].short })),
    ...mine.map((p) => ({ name: p.community.replace(/^(Kelompok|Komunitas|Lembaga Adat|Gapoktan|Kelompok Wanita Tani)\s+/, "") })),
    { name: "Belum dialokasikan" },
  ];
  const sIdx = (s: Sector) => 1 + sectors.indexOf(s);
  const pIdx = (i: number) => 1 + sectors.length + i;
  const links = [
    ...sectors.map((s) => ({ source: 0, target: sIdx(s), value: mine.filter((p) => p.sector === s).reduce((a, p) => a + p.budget, 0) })),
    ...mine.map((p, i) => ({ source: sIdx(p.sector), target: pIdx(i), value: p.budget })),
    { source: 0, target: nodes.length - 1, value: Math.max(0, budget - allocated) },
  ];

  return (
    <div className="h-[340px] w-full" role="img" aria-label={`Aliran dana: anggaran ${idrShort(budget)} dialokasikan ke ${sectors.length} sektor dan ${mine.length} komunitas.`}>
      <ResponsiveContainer>
        <Sankey
          data={{ nodes, links }}
          nodePadding={18}
          nodeWidth={10}
          margin={{ top: 8, right: 150, bottom: 8, left: 8 }}
          link={(props: { sourceX: number; targetX: number; sourceY: number; targetY: number; sourceControlX: number; targetControlX: number; linkWidth: number; index: number }) => {
            const { sourceX, targetX, sourceY, targetY, sourceControlX, targetControlX, linkWidth, index } = props;
            const d = `M${sourceX},${sourceY} C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`;
            return (
              <g key={`l-${index}`}>
                <path d={d} fill="none" stroke="#DCFCE7" strokeWidth={Math.max(2, linkWidth)} strokeOpacity={0.9} />
                <path d={d} fill="none" stroke="#16A34A" strokeWidth={2} className="flow-dash" strokeLinecap="round" />
              </g>
            );
          }}
          node={(props: { x: number; y: number; width: number; height: number; index: number; payload: { name: string; value: number } }) => {
            const { x, y, width, height, index, payload } = props;
            const last = index === nodes.length - 1;
            return (
              <g key={`n-${index}`}>
                <rect x={x} y={y} width={width} height={height} rx={4} fill={last ? "#CBD5E1" : index === 0 ? "#0F3D2E" : "#16A34A"} />
                <text x={x + width + 8} y={y + height / 2 - 2} fontSize={12} fontWeight={600} fill="#0F3D2E" dominantBaseline="middle">{payload.name}</text>
                <text x={x + width + 8} y={y + height / 2 + 13} fontSize={11} fill="#5D7268" dominantBaseline="middle">{idrShort(payload.value)}</text>
              </g>
            );
          }}
        >
          <Tooltip formatter={(v) => idrShort(Number(v))} contentStyle={{ borderRadius: 12, border: "1px solid #E5EFE8" }} />
        </Sankey>
      </ResponsiveContainer>
    </div>
  );
}
