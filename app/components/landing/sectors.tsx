"use client";

import { ArrowUpRight, Fish, Recycle, Sprout, SunMedium, Trees, Waves } from "lucide-react";
import { useId, useState } from "react";
import { Illustrative, LayeredPhoto, PhotoPlaceholder } from "./ui";

const sectors = [
  {
    tab: "Mangrove & Pesisir", icon: Waves, photo: "/images/mangrove-project.jpg", alt: "Bibit mangrove ditanam di lumpur pesisir",
    challenge: "Abrasi menggerus garis pantai, sementara kelompok penanam kesulitan membuktikan bibitnya tumbuh.",
    help: "Bukti tanam bertanda GPS, pemantauan tutupan lewat citra satelit, dan pencairan per tahap tumbuh.",
    outcome: "24 ha mangrove direhabilitasi, 3.200 bibit dengan tingkat hidup 82% di bulan keenam.",
  },
  {
    tab: "Reforestasi", icon: Trees, photo: "/images/forest-project.jpg", alt: "Hutan tropis lebat di Kalimantan",
    challenge: "Penanaman sering berhenti di seremoni; pemeliharaan bertahun-tahun jarang didanai.",
    help: "Kontrak bertahap multi-tahun dengan milestone pemeliharaan dan laporan pertumbuhan otomatis.",
    outcome: "120 ha lahan kritis ditanami kembali dengan pendanaan pemeliharaan 3 tahun.",
  },
  {
    tab: "Energi Terbarukan Desa", icon: SunMedium, photo: null, alt: "Panel surya di atap balai desa",
    challenge: "Desa terpencil butuh listrik bersih, tetapi proposalnya jarang sampai ke meja pendana.",
    help: "Templat proposal teknis, pencocokan dengan program CSR energi, dan pemantauan produksi listrik.",
    outcome: "PLTS 30 kWp menerangi 140 rumah dan menggantikan genset solar.",
  },
  {
    tab: "Pengelolaan Sampah", icon: Recycle, photo: "/images/waste-project.jpg", alt: "Warga memilah sampah di bank sampah",
    challenge: "Bank sampah bergerak dengan modal kecil dan pencatatan manual yang sulit diaudit.",
    help: "Pencatatan setoran via WhatsApp, rekap tonase otomatis, dan laporan untuk pendana.",
    outcome: "18 ton sampah per bulan dialihkan dari TPA, 400 nasabah aktif.",
  },
  {
    tab: "Konservasi Laut", icon: Fish, photo: null, alt: "Transplantasi terumbu karang oleh nelayan",
    challenge: "Nelayan penjaga terumbu bekerja tanpa data yang bisa ditunjukkan ke pendana.",
    help: "Log patroli, foto bawah air bertanda lokasi, dan indikator tutupan karang yang terstandar.",
    outcome: "1.500 fragmen karang ditransplantasi, patroli rutin 3 kali sepekan.",
  },
  {
    tab: "Pertanian Regeneratif", icon: Sprout, photo: "/images/community.jpg", alt: "Petani muda menanam bibit bersama",
    challenge: "Petani yang beralih ke praktik regeneratif menanggung risiko panen tanpa jaring pengaman.",
    help: "Pendanaan transisi bertahap, pencatatan praktik lapangan, dan estimasi karbon tanah.",
    outcome: "60 petani beralih ke pupuk organik di 45 ha sawah.",
  },
];

export function SectorTabs() {
  const [active, setActive] = useState(0);
  const base = useId();
  const s = sectors[active]!;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : sectors.length - 1)) % sectors.length;
    setActive(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  };

  return (
    <div data-reveal className="mt-12">
      <div role="tablist" aria-label="Sektor program" onKeyDown={onKey} className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto border-b border-edge px-5 sm:mx-0 sm:px-0">
        {sectors.map((x, i) => {
          const Icon = x.icon;
          const selected = i === active;
          return (
            <button key={x.tab} id={`${base}-tab-${i}`} role="tab" type="button" aria-selected={selected} aria-controls={`${base}-panel`} tabIndex={selected ? 0 : -1} onClick={() => setActive(i)}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-semibold transition ${selected ? "border-leaf text-deep" : "border-transparent text-mute hover:text-deep"}`}>
              <Icon className="size-4" aria-hidden /> {x.tab}
            </button>
          );
        })}
      </div>

      <div key={active} id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${active}`} className="mt-10 grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        {s.photo ? (
          <LayeredPhoto src={s.photo} alt={s.alt} sizes="(max-width: 1024px) 100vw, 600px" frameClassName="aspect-[5/4]" className="pl-4 sm:pl-8" />
        ) : (
          <div className="pl-4 sm:pl-8"><PhotoPlaceholder icon={s.icon} label={s.alt} className="aspect-[5/4]" /></div>
        )}
        <div className="rounded-[24px] bg-white p-7 shadow-card border border-edge sm:p-9">
          <h3 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">{s.tab}</h3>
          <dl className="mt-7 grid gap-6">
            <div><dt className="text-xs font-semibold uppercase tracking-[.14em] text-leaf-dark">Tantangan</dt><dd className="mt-2 text-[15px] leading-7 text-deep">{s.challenge}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-[.14em] text-leaf-dark">Cara Jaga Lestari membantu</dt><dd className="mt-2 text-[15px] leading-7 text-deep">{s.help}</dd></div>
            <div className="rounded-2xl bg-mint p-5">
              <dt className="flex items-center justify-between text-xs font-semibold uppercase tracking-[.14em] text-deep">Contoh hasil <Illustrative /></dt>
              <dd className="mt-2 font-display text-lg font-semibold leading-snug text-deep">{s.outcome}</dd>
            </div>
          </dl>
          <a href="/register" className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-deep underline-offset-4 hover:underline">Ajukan program {s.tab.toLowerCase()} <ArrowUpRight className="size-4" aria-hidden /></a>
        </div>
      </div>
    </div>
  );
}
