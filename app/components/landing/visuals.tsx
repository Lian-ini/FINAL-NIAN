import Image from "next/image";
import {
  BadgeCheck, Building2, Camera, CheckCheck, CheckCircle2, Circle, HandCoins,
  Landmark, Leaf, MapPin, ScrollText, Satellite, ShieldCheck, Sprout, Users,
} from "lucide-react";
import { FloatCard, Illustrative, LayeredPhoto } from "./ui";

/* ── Hero ────────────────────────────────────────────────────────────── */

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] pb-10 pl-6 pt-4 sm:pl-10 lg:pr-6">
      <div aria-hidden className="absolute -right-10 -top-6 size-[420px] rounded-full bg-mint/70 blur-3xl" />
      <LayeredPhoto
        src="/images/mangrove-hero.jpg"
        alt="Warga desa pesisir menanam bibit mangrove di bawah cahaya siang"
        sizes="(max-width: 1024px) 90vw, 520px"
        cutoutPosition="55% 45%"
        preload
        frameClassName="aspect-[4/5]"
      />

      <FloatCard className="floaty absolute -right-1 top-10 w-[230px] sm:-right-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-leaf"><HandCoins className="size-5" aria-hidden /></span>
          <div>
            <p className="text-[11px] font-medium text-mute">Dana diterima</p>
            <p className="font-display text-lg font-bold leading-tight text-deep">Rp 120.000.000</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-leaf-dark"><BadgeCheck className="size-3.5" aria-hidden /> Tercatat di jejak dana</div>
      </FloatCard>

      <FloatCard className="floaty absolute -left-2 top-[44%] w-[200px] [animation-delay:-2s] sm:-left-4">
        <div className="flex items-center gap-2 text-[11px] font-medium text-mute"><Sprout className="size-4 text-leaf" aria-hidden /> Bibit tertanam</div>
        <p className="mt-1 font-display text-2xl font-bold text-deep">3.200</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-tint"><div className="h-full w-[78%] rounded-full bg-leaf" /></div>
        <p className="mt-1.5 text-[10px] text-mute">78% dari target tahap ini</p>
      </FloatCard>

      <FloatCard className="floaty absolute bottom-0 right-2 flex items-center gap-3 [animation-delay:-4s] sm:right-0">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-leaf text-white"><BadgeCheck className="size-5" aria-hidden /></span>
        <div>
          <p className="text-sm font-bold text-deep">Milestone 2 terverifikasi</p>
          <p className="text-[11px] text-mute">Verifikator lapangan · 2 jam lalu</p>
        </div>
        <CheckCircle2 className="ml-1 size-5 text-leaf" aria-hidden />
      </FloatCard>
    </div>
  );
}

/* ── Pilar: mini UI ──────────────────────────────────────────────────── */

export function MatchMock() {
  return (
    <div className="grid gap-2">
      {([["Program CSR Pesisir Hijau", 94], ["Hibah Karbon Biru", 87], ["Dana Desa Tangguh Iklim", 71]] as const).map(([name, score]) => (
        <div key={name} className="flex items-center gap-3 rounded-xl border border-edge bg-white p-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-mint text-leaf"><Building2 className="size-4" aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-deep">{name}</p>
            <div className="mt-1.5 h-1.5 rounded-full bg-tint"><div className="h-full rounded-full bg-leaf" style={{ width: `${score}%` }} /></div>
          </div>
          <span className="font-display text-sm font-bold text-leaf-dark">{score}%</span>
        </div>
      ))}
    </div>
  );
}

export function VerifyMock() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["Sebelum", "Sesudah"] as const).map((label, i) => (
        <div key={label} className="overflow-hidden rounded-xl border border-edge bg-white">
          <div className="relative h-20">
            <Image src="/images/mangrove-project.jpg" alt="" fill sizes="160px" className={`object-cover ${i === 0 ? "grayscale-[.7] saturate-50" : ""}`} />
            <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-semibold text-deep">{label}</span>
          </div>
          <p className="flex items-center gap-1 px-2 py-1.5 font-mono text-[9px] text-mute"><MapPin className="size-3 text-leaf" aria-hidden /> -2,98 · 104,7{5 + i}</p>
        </div>
      ))}
      <div className="col-span-2 flex items-center justify-between rounded-xl bg-mint px-3 py-2 text-[11px] font-semibold text-deep">
        <span className="flex items-center gap-1.5"><Satellite className="size-3.5 text-leaf" aria-hidden /> Citra satelit cocok</span>
        <span className="flex items-center gap-1 text-leaf-dark"><BadgeCheck className="size-3.5" aria-hidden /> Valid</span>
      </div>
    </div>
  );
}

