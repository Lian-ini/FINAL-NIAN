"use client";

import {
  ArrowLeft, ArrowRight, BadgeCheck, Camera, CheckCircle2, Download, FileText, History, MapPin, Satellite, Sparkles,
} from "lucide-react";
import { useRef, useState } from "react";

type Slide = { name: string; benefit: string; mock: React.ReactNode };

const Bar = ({ w, tone = "bg-tint" }: { w: string; tone?: string }) => <span className={`block h-2 rounded-full ${tone}`} style={{ width: w }} />;

const slides: Slide[] = [
  {
    name: "Proposal Builder",
    benefit: "Ubah cerita lapangan menjadi proposal hibah yang rapi, lengkap, dan siap dikirim.",
    mock: (
      <div className="grid gap-3">
        <div className="flex items-center gap-2 rounded-xl bg-tint p-3 text-xs text-mute"><FileText className="size-4 text-deep" aria-hidden /> Proposal · Rehabilitasi Mangrove Desa Pesisir</div>
        {["Latar belakang", "Tujuan & indikator", "Rencana anggaran"].map((s, i) => (
          <div key={s} className="rounded-xl border border-edge p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-deep"><span>{s}</span>{i < 2 ? <CheckCircle2 className="size-4 text-leaf-dark" aria-hidden /> : <span className="text-[10px] text-mute">menyusun…</span>}</div>
            <div className="mt-2 grid gap-1.5"><Bar w="92%" /><Bar w={i === 2 ? "40%" : "74%"} /></div>
          </div>
        ))}
        <div className="flex items-start gap-2 rounded-xl bg-mint p-3 text-xs text-deep"><Sparkles className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden /> Saran AI: tambahkan jumlah anggota kelompok dan luas lahan agar indikator lebih kuat.</div>
      </div>
    ),
  },
  {
    name: "Funder Matching",
    benefit: "AI mencocokkan inisiatif dengan hibah dan program CSR yang paling relevan.",
    mock: (
      <div className="grid gap-2.5">
        {[["Program CSR Pesisir Hijau", 94], ["Hibah Karbon Biru Nusantara", 87], ["Dana Desa Tangguh Iklim", 71]].map(([n, s]) => (
          <div key={n} className="flex items-center gap-3 rounded-xl border border-edge p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint font-display text-xs font-bold text-deep">{(n as string).slice(0, 2)}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-deep">{n}</p><div className="mt-1.5 h-1.5 rounded-full bg-tint"><div className="h-full rounded-full bg-leaf" style={{ width: `${s}%` }} /></div></div>
            <span className="font-display text-sm font-bold text-leaf">{s}%</span>
          </div>
        ))}
        <p className="text-[11px] text-mute">Skor kecocokan · ilustrasi</p>
      </div>
    ),
  },
  {
    name: "Disbursement Tracker",
    benefit: "Setiap tahap pencairan terlihat: kapan, berapa, dan menunggu bukti apa.",
    mock: (
      <ol className="grid gap-0">
        {[["Tahap 1 · Persiapan lahan", "Rp 40 jt", "Cair", true], ["Tahap 2 · Penanaman", "Rp 50 jt", "Menunggu bukti", false], ["Tahap 3 · Pemeliharaan", "Rp 30 jt", "Terjadwal", false]].map(([t, a, s, done], i) => (
          <li key={t as string} className="relative flex gap-3 pb-4 last:pb-0">
            {i < 2 && <span className="absolute left-[11px] top-6 h-full w-0.5 bg-edge" />}
            <span className={`relative z-10 grid size-6 shrink-0 place-items-center rounded-full ${done ? "bg-leaf text-white" : "border-2 border-edge bg-white"}`}>{done && <CheckCircle2 className="size-3.5" aria-hidden />}</span>
            <div className="flex flex-1 items-start justify-between gap-2 rounded-xl border border-edge p-3"><div><p className="text-xs font-semibold text-deep">{t}</p><p className="mt-0.5 text-[11px] text-mute">{s}</p></div><span className="font-display text-sm font-bold text-leaf">{a}</span></div>
          </li>
        ))}
      </ol>
    ),
  },
  {
    name: "Field Evidence",
    benefit: "Foto bertanda GPS dan citra satelit dicocokkan dengan lokasi proyek.",
    mock: (
      <div className="grid grid-cols-2 gap-2.5">
        <div className="relative col-span-2 h-32 overflow-hidden rounded-xl bg-gradient-to-br from-[#4ade80] to-[#15803d]">
          <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgb(255_255_255/.2)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/.2)_1px,transparent_1px)] [background-size:20px_20px]" />
          <div className="absolute left-[30%] top-[25%] h-16 w-24 rounded-[40%] border-2 border-dashed border-white bg-white/25" />
          <span className="absolute left-[44%] top-[38%] grid size-7 place-items-center rounded-full bg-white text-leaf"><MapPin className="size-4" aria-hidden /></span>
          <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-medium text-deep"><Satellite className="size-3" aria-hidden /> Citra satelit · Sep 2026</span>
        </div>
        {["-2.98, 104.75", "-2.98, 104.76"].map((c) => (
          <div key={c} className="rounded-xl border border-edge p-2.5"><div className="flex items-center gap-1.5 text-[11px] font-semibold text-deep"><Camera className="size-3.5 text-leaf-dark" aria-hidden /> Foto lapangan</div><p className="mt-1 font-mono text-[10px] text-mute">{c}</p><p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-leaf-dark"><BadgeCheck className="size-3" aria-hidden /> Di dalam area</p></div>
        ))}
      </div>
    ),
  },
  {
    name: "Impact Dashboard",
    benefit: "Pantau seluruh portofolio dampak secara real-time, per program dan wilayah.",
    mock: (
      <div>
        <div className="grid grid-cols-3 gap-2">{[["Program", "12"], ["Hektar", "84"], ["Bibit", "52 rb"]].map(([k, v]) => <div key={k} className="rounded-xl bg-tint p-2.5"><p className="text-[10px] text-mute">{k}</p><p className="font-display text-base font-bold text-leaf">{v}</p></div>)}</div>
        <div className="mt-3 flex h-32 items-end gap-1.5 rounded-xl border border-edge p-3">
          {[30, 42, 38, 55, 61, 58, 72, 80, 77, 90].map((h, i) => <span key={i} className={`flex-1 rounded-t ${i === 9 ? "bg-leaf" : "bg-leaf/35"}`} style={{ height: `${h}%` }} />)}
        </div>
        <p className="mt-2 text-[11px] text-mute">Bibit tertanam per bulan · ilustrasi</p>
      </div>
    ),
  },
  {
    name: "ESG & SDG Report Export",
    benefit: "Laporan dampak terformat untuk tim ESG, direksi, dan laporan keberlanjutan.",
    mock: (
      <div className="grid gap-2.5">
        <div className="rounded-xl border border-edge p-3"><p className="text-xs font-semibold text-deep">Laporan Dampak Q3 2026</p><div className="mt-2 flex flex-wrap gap-1.5">{["SDG 13", "SDG 14", "SDG 15", "Selaras GRI"].map((t) => <span key={t} className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold text-deep">{t}</span>)}</div></div>
        {["Ringkasan eksekutif", "Indikator lingkungan", "Indikator sosial", "Lampiran bukti"].map((s) => <div key={s} className="flex items-center justify-between rounded-lg bg-tint px-3 py-2 text-[11px] text-deep"><span>{s}</span><CheckCircle2 className="size-3.5 text-leaf-dark" aria-hidden /></div>)}
        <div className="flex gap-2"><span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-leaf py-2 text-[11px] font-semibold text-white"><Download className="size-3.5" aria-hidden /> PDF</span><span className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-edge py-2 text-[11px] font-semibold text-deep"><Download className="size-3.5" aria-hidden /> XLSX</span></div>
      </div>
    ),
  },
  {
    name: "Compliance & Audit Trail",
    benefit: "Setiap persetujuan, perubahan, dan pencairan tercatat dan bisa ditelusuri.",
    mock: (
      <ul className="grid gap-2">
        {[["09.14", "Tim CSR menyetujui Tahap 1", "Persetujuan"], ["11.02", "Dana Rp 40 jt dicairkan ke rekening kelompok", "Pencairan"], ["15.40", "12 foto bertanda GPS diunggah", "Bukti"], ["16.05", "Verifikator menandai bukti valid", "Verifikasi"]].map(([t, e, k]) => (
          <li key={t} className="flex gap-3 rounded-xl border border-edge p-2.5"><History className="mt-0.5 size-4 shrink-0 text-leaf-dark" aria-hidden /><div className="min-w-0 flex-1"><p className="text-[11px] font-semibold text-deep">{e}</p><p className="mt-0.5 text-[10px] text-mute">{t} · {k}</p></div></li>
        ))}
      </ul>
    ),
  },
];

export function ModulesCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const pad = (n: number) => String(n).padStart(2, "0");

  const goTo = (i: number) => {
    const el = track.current;
    const target = el?.children[i] as HTMLElement | undefined;
    if (!el || !target) return;
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    if (!first) return;
    const step = first.offsetWidth + 20;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) return setIndex(slides.length - 1);
    setIndex(Math.max(0, Math.min(slides.length - 1, Math.round(el.scrollLeft / step))));
  };

  return (
    <div data-reveal className="mt-12" role="region" aria-roledescription="carousel" aria-label="Modul produk">
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="font-display text-sm font-semibold tracking-wider text-deep" aria-live="polite">
          <span className="text-2xl">{pad(index + 1)}</span><span className="text-mute"> / {pad(slides.length)}</span>
          <span className="sr-only">: {slides[index]?.name}</span>
        </p>
        <div className="hidden h-1 flex-1 overflow-hidden rounded-full bg-edge sm:mx-8 sm:block">
          <div className="h-full rounded-full bg-leaf transition-[width] duration-500" style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => goTo(Math.max(0, index - 1))} disabled={index === 0} aria-label="Modul sebelumnya" className="grid size-11 place-items-center rounded-full border border-edge text-deep transition hover:bg-tint hover:border-leaf disabled:opacity-35 disabled:hover:bg-transparent"><ArrowLeft className="size-5" aria-hidden /></button>
          <button type="button" onClick={() => goTo(Math.min(slides.length - 1, index + 1))} disabled={index === slides.length - 1} aria-label="Modul berikutnya" className="grid size-11 place-items-center rounded-full bg-leaf text-white shadow-cta transition hover:bg-leaf-dark disabled:opacity-35"><ArrowRight className="size-5" aria-hidden /></button>
        </div>
      </div>
      <div
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); goTo(Math.min(slides.length - 1, index + 1)); }
          if (e.key === "ArrowLeft") { e.preventDefault(); goTo(Math.max(0, index - 1)); }
        }}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8"
      >
        {slides.map((s, i) => (
          <article
            key={s.name}
            aria-roledescription="slide"
            aria-label={`${pad(i + 1)} dari ${pad(slides.length)}: ${s.name}`}
            className={`grid w-[86%] shrink-0 snap-start gap-6 rounded-[24px] bg-white p-6 shadow-card border border-edge transition-opacity duration-500 sm:w-[620px] sm:grid-cols-[1fr_1.1fr] sm:p-8 ${i === index ? "opacity-100" : "opacity-60"}`}
          >
            <div className="flex flex-col">
              <span className="font-display text-sm font-bold text-leaf-dark">{pad(i + 1)}</span>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-[-.03em] text-deep sm:text-[28px]">{s.name}</h3>
              <p className="mt-3 text-[15px] leading-6 text-mute">{s.benefit}</p>
            </div>
            <div className="rounded-[20px] border border-edge bg-tint p-4" aria-hidden>{s.mock}</div>
          </article>
        ))}
      </div>
    </div>
  );
}
