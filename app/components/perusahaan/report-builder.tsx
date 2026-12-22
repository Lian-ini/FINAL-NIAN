"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { SECTORS } from "@/lib/domain/labels";
import { portfolioTotals } from "@/lib/domain/rules";
import type { Program } from "@/lib/domain/types";
import { idr, idrShort } from "@/lib/format";
import { Badge, Chip, Illustrative } from "../ui/badge";
import { Button, fakeRequest } from "../ui/button";
import { Card } from "../ui/card";
import { Field, Select } from "../ui/inputs";
import { EmptyState } from "../ui/states";
import { useToast } from "../ui/toast";

const PERIODS = { "2026-q4": "Q4 2026 (Okt–Des)", "2026-q3": "Q3 2026 (Jul–Sep)", "2026": "Tahun 2026", "2026-h2": "Semester 2 2026" } as const;
const FRAMEWORKS = { gri: "GRI-aligned", sdg: "SDGs", pojk: "POJK 51 (Sustainability Report)", ghg: "GHG Protocol (estimasi)" } as const;
type Fw = keyof typeof FRAMEWORKS;

const SDG_OF: Record<string, string[]> = { mangrove: ["13", "14", "15"], reforestasi: ["13", "15"], energi: ["7", "13"], sampah: ["11", "12"], laut: ["14"], pertanian: ["2", "12", "15"] };

