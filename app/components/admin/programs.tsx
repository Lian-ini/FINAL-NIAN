"use client";

import { useMemo, useState } from "react";
import { PROGRAM_STAGES, STATUS_LABEL } from "@/lib/domain/labels";
import type { Program, ProgramStatus } from "@/lib/domain/types";
import { idrShort, relTime } from "@/lib/format";
import { Chip, StatusBadge } from "../ui/badge";
import { ProgressBar } from "../ui/progress";
import { NoResults } from "../ui/states";
import { SearchInput } from "../ui/search-input";
import { SectorTag } from "../domain/sector";

export function AdminPrograms({ programs, initialQuery = "" }: { programs: Program[]; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState<ProgramStatus | "semua">("semua");
  const list = useMemo(() => programs.filter((p) => (status === "semua" || p.status === status) && `${p.id} ${p.title} ${p.community} ${p.funder} ${p.regency}`.toLowerCase().includes(q.toLowerCase())), [programs, q, status]);
  return (
    <>
      <SearchInput value={q} onChange={setQ} label="Cari program" placeholder="Cari program, komunitas, atau pendana" className="max-w-md" />
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip active={status === "semua"} onClick={() => setStatus("semua")} count={programs.length}>Semua</Chip>
        {(Object.keys(STATUS_LABEL) as ProgramStatus[]).map((s) => <Chip key={s} active={status === s} onClick={() => setStatus(s)} count={programs.filter((p) => p.status === s).length}>{STATUS_LABEL[s]}</Chip>)}
      </div>
      <div className="mt-4">
        {list.length === 0 ? <NoResults onReset={() => { setQ(""); setStatus("semua"); }} /> : (
          <div className="overflow-x-auto rounded-[20px] border border-edge bg-white">
            <table className="w-full min-w-[900px] text-left text-sm">
              <caption className="sr-only">Semua program di platform</caption>
              <thead className="bg-tint text-xs uppercase tracking-wider text-mute">
                <tr>{["Program", "Pendana", "Tahap", "Dana", "Progres", "Aktivitas terakhir", "Status"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className="border-t border-edge align-top">
                    <td className="px-4 py-3.5"><p className="font-semibold text-deep">{p.title}</p><p className="text-xs text-mute">{p.community} · {p.regency}</p><SectorTag sector={p.sector} className="mt-1.5" /></td>
                    <td className="px-4 py-3.5 text-deep-2">{p.funder}</td>
                    <td className="px-4 py-3.5 text-deep-2"><span className="num">{p.stage + 1}/{PROGRAM_STAGES.length}</span> · {PROGRAM_STAGES[p.stage]}</td>
                    <td className="num whitespace-nowrap px-4 py-3.5 text-deep">{idrShort(p.disbursed)} <span className="text-mute">/ {idrShort(p.budget)}</span></td>
                    <td className="px-4 py-3.5"><div className="flex w-32 items-center gap-2"><ProgressBar value={p.progress} size="sm" tone={p.status === "perlu-perhatian" ? "warn" : "leaf"} label={`Progres ${p.title}`} /><span className="num text-xs font-semibold">{p.progress}%</span></div></td>
                    <td className="px-4 py-3.5 text-xs text-deep-2">{p.lastActivity}<br /><span className="text-mute">{relTime(p.lastActivityAt)}</span></td>
                    <td className="px-4 py-3.5"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