export function MeasureMock() {
  const bars = [32, 45, 41, 58, 64, 72, 88];
  return (
    <div className="rounded-xl border border-edge bg-white p-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold text-deep">Tutupan mangrove (ha)</p>
        <span className="rounded-full bg-mint px-2 py-0.5 text-[9px] font-bold text-leaf-dark">Siap ESG</span>
      </div>
      <div className="mt-3 flex h-20 items-end gap-1.5">
        {bars.map((h, i) => <span key={i} className={`flex-1 rounded-t ${i === bars.length - 1 ? "bg-leaf" : "bg-leaf/30"}`} style={{ height: `${h}%` }} />)}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {["SDG 13", "SDG 14", "GRI 304"].map((t) => <span key={t} className="rounded-full border border-edge px-1.5 py-0.5 text-[9px] font-medium text-mute">{t}</span>)}
      </div>
    </div>
  );
}

/* ── Alur dana ───────────────────────────────────────────────────────── */

const flow = [
  { icon: Building2, title: "Kantor pusat perusahaan", detail: "PT Nusantara Energi Hijau mengalokasikan anggaran CSR", amount: "Rp 3,2 M", time: "3 Jul 2026 · 09.12", status: "Dialokasikan" },
  { icon: Landmark, title: "Program CSR", detail: "Program Pesisir Lestari menyetujui Bedono", amount: "Rp 480.000.000", time: "10 Jul 2026 · 14.30", status: "Disetujui" },
  { icon: Leaf, title: "Jaga Lestari", detail: "Escrow & pencairan Termin 1", amount: "Rp 192.000.000", time: "12 Jul 2026 · 08.05", status: "Di escrow" },
  { icon: ShieldCheck, title: "Verifikator lapangan", detail: "Rizky Pratama mengecek 2.000 bibit di lokasi", amount: "12 foto geotag", time: "12 Jul 2026 · 10.20", status: "Terverifikasi" },
  { icon: Users, title: "Kelompok tani mangrove", detail: "Bedono, Demak · diterima di rekening kelompok", amount: "Rp 192.000.000", time: "12 Jul 2026 · 11.47", status: "Diterima" },
] as const;

