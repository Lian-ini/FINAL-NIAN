"use client";

import { useState } from "react";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"] });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const presetProjects = [
  {
    id: "mangrove",
    label: "🌱 Tanam Mangrove",
    title: "Rehabilitasi Hutan Mangrove Pesisir",
    place: "Pesisir Banyuasin, Sumsel",
    budget: "Rp 45.000.000",
    impact: "2.500 bibit • Serapan ±55 ton CO₂/tahun",
    sdg: "SDG 13.1 & 14.2",
    funders: [
      {
        name: "PT Samudra Energi",
        program: "Pesisir Lestari & Blue Carbon",
        fit: 96,
        reason: "Prioritas CSR perusahaan berfokus pada rehabilitasi pesisir Sumatera bagian selatan.",
      },
      {
        name: "Bank Nusantara",
        program: "Hijau Bersama Komunitas",
        fit: 84,
        reason: "Mendukung inisiatif kelompok tani/nelayan lokal dengan pelaporan berbasis foto.",
      },
    ],
  },
  {
    id: "sampah",
    label: "♻️ Bank Sampah",
    title: "Pengelolaan Bank Sampah Mandiri",
    place: "Kelurahan 16 Ilir, Palembang",
    budget: "Rp 28.000.000",
    impact: "1,8 ton plastik terkelola/bulan • 45 KK aktif",
    sdg: "SDG 12.5 & 13.3",
    funders: [
      {
        name: "PT Kemasan Raya",
        program: "Sirkular Ekonomi Kampung",
        fit: 94,
        reason: "Target Extended Producer Responsibility (EPR) untuk pengumpulan plastik PET perkotaan.",
      },
      {
        name: "Telkom Mitra",
        program: "Kampung Digital Hijau",
        fit: 79,
        reason: "Cocok jika pencatatan setoran sampah nasabah menggunakan aplikasi digital.",
      },
    ],
  },
  {
    id: "surya",
    label: "☀️ Listrik Surya Desa",
    title: "Instalasi PLTS Komunal Terpadu",
    place: "Desa Muara Lawai, Lahat",
    budget: "Rp 75.000.000",
    impact: "3,2 kWp PLTS Komunal • 30 Rumah & Posyandu",
    sdg: "SDG 7.1 & 13.2",
    funders: [
      {
        name: "PT Cahaya Tambang",
        program: "Transisi Energi Desa Ring-1",
        fit: 95,
        reason: "Lokasi desa berada dalam radius prioritas program transisi energi bersih perusahaan.",
      },
      {
        name: "Telkom Mitra",
        program: "Kampung Digital Hijau",
        fit: 75,
        reason: "Mendukung penyediaan daya mandiri untuk akses internet balai desa.",
      },
    ],
  },
];