export function ReportBuilder({ company, programs: mine }: { company: string; programs: Program[] }) {
  const toast = useToast();
  const [period, setPeriod] = useState<keyof typeof PERIODS>("2026-q4");
  const [ids, setIds] = useState<string[]>(mine.map((p) => p.id));
  const [fws, setFws] = useState<Fw[]>(["gri", "sdg"]);
  const [pdf, setPdf] = useState<"idle" | "loading" | "success">("idle");

  const sel = useMemo(() => mine.filter((p) => ids.includes(p.id)), [mine, ids]);
  const tot = useMemo(() => portfolioTotals(sel), [sel]);
  const sdgs = Array.from(new Set(sel.flatMap((p) => SDG_OF[p.sector] ?? []))).sort((a, b) => +a - +b);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const exportCsv = () => {
    const head = ["Program", "Komunitas", "Kabupaten", "Sektor", "Anggaran (Rp)", "Tersalurkan (Rp)", "Progres (%)", "Bibit", "Hektar", "Estimasi CO2e (t)", "Penerima manfaat"];
    const rows = sel.map((p) => [p.title, p.community, p.regency, SECTORS[p.sector].label, p.budget, p.disbursed, p.progress, p.seedlings, p.hectares, p.co2, p.beneficiaries]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `laporan-esg-${period}.csv` });
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "File Excel (CSV) diunduh", body: `${sel.length} program · ${PERIODS[period]}` });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      {/* Pengaturan laporan */}
      <Card as="section" aria-label="Pengaturan laporan" className="h-fit p-5 xl:sticky xl:top-24">
        <h2 className="font-display text-lg font-bold text-deep">Susun laporan</h2>
        <div className="mt-4 grid gap-5">
          <Field label="Periode">{(a) => <Select {...a} value={period} onChange={(e) => setPeriod(e.target.value as keyof typeof PERIODS)}>{Object.entries(PERIODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}</Field>
          <fieldset>
            <legend className="text-sm font-semibold text-deep">Program <span className="font-normal text-mute">({ids.length}/{mine.length})</span></legend>
            <div className="mt-2 grid gap-1">
              {mine.map((p) => (
                <label key={p.id} className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-sm text-deep hover:bg-tint">
                  <input type="checkbox" checked={ids.includes(p.id)} onChange={() => setIds((l) => toggle(l, p.id))} className="size-5 accent-[#16a34a]" />
                  <span className="min-w-0 flex-1 truncate">{p.title}</span>
                </label>
              ))}
            </div>
            <button type="button" onClick={() => setIds(ids.length === mine.length ? [] : mine.map((p) => p.id))} className="mt-1 min-h-9 px-2 text-sm font-semibold text-leaf-dark hover:underline">{ids.length === mine.length ? "Kosongkan" : "Pilih semua"}</button>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-semibold text-deep">Kerangka pelaporan</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(FRAMEWORKS) as Fw[]).map((f) => <Chip key={f} active={fws.includes(f)} onClick={() => setFws((l) => toggle(l, f))}>{FRAMEWORKS[f]}</Chip>)}
            </div>
            <p className="mt-2 text-xs text-mute">Format mengikuti struktur kerangka. Bukan sertifikasi atau jaminan kepatuhan.</p>
          </fieldset>
          <div className="grid gap-2 border-t border-edge pt-5">
            <Button block state={pdf} disabled={!sel.length} onClick={async () => { setPdf("loading"); await fakeRequest(700); setPdf("success"); window.print(); await fakeRequest(400); setPdf("idle"); }}>
              <FileText className="size-5" aria-hidden /> Ekspor PDF
            </Button>
            <Button block variant="outline" disabled={!sel.length} onClick={exportCsv}><FileSpreadsheet className="size-5" aria-hidden /> Ekspor Excel (CSV)</Button>
          </div>
        </div>
      </Card>

      {/* Pratinjau langsung */}
      <section aria-label="Pratinjau laporan" aria-live="polite">
        <div className="mb-3 flex items-center gap-2 text-sm text-mute"><Download className="size-4" aria-hidden /> Pratinjau langsung, berubah sesuai pilihan Anda</div>
        {sel.length === 0 ? (
          <EmptyState icon={FileText} title="Pilih minimal satu program" text="Pratinjau laporan muncul setelah Anda memilih program." />
        ) : (
          <article id="laporan-cetak" className="rounded-[24px] border border-edge bg-white p-6 shadow-card sm:p-10">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-edge pb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.16em] text-leaf-dark">Laporan Dampak Iklim · {PERIODS[period]}</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-[-.02em] text-deep sm:text-3xl">{company}</h2>
                <p className="mt-1 text-sm text-deep-2">Program CSR Iklim · disusun otomatis oleh Jaga Lestari</p>
              </div>
              <div className="flex flex-wrap gap-1.5">{fws.map((f) => <Badge key={f} tone="mint" icon={false}>{FRAMEWORKS[f]}</Badge>)}</div>
            </header>

            <div className="mt-6 flex items-center justify-between"><h3 className="font-display text-lg font-bold text-deep">Ringkasan kinerja</h3><Illustrative /></div>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[["Dana dialokasikan", idrShort(tot.allocated)], ["Dana tersalurkan", idrShort(tot.disbursed)], ["Bibit tertanam", tot.seedlings.toLocaleString("id-ID")], ["Luas dipulihkan", `${tot.hectares.toLocaleString("id-ID")} ha`], ["Estimasi CO₂e", `${tot.co2.toLocaleString("id-ID")} t/thn`], ["Penerima manfaat", tot.beneficiaries.toLocaleString("id-ID")]].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-tint p-4"><dt className="text-xs text-mute">{k}</dt><dd className="num mt-1 font-display text-xl font-bold text-deep">{v}</dd></div>
              ))}
            </dl>

            {fws.includes("sdg") && (
              <>
                <h3 className="mt-8 font-display text-lg font-bold text-deep">Kontribusi SDGs</h3>
                <div className="mt-3 flex flex-wrap gap-2">{sdgs.map((n) => <span key={n} className="num grid size-12 place-items-center rounded-xl bg-leaf font-display text-lg font-bold text-white">{n}</span>)}</div>
              </>
            )}

            <h3 className="mt-8 font-display text-lg font-bold text-deep">Rincian program</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-mute"><tr>{["Program", "Lokasi", "Tersalurkan", "Progres", fws.includes("gri") ? "GRI" : ""].map((h, i) => <th key={i} scope="col" className="border-b border-edge py-2 pr-3 font-semibold">{h}</th>)}</tr></thead>
                <tbody>
                  {sel.map((p) => (
                    <tr key={p.id} className="border-b border-edge">
                      <td className="py-2.5 pr-3 font-semibold text-deep">{p.title}</td>
                      <td className="py-2.5 pr-3 text-deep-2">{p.regency}</td>
                      <td className="num py-2.5 pr-3 text-deep">{idr(p.disbursed)}</td>
                      <td className="num py-2.5 pr-3 text-deep">{p.progress}%</td>
                      <td className="py-2.5 text-xs text-mute">{fws.includes("gri") ? (p.sector === "energi" ? "302-1" : p.sector === "sampah" ? "306-4" : "304-3") : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer className="mt-8 border-t border-edge pt-4 text-xs leading-relaxed text-mute">
              Semua angka adalah data ilustrasi demo. Estimasi CO₂e memakai faktor serapan konservatif per sektor dan belum diverifikasi pihak ketiga. Jejak dana dan bukti lapangan tersedia di log audit Jaga Lestari.
            </footer>
          </article>
        )}
      </section>
    </div>
  );
}
