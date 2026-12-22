"use client";

import { useMemo, useState } from "react";
import { Banknote, Download, Lock, Settings, ShieldCheck, Sprout, UserRound } from "lucide-react";
import { AUDIT_LABEL } from "@/lib/domain/labels";
import type { AuditEntry, AuditKind } from "@/lib/domain/types";
import { dateTime } from "@/lib/format";
import { Chip } from "../ui/badge";
import { Button } from "../ui/button";
import { NoResults } from "../ui/states";
import { SearchInput } from "../ui/search-input";

const ICON: Record<AuditKind, typeof UserRound> = { akun: UserRound, dana: Banknote, verifikasi: ShieldCheck, program: Sprout, pengaturan: Settings };

export function AuditLog({ entries }: { entries: AuditEntry[] }) {
  const [kind, setKind] = useState<AuditKind | "semua">("semua");
  const [q, setQ] = useState("");
  const list = useMemo(() => entries.filter((l) => (kind === "semua" || l.kind === kind) && `${l.who} ${l.action} ${l.target}`.toLowerCase().includes(q.toLowerCase())), [entries, kind, q]);

  const download = () => {
    const rows = [["Waktu", "Pelaku", "Peran", "Jenis", "Tindakan", "Objek"], ...list.map((l) => [dateTime(l.at), l.who, l.role, AUDIT_LABEL[l.kind], l.action, l.target])];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "log-audit-jaga-lestari.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <p className="mb-4 flex items-start gap-2 rounded-2xl bg-tint p-4 text-sm text-deep-2"><Lock className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden /> Catatan di sini dibuat otomatis oleh sistem dan tidak bisa diubah atau dihapus oleh siapa pun, termasuk admin.</p>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={q} onChange={setQ} label="Cari di log" placeholder="Cari nama orang, tindakan, atau program" className="flex-1" />
        <Button variant="outline" onClick={download} disabled={!list.length}><Download className="size-5" aria-hidden /> Unduh CSV</Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip active={kind === "semua"} onClick={() => setKind("semua")} count={entries.length}>Semua</Chip>
        {(Object.keys(AUDIT_LABEL) as AuditKind[]).map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)} count={entries.filter((l) => l.kind === k).length}>{AUDIT_LABEL[k]}</Chip>)}
      </div>
      <div className="mt-4">
        {list.length === 0 ? <NoResults onReset={() => { setQ(""); setKind("semua"); }} /> : (
          <ol className="overflow-hidden rounded-[20px] border border-edge bg-white">
            {list.map((l) => {
              const Icon = ICON[l.kind];
              return (
                <li key={l.id} className="flex gap-3 border-b border-edge px-4 py-3.5 last:border-0 sm:px-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint text-leaf"><Icon className="size-5" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-deep"><strong className="font-semibold">{l.who}</strong> <span className="text-mute">({l.role})</span> · {l.action}</p>
                    <p className="text-sm text-deep-2">{l.target}</p>
                  </div>
                  <time className="num shrink-0 text-right text-xs text-mute" dateTime={l.at}>{dateTime(l.at)}</time>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </>
  );
}