const steps = [
  {
    num: "01",
    title: "Ceritakan proyek lapanganmu",
    text: "Tulis lokasi, masalah lingkungan sekitar, dan kebutuhan dana dengan bahasa sehari-hari. Tidak perlu istilah rumit.",
  },
  {
    num: "02",
    title: "AI mencocokkan kriteria CSR",
    text: "EcoGrant AI memetakan fokus ESG perusahaan, radius wilayah operasi, dan target SDGs untuk mencari sponsor paling relevan.",
  },
  {
    num: "03",
    title: "Draf proposal & audit transparan",
    text: "Sistem menyusun draf proposal standar korporat secara otomatis lengkap dengan indikator dampak yang siap dikirim.",
  },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>("preset");
  const [selectedPresetId, setSelectedPresetId] = useState(presetProjects[0].id);
  const [selectedFunder, setSelectedFunder] = useState<string | null>(null);

  const [customTitle, setCustomTitle] = useState("Sumur Bor Air Bersih Komunal");
  const [customPlace, setCustomPlace] = useState("Desa Tanjung Seteko, Indralaya");
  const [customBudget, setCustomBudget] = useState("Rp 35.000.000");
  const [customImpact, setCustomImpact] = useState("150 Kepala Keluarga • Akses air bersih harian");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  let currentProject;
  if (activeTab === "preset") {
    const p = presetProjects.find((item) => item.id === selectedPresetId)!;
    currentProject = {
      title: p.title,
      place: p.place,
      budget: p.budget,
      impact: p.impact,
      sdg: p.sdg,
      funders: p.funders,
    };
  } else {
    currentProject = {
      title: customTitle || "Proyek Lingkungan Komunitas",
      place: customPlace || "Lokasi Proyek",
      budget: customBudget || "Rp 20.000.000",
      impact: customImpact || "Dampak positif langsung bagi warga",
      sdg: "SDG 13.3 & 17.16",
      funders: [
        {
          name: "PT Nusantara Lestari",
          program: "Dana Hibah Hijau Nusantara",
          fit: 92,
          reason: "Analisis AI mendeteksi kecocokan tinggi dengan pilar sosial-lingkungan dan wilayah operasional perusahaan.",
        },
        {
          name: "Bank Pembangunan Hijau",
          program: "CSR Peduli Komunitas Mandiri",
          fit: 85,
          reason: "Memenuhi kriteria pemberdayaan masyarakat akar rumput dengan transparansi pelaporan keuangan.",
        },
      ],
    };
  }

  const handleRunAIAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 600);
  };

  return (
    <div className={`${body.className} text-slate-100 min-h-screen bg-[#030917]`}>
      {/* HERO SECTION */}
      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-300">
            <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
            <span>AI-Powered Climate Philanthropy • IDN Fest 2026</span>
          </div>

          <h1 className={`${display.className} mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]`}>
            Dana CSR yang sampai ke{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              kampung penanam mangrove.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            EcoGrant AI menjembatani aksi iklim relawan akar rumput dengan program CSR korporat yang memang mencari proyek berdampak nyata secara transparan dan akurat.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#demo-ai"
              className="rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-blue-500/25 transition hover:from-blue-400 hover:to-cyan-300 active:scale-95"
            >
              Coba Simulasi AI
            </a>
            <a
              href="#cara-kerja"
              className="rounded-xl border border-blue-500/30 bg-blue-950/60 px-5 py-3.5 text-sm font-semibold text-blue-200 transition hover:bg-blue-900/60"
            >
              Pelajari Alurnya
            </a>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-blue-900/50 pt-6">
            <div>
              <p className={`${display.className} text-2xl font-extrabold text-white`}>94%</p>
              <p className="text-xs text-slate-400">Akurasi kecocokan ESG</p>
            </div>
            <div>
              <p className={`${display.className} text-2xl font-extrabold text-blue-400`}>5 Menit</p>
              <p className="text-xs text-slate-400">Susun draf proposal</p>
            </div>
            <div>
              <p className={`${display.className} text-2xl font-extrabold text-cyan-300`}>100%</p>
              <p className="text-xs text-slate-400">Jejak penyaluran dana</p>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Interactive AI Matcher Card + Custom Form */}
        <div
          id="demo-ai"
          className="lg:col-span-6 rounded-3xl border border-blue-500/25 bg-[#06172e]/90 p-6 shadow-2xl shadow-blue-950/80 backdrop-blur-xl sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-blue-900/60 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                Live AI Grant Matcher
              </p>
              <p className="text-sm text-slate-300 mt-0.5">Pilih mode simulasi pencocokan:</p>
            </div>
            <span className="rounded-lg bg-blue-500/15 border border-blue-500/30 px-2.5 py-1 text-xs font-bold text-blue-300">
              {currentProject.sdg}
            </span>
          </div>

          {/* Mode Switcher */}
          <div className="mt-4 flex gap-2 rounded-xl bg-blue-950/80 p-1 border border-blue-900/60">
            <button
              onClick={() => { setActiveTab("preset"); setSelectedFunder(null); }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "preset"
                  ? "bg-blue-500 text-slate-950 shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              📂 Studi Kasus Cepat
            </button>
            <button
              onClick={() => { setActiveTab("custom"); setSelectedFunder(null); }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "custom"
                  ? "bg-blue-500 text-slate-950 shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              ✍️ Ketik Proyek Sendiri
            </button>
          </div>

          {activeTab === "preset" && (
            <div className="mt-4 flex flex-wrap gap-2">
              {presetProjects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => { setSelectedPresetId(p.id); setSelectedFunder(null); }}
                  className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    selectedPresetId === p.id
                      ? "bg-cyan-400 text-slate-950 font-bold shadow-md shadow-cyan-400/20"
                      : "bg-blue-950/80 text-slate-300 border border-blue-900/60 hover:border-blue-500/40"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {activeTab === "custom" && (
            <form onSubmit={handleRunAIAnalysis} className="mt-4 space-y-3 rounded-2xl bg-[#030d1d] border border-blue-900/60 p-4">
              <p className="text-xs font-bold text-cyan-300">⚙️ Simulasi Input Proyek Nyata</p>
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Nama / Judul Proyek</label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full rounded-lg border border-blue-900 bg-blue-950/60 px-3 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Lokasi</label>
                  <input
                    type="text"
                    value={customPlace}
                    onChange={(e) => setCustomPlace(e.target.value)}
                    className="w-full rounded-lg border border-blue-900 bg-blue-950/60 px-3 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Estimasi Dana</label>
                  <input
                    type="text"
                    value={customBudget}
                    onChange={(e) => setCustomBudget(e.target.value)}
                    className="w-full rounded-lg border border-blue-900 bg-blue-950/60 px-3 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Target Dampak / Output</label>
                <input
                  type="text"
                  value={customImpact}
                  onChange={(e) => setCustomImpact(e.target.value)}
                  className="w-full rounded-lg border border-blue-900 bg-blue-950/60 px-3 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 py-2 text-xs font-bold text-slate-950 transition hover:opacity-90 cursor-pointer"
              >
                {isAnalyzing ? "🤖 AI Sedang Menganalisis Kriteria ESG..." : "✨ Jalankan Pencocokan AI Sekarang"}
              </button>
            </form>
          )}

          <div className="mt-5 rounded-2xl bg-[#030d1d] border border-blue-900/50 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase text-cyan-400 tracking-wider">Proyek Aktif</span>
                <h2 className={`${display.className} text-lg font-bold text-white`}>{currentProject.title}</h2>
              </div>
              <span className="text-sm font-bold text-cyan-300">{currentProject.budget}</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">📍 {currentProject.place}</p>
            <p className="mt-0.5 text-xs text-blue-300/90">🎯 Target Dampak: {currentProject.impact}</p>
          </div>

          <ul className="mt-5 space-y-4" aria-live="polite">
            {currentProject.funders.map((f) => {
              const isSelected = selectedFunder === f.name;
              return (
                <li
                  key={f.name + f.program}
                  className="rounded-2xl border border-blue-900/50 bg-blue-950/30 p-4 transition hover:border-blue-500/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-white">{f.name}</p>
                      <p className="text-xs text-blue-300/80">{f.program}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block rounded-lg bg-cyan-400/15 border border-cyan-400/30 px-2.5 py-0.5 text-sm font-extrabold text-cyan-300 tabular-nums">
                        {f.fit}% Match
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-950">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-400 to-cyan-300 transition-all duration-500"
                      style={{ width: `${f.fit}%` }}
                    />
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                    <span className="font-semibold text-blue-400">Analisis AI:</span> {f.reason}
                  </p>

                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={() => setSelectedFunder(isSelected ? null : f.name)}
                      className="text-xs font-semibold text-blue-300 hover:text-cyan-300 transition cursor-pointer"
                    >
                      {isSelected ? "Tutup Pratinjau Draf ↑" : "Buat Draf Proposal Otomatis →"}
                    </button>
                  </div>

                  {isSelected && (
                    <div className="mt-3 rounded-xl border border-cyan-300/30 bg-[#020712] p-3.5 text-xs text-slate-300">
                      <p className="font-bold text-cyan-300 mb-1">📄 Draf Surat Pengantar CSR ({f.name})</p>
                      <p className="leading-relaxed">
                        &ldquo;Kepada Tim CSR {f.name}, kami mengajukan kolaborasi program{" "}
                        <strong className="text-white">{f.program}</strong> untuk inisiatif{" "}
                        <strong className="text-white">{currentProject.title}</strong> di{" "}
                        {currentProject.place} senilai {currentProject.budget} dengan proyeksi dampak {currentProject.impact}.&rdquo;
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* CARA KERJA */}
      <section id="cara-kerja" className="border-y border-blue-900/40 bg-[#040e1f]/80 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-400">Alur Kerja Platform</p>
            <h2 className={`${display.className} mt-2 text-3xl font-extrabold text-white sm:text-4xl`}>
              Dari ide di lapangan sampai proposal terkirim
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.num}
                className="rounded-2xl border border-blue-900/50 bg-[#06182e]/70 p-6 transition hover:-translate-y-1 hover:border-blue-500/40"
              >
                <span className={`${display.className} text-4xl font-extrabold text-cyan-300`}>
                  {s.num}
                </span>
                <h3 className="mt-4 text-xl font-bold text-white">{s.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION PENUTUP */}
      <section id="transparansi" className="mx-auto max-w-6xl px-6 py-20">
        <div className="relative overflow-hidden rounded-3xl border border-blue-400/30 bg-gradient-to-br from-blue-600 to-cyan-800 p-8 shadow-2xl sm:p-12">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className={`${display.className} text-3xl font-extrabold text-white sm:text-4xl`}>
                Punya proyek iklim di komunitasmu? Mulai dari satu cerita.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-blue-50/90">
                Biarkan AI menerjemahkan aksi nyata di lapangan menjadi proposal berstandar CSR perusahaan.
              </p>
            </div>
            <a
              href="#demo-ai"
              className="shrink-0 rounded-xl bg-white px-7 py-4 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-cyan-300"
            >
              Daftar sebagai Relawan
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}