export function FundFlow() {
  return (
    <div className="mt-14">
      <div data-reveal className="relative">
        {/* garis horizontal (desktop) */}
        <div aria-hidden className="absolute left-[10%] right-[10%] top-7 hidden h-1 rounded-full bg-edge lg:block">
          <div className="flow-fill h-full rounded-full bg-leaf" />
          <span className="flow-coin absolute -top-1.5 grid size-4 -translate-x-1/2 place-items-center rounded-full bg-leaf ring-4 ring-mint" />
        </div>
        {/* garis vertikal (seluler) */}
        <div aria-hidden className="absolute bottom-10 left-7 top-7 w-1 rounded-full bg-edge lg:hidden">
          <div className="flow-fill-v h-full w-full rounded-full bg-leaf" />
        </div>

        <ol className="relative grid gap-5 lg:grid-cols-5 lg:gap-4">
          {flow.map((n, i) => {
            const Icon = n.icon;
            const last = i === flow.length - 1;
            return (
              <li key={n.title} className="flow-node flex gap-4 lg:flex-col lg:items-center lg:text-center" style={{ transitionDelay: `${0.4 + i * 0.6}s` }}>
                <span className={`relative z-10 grid size-14 shrink-0 place-items-center rounded-2xl border-4 border-tint ${last || i === 2 ? "bg-leaf text-white" : "bg-white text-leaf shadow-card"}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <div className="flex-1 rounded-[20px] border border-edge bg-white p-4 shadow-card lg:w-full">
                  <p className="font-mono text-[11px] text-mute">{n.time}</p>
                  <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-deep">{n.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-deep-2">{n.detail}</p>
                  <p className="num mt-3 font-display text-xl font-bold text-leaf">{n.amount}</p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-[11px] font-semibold text-leaf-dark"><CheckCircle2 className="size-3" aria-hidden /> {n.status}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div data-reveal className="mt-10 grid items-stretch gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative min-h-[280px] overflow-hidden rounded-[24px]">
          <Image src="/images/community.jpg" alt="Anggota Kelompok Tani Mangrove Bedono menanam bibit bersama" fill sizes="(max-width: 1024px) 100vw, 680px" className="object-cover" />
          <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-deep shadow-card"><MapPin className="size-3.5 text-leaf" aria-hidden /> Bedono, Demak · penerima akhir</span>
        </div>
        <div className="rounded-[24px] border border-edge bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-leaf-dark"><BadgeCheck className="size-4" aria-hidden /> Dampak terverifikasi</span>
            <Illustrative />
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4">
            {[["Bibit tertanam", "12.400"], ["Luas tanam", "18 ha"], ["Foto bertanda GPS", "126"], ["Tingkat hidup", "86%"]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-tint p-4">
                <dt className="text-xs text-mute">{k}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-deep">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm leading-6 text-deep-2">
            Diverifikasi 28 Agu 2026 · <span className="font-semibold text-deep">setiap rupiah bisa ditelusuri</span> dari kantor pusat hingga kelompok penerima.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Chat WhatsApp ───────────────────────────────────────────────────── */

export function ChatMock() {
  const delay = (s: number) => ({ transitionDelay: `${s}s` });
  return (
    <div data-reveal className="mx-auto w-full max-w-[380px] overflow-hidden rounded-[28px] border border-edge bg-white shadow-float">
      <div className="flex items-center gap-3 border-b border-edge bg-white px-4 py-3">
        <span className="grid size-9 place-items-center rounded-full bg-leaf text-white"><Leaf className="size-4 -rotate-12" aria-hidden /></span>
        <div>
          <p className="text-sm font-bold text-deep">Jaga Lestari</p>
          <p className="text-[11px] text-leaf-dark">online · via WhatsApp</p>
        </div>
      </div>
      <div className="grid gap-3 bg-tint p-4 [background-image:radial-gradient(circle_at_1px_1px,rgb(22_163_74/.08)_1px,transparent_0)] [background-size:16px_16px]">
        <div className="chat-msg ml-auto w-[82%] rounded-2xl rounded-tr-sm bg-mint p-1.5" style={delay(0.3)}>
          <div className="relative h-32 overflow-hidden rounded-xl">
            <Image src="/images/mangrove-project.jpg" alt="Foto bibit mangrove yang baru ditanam, dikirim warga" fill sizes="300px" className="object-cover" />
            <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-medium text-deep"><Camera className="size-3" aria-hidden /> -2,98 · 104,75</span>
          </div>
          <p className="px-1.5 pb-1 pt-2 text-[13px] leading-5 text-deep">Tahap 2 selesai, 1.200 bibit sudah ditanam di blok B 🌱</p>
          <p className="flex items-center justify-end gap-1 px-1.5 text-[10px] text-mute">10.24 <CheckCheck className="size-3.5 text-leaf" aria-hidden /></p>
        </div>
        <div className="chat-msg w-[86%] rounded-2xl rounded-tl-sm bg-white p-3 shadow-[0_1px_2px_rgb(15_61_46/.08)]" style={delay(1.1)}>
          <p className="text-[13px] leading-5 text-deep">Terima kasih, Bu Sutini! ✅ Foto diterima dan lokasinya cocok dengan area proyek.</p>
          <div className="mt-3 rounded-xl border border-edge p-2.5">
            <div className="flex justify-between text-[11px] font-semibold text-deep"><span>Progres Tahap 2</span><span className="text-leaf-dark">1.200 / 1.500</span></div>
            <div className="mt-1.5 h-1.5 rounded-full bg-tint"><div className="h-full w-[80%] rounded-full bg-leaf" /></div>
          </div>
          <p className="mt-1.5 text-right text-[10px] text-mute">10.24</p>
        </div>
        <div className="chat-msg w-[70%] rounded-2xl rounded-tl-sm bg-white p-3 shadow-[0_1px_2px_rgb(15_61_46/.08)]" style={delay(1.8)}>
          <p className="text-[13px] leading-5 text-deep">Laporan progres sudah dikirim ke tim CSR. 📄</p>
          <p className="mt-1 text-right text-[10px] text-mute">10.25</p>
        </div>
      </div>
    </div>
  );
}

/* ── Sparkline ───────────────────────────────────────────────────────── */

export function Sparkline({ points }: { points: number[] }) {
  const w = 220, h = 56;
  const max = Math.max(...points), min = Math.min(...points);
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - 4 - ((p - min) / (max - min || 1)) * (h - 8)] as const);
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `M0,${h} L${line.replaceAll(" ", " L")} L${w},${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full" preserveAspectRatio="none" aria-hidden>
      <path d={area} fill="var(--color-mint)" opacity=".7" />
      <polyline points={line} fill="none" stroke="var(--color-leaf)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="spark" />
    </svg>
  );
}

/* ── Transparansi: mini UI ───────────────────────────────────────────── */

export function TrailMock() {
  return (
    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-deep">
      {["Perusahaan", "Program", "Penerima"].map((x, i) => (
        <span key={x} className="flex items-center gap-1.5">
          <span className={`rounded-full px-2.5 py-1 ${i === 2 ? "bg-leaf text-white" : "bg-mint"}`}>{x}</span>
          {i < 2 && <span className="h-0.5 w-4 rounded bg-leaf" />}
        </span>
      ))}
    </div>
  );
}

export function FieldCheckMock() {
  return (
    <ul className="grid gap-1 text-[11px] text-deep">
      {["Foto geotag", "Citra satelit", "Laporan warga"].map((x) => (
        <li key={x} className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-leaf" aria-hidden /> {x}</li>
      ))}
    </ul>
  );
}

export function MilestoneMock() {
  return (
    <div className="flex items-center gap-1.5">
      {[["Tahap 1", "done"], ["Tahap 2", "now"], ["Tahap 3", "next"]].map(([x, s]) => (
        <span key={x} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${s === "done" ? "bg-leaf text-white" : s === "now" ? "border border-leaf bg-mint text-deep" : "border border-edge text-mute"}`}>
          {s === "done" ? <CheckCircle2 className="size-3" aria-hidden /> : <Circle className="size-3" aria-hidden />} {x}
        </span>
      ))}
    </div>
  );
}

export function LogMock() {
  return (
    <ul className="grid gap-1 font-mono text-[10px] text-mute">
      <li className="flex items-center gap-1.5"><ScrollText className="size-3 text-leaf" aria-hidden /> 11.02 · DISBURSE · #a91f</li>
      <li className="flex items-center gap-1.5"><ScrollText className="size-3 text-leaf" aria-hidden /> 16.05 · VERIFY · #c3d2</li>
    </ul>
  );
}

/* ── Ilustrasi garis daun/mangrove untuk CTA penutup ─────────────────── */

export function LeafLines({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 360" fill="none" className={className} aria-hidden>
      <g stroke="var(--color-leaf)" strokeOpacity=".22" strokeWidth="1.5" strokeLinecap="round">
        {/* akar & batang mangrove kiri */}
        <path d="M120 360 C130 300 150 250 160 180 M160 180 C140 230 100 270 60 360 M160 180 C185 240 210 290 230 360 M160 180 C160 140 150 110 140 70" />
        <path d="M140 70 c-40 -10 -70 10 -80 40 c40 8 70 -8 80 -40z M150 110 c30 -30 70 -30 95 -10 c-30 25 -70 25 -95 10z M155 150 c-35 -5 -65 15 -72 40 c35 5 62 -12 72 -40z" />
        {/* kanan */}
        <path d="M1060 360 C1050 290 1035 240 1030 170 M1030 170 C1050 230 1090 280 1130 360 M1030 170 C1005 240 985 290 975 360 M1030 170 C1032 130 1045 100 1060 60" />
        <path d="M1060 60 c40 -8 70 12 78 42 c-40 6 -70 -10 -78 -42z M1040 105 c-30 -30 -70 -28 -95 -8 c30 25 70 24 95 8z M1035 145 c35 -3 63 18 70 43 c-35 4 -62 -14 -70 -43z" />
        {/* daun melayang */}
        <path d="M420 90 c20 -25 55 -28 75 -10 c-20 22 -55 26 -75 10z M450 86 l35 -4" />
        <path d="M760 60 c18 -22 50 -24 68 -8 c-18 20 -50 23 -68 8z M786 56 l32 -4" />
        <path d="M0 330 C200 300 400 345 600 320 S1000 300 1200 330" />
      </g>
    </svg>
  );
}
