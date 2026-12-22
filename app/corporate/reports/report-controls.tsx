"use client";

import { useState } from "react";
import { exportEsgCsv, saveEmbedWidget } from "@/actions/platform";

export function ReportControls({ proposalIds, slug, currentColor, showBudget, selectedIds }: { proposalIds: string[]; slug: string; currentColor: string; showBudget: boolean; selectedIds: string[] }) {
  const [color, setColor] = useState(currentColor);
  const [budget, setBudget] = useState(showBudget);
  const [selected, setSelected] = useState(selectedIds);
  const [widgetKey, setWidgetKey] = useState("");
  const [message, setMessage] = useState("");
  async function download(): Promise<void> {
    const response = await exportEsgCsv();
    if (!response.success) { setMessage(response.error); return; }
    const url = URL.createObjectURL(new Blob([response.data], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `jaga-lestari-esg-${slug}.csv`; link.click(); URL.revokeObjectURL(url);
  }
  async function configure(): Promise<void> {
    const response = await saveEmbedWidget({ primaryColor: color, showBudget: budget, selectedProposalIds: selected });
    if (!response.success) { setMessage(response.error); return; }
    setWidgetKey(response.data.apiKey); setMessage("Widget publik berhasil disimpan.");
  }
  return <div className="grid gap-5 lg:grid-cols-2"><section className="rounded-2xl border border-line bg-surface p-6 shadow-panel"><h2 className="text-lg font-bold text-ink">Ekspor laporan</h2><p className="mt-2 text-sm text-muted">Unduh dataset terstruktur CSV untuk pelaporan keberlanjutan POJK 51 / GRI 305.</p><div className="mt-5 flex gap-2"><button onClick={()=>void download()} className="rounded-xl border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-4 py-3 text-sm font-bold text-neon">Unduh CSV</button><button onClick={()=>window.print()} className="rounded-xl border border-line px-4 py-3 text-sm font-bold text-ink print:hidden">Cetak / Simpan PDF</button></div><p className="mt-3 text-[11px] leading-5 text-muted">Framework acuan ekspor: POJK 51 (Keuangan Berkelanjutan) & GRI 305 (Emissions). CSV berisi seluruh jurnal ledger termasuk reversal.</p></section><section className="rounded-2xl border border-line bg-surface p-6 shadow-panel"><h2 className="text-lg font-bold text-ink">Widget microsite publik</h2><p className="mt-2 text-sm text-muted">Pilih proyek yang didanai dan buat halaman peta untuk disematkan.</p><label className="mt-4 flex items-center justify-between text-sm font-semibold">Warna utama<input type="color" value={color} onChange={(event)=>setColor(event.target.value)} /></label><label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={budget} onChange={(event)=>setBudget(event.target.checked)} />Tampilkan anggaran</label><div className="mt-4 grid gap-2">{proposalIds.map((id)=><label key={id} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={selected.includes(id)} onChange={(event)=>setSelected(event.target.checked?[...selected,id]:selected.filter((x)=>x!==id))}/><span className="truncate">{id}</span></label>)}</div><button onClick={()=>void configure()} className="mt-5 rounded-xl bg-neon px-4 py-3 text-sm font-bold text-on-accent">Simpan widget</button>{widgetKey&&<p className="mt-3 break-all rounded-lg bg-surface-2 p-3 text-xs">URL: {typeof window!=="undefined"?window.location.origin:""}/embed/impact/{slug}<br/>iframe: &lt;iframe src=&quot;/embed/impact/{slug}&quot; title=&quot;Climate impact&quot;&gt;&lt;/iframe&gt;<br/>Widget API key: {widgetKey}</p>}{message&&<p role="status" className="mt-3 text-xs text-ink-2">{message}</p>}</section></div>;
}
