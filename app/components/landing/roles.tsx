"use client";

import { Building2, Check, Clock3, HandHeart, Landmark, ShieldCheck, Users } from "lucide-react";
import { useId, useState } from "react";
import { Illustrative } from "./ui";

const roles = [
  {
    label: "Komunitas Akar Rumput", icon: Users,
    intro: "Fokus di lapangan, biarkan AI membantu urusan dokumen dan laporan.",
    tasks: ["Menyusun proposal hibah", "Mencocokkan program dengan pendana", "Mengunggah bukti lapangan bertanda GPS", "Melapor progres lewat WhatsApp", "Melacak pencairan dana", "Membuat laporan dampak otomatis"],
    stat: { from: "3 minggu", to: "2 hari", label: "Waktu menyusun proposal" },
  },
  {
    label: "Tim CSR Perusahaan", icon: Building2,
    intro: "Temukan program yang kredibel, salurkan bertahap, dan buktikan dampaknya.",
    tasks: ["Menemukan program sesuai prioritas ESG", "Menyaring proposal yang siap didanai", "Menyetujui pencairan per milestone", "Memantau portofolio secara real-time", "Mengekspor laporan selaras GRI & SDG", "Menyiapkan bukti untuk auditor"],
    stat: { from: "10 hari", to: "1 hari", label: "Rekap laporan dampak triwulan" },
  },
  {
    label: "Verifikator Lapangan", icon: ShieldCheck,
    intro: "Satu tugas per layar, langsung dari lokasi, tetap jalan walau sinyal lemah.",
    tasks: ["Melihat jadwal kunjungan hari ini", "Check-in GPS di lokasi program", "Mengisi daftar periksa lapangan", "Memotret bukti dengan panduan sudut", "Membandingkan hitungan dengan laporan", "Mengirim hasil verifikasi"],
    stat: { from: "3 jam", to: "50 menit", label: "Waktu satu kunjungan verifikasi" },
  },
  {
    label: "Yayasan & NGO", icon: HandHeart,
    intro: "Kelola banyak mitra lapangan tanpa tenggelam di spreadsheet.",
    tasks: ["Mengelola banyak mitra lapangan", "Menyalurkan dana hibah bertahap", "Memverifikasi bukti dari mitra", "Menggabungkan data dampak lintas program", "Menyusun laporan untuk donor"],
    stat: { from: "5 hari", to: "1 hari", label: "Verifikasi bukti dari mitra" },
  },
  {
    label: "Pemerintah Daerah", icon: Landmark,
    intro: "Petakan inisiatif iklim di wilayah Anda dan pertemukan dengan pendana.",
    tasks: ["Memetakan inisiatif iklim di wilayah", "Mempertemukan desa dengan dana CSR", "Memantau program prioritas daerah", "Melihat sebaran dampak di peta", "Menyelaraskan program dengan target daerah"],
    stat: { from: "2 bulan", to: "2 minggu", label: "Pemetaan inisiatif desa" },
  },
];

function TickerRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee-wrap overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
      <ul className={`marquee flex w-max gap-3 py-1.5 ${reverse ? "marquee-reverse" : ""}`}>
        {doubled.map((task, i) => (
          <li key={`${task}-${i}`} className="flex shrink-0 items-center gap-2.5 rounded-full border border-edge bg-white py-2.5 pl-2.5 pr-5 text-sm font-medium text-deep shadow-[0_1px_2px_rgb(15_61_46/.04)]">
            <span className="grid size-6 place-items-center rounded-full bg-mint text-leaf-dark"><Check className="size-3.5" strokeWidth={3} aria-hidden /></span>
            {task}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RolePicker() {
  const [active, setActive] = useState(0);
  const base = useId();
  const role = roles[active]!;
  const half = Math.ceil(role.tasks.length / 2);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : roles.length - 1)) % roles.length;
    setActive(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  };

  return (
    <div data-reveal className="mt-12">
      <div role="tablist" aria-label="Pilih peran Anda" onKeyDown={onKey} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {roles.map((r, i) => {
          const Icon = r.icon;
          const selected = i === active;
          return (
            <button
              key={r.label}
              id={`${base}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${base}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${selected ? "border-leaf bg-mint text-deep" : "border-edge bg-white text-deep-2 hover:border-leaf/50 hover:text-leaf-dark"}`}
            >
              <Icon className={`size-4 ${selected ? "text-leaf" : ""}`} aria-hidden /> {r.label}
            </button>
          );
        })}
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${active}`} className="mt-5 overflow-hidden rounded-[24px] border border-edge bg-tint">
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_340px] lg:items-center">
          <div key={active} className="fade-up min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-leaf-dark">{role.label}</p>
            <p className="mt-3 max-w-xl font-display text-2xl font-semibold leading-tight tracking-[-.02em] text-deep sm:text-3xl">{role.intro}</p>
            <p className="sr-only">Tugas yang dibantu Jaga Lestari: {role.tasks.join(", ")}.</p>
            <div className="mt-8 grid gap-2" aria-hidden>
              <TickerRow items={role.tasks} />
              <TickerRow items={role.tasks.slice(half).concat(role.tasks.slice(0, half))} reverse />
            </div>
          </div>
          <div key={`stat-${active}`} className="fade-up rounded-[20px] border border-edge bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-mint text-leaf"><Clock3 className="size-5" aria-hidden /></span>
              <Illustrative />
            </div>
            <p className="mt-6 text-sm font-medium text-deep-2">{role.stat.label} turun dari</p>
            <p className="mt-2 font-display text-[40px] font-bold leading-none tracking-[-.04em]">
              <span className="text-mute/70 line-through decoration-2">{role.stat.from}</span>
              <span className="mt-1 block text-leaf">menjadi {role.stat.to}</span>
            </p>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-tint">
              <div className="h-full w-[14%] rounded-full bg-leaf" />
            </div>
            <p className="mt-2 text-xs text-mute">Angka contoh untuk menggambarkan alur kerja, bukan hasil terukur.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
