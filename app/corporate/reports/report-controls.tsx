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
    const link = document.createElement("a"); link.href = url; link.download = `ecogrant-esg-${slug}.csv`; link.click(); URL.revokeObjectURL(url);
  }
  async function configure(): Promise<void> {
    const response = await saveEmbedWidget({ primaryColor: color, showBudget: budget, selectedProposalIds: selected });
    if (!response.success) { setMessage(response.error); return; }
    setWidgetKey(response.data.apiKey); setMessage("Widget publik berhasil disimpan.");
  }
  return <div className="grid gap-5 lg:grid-cols-2"><section className="rounded-2xl border border-[#123d32]/10 bg-white p-6"><h2 className="text-lg font-bold text-[#123d32]">Ekspor laporan</h2><p className="mt-2 text-sm text-[#718077]">Unduh dataset terstruktur CSV untuk pelaporan keberlanjutan POJK 51 / GRI 305.</p><button onClick={()=>void download()} className="mt-5 rounded-xl bg-[#123d32] px-4 py-3 text-sm font-bold text-white">Unduh CSV</button></section><section className="rounded-2xl border border-[#123d32]/10 bg-white p-6"><h2 className="text-lg font-bold text-[#123d32]">Widget microsite publik</h2><p className="mt-2 text-sm text-[#718077]">Pilih proyek yang didanai dan buat halaman peta untuk disematkan.</p><label className="mt-4 flex items-center justify-between text-sm font-semibold">Warna utama<input type="color" value={color} onChange={(event)=>setColor(event.target.value)} /></label><label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={budget} onChange={(event)=>setBudget(event.target.checked)} />Tampilkan anggaran</label><div className="mt-4 grid gap-2">{proposalIds.map((id)=><label key={id} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={selected.includes(id)} onChange={(event)=>setSelected(event.target.checked?[...selected,id]:selected.filter((x)=>x!==id))}/><span className="truncate">{id}</span></label>)}</div><button onClick={()=>void configure()} className="mt-5 rounded-xl bg-[#21845a] px-4 py-3 text-sm font-bold text-white">Simpan widget</button>{widgetKey&&<p className="mt-3 break-all rounded-lg bg-[#f4f6f0] p-3 text-xs">URL: {typeof window!=="undefined"?window.location.origin:""}/embed/impact/{slug}<br/>iframe: &lt;iframe src=&quot;/embed/impact/{slug}&quot; title=&quot;Climate impact&quot;&gt;&lt;/iframe&gt;<br/>Widget API key: {widgetKey}</p>}{message&&<p role="status" className="mt-3 text-xs text-[#315b43]">{message}</p>}</section></div>;
}
