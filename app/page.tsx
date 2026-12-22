import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Clock, Code2, FolderSearch,
  LayoutDashboard, Mail, MessageCircle, Minus, Plus, Route, ShieldCheck, Sprout, Users, X, Check,
  Handshake, Leaf, Waves,
} from "lucide-react";
import { LandingNav } from "./components/landing/nav";
import { RevealRoot, Counter } from "./components/landing/motion";
import { LandingActivities } from "./components/domain/activity-section";
import { RolePicker } from "./components/landing/roles";
import { ModulesCarousel } from "./components/landing/modules-carousel";
import { SectorTabs } from "./components/landing/sectors";
import { Container, Illustrative, Logo, SectionHead, btnOutline, btnPrimary } from "./components/landing/ui";
import {
  ChatMock, FieldCheckMock, FundFlow, HeroVisual, LeafLines, LogMock, MatchMock, MeasureMock,
  MilestoneMock, Sparkline, TrailMock, VerifyMock,
} from "./components/landing/visuals";


export const metadata: Metadata = {
  title: "Jaga Lestari — Menghubungkan aksi iklim dengan pendanaan yang layak diterimanya",
  description:
    "Dari inisiatif lingkungan akar rumput hingga program CSR perusahaan, Jaga Lestari membuat pendanaan iklim lebih mudah diakses, transparan, dan terukur.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Jaga Lestari — Pendanaan iklim yang transparan dan terukur",
    description: "Dana CSR yang sampai ke kampung penanam mangrove. Setiap rupiah bisa ditelusuri.",
    type: "website",
    locale: "id_ID",
  },
};

/* ── Data konten ─────────────────────────────────────────────────────── */

const pillars = [
  { n: "01", key: "Match", title: "Pencocokan pendana", text: "AI mencocokkan inisiatif lokal dengan pendana, hibah, dan program CSR yang relevan.", Mock: MatchMock },
  { n: "02", key: "Verify", title: "Verifikasi lapangan", text: "Bukti lapangan (foto geotag, citra satelit, laporan warga) diverifikasi sebelum dan sesudah pencairan.", Mock: VerifyMock },
  { n: "03", key: "Measure", title: "Pengukuran dampak", text: "Dampak diukur dan dilaporkan otomatis dalam format yang dipahami tim ESG.", Mock: MeasureMock },
] as const;

const steps = [
  { icon: FolderSearch, title: "Daftarkan inisiatif", text: "Komunitas mengisi profil dan rencana program, dibantu AI." },
  { icon: Handshake, title: "Dicocokkan dengan pendana", text: "Program dipertemukan dengan hibah dan CSR yang sesuai." },
  { icon: Route, title: "Dana dicairkan bertahap", text: "Pencairan per milestone setelah bukti terverifikasi." },
  { icon: BarChart3, title: "Dampak dilaporkan & diverifikasi", text: "Verifikator mengecek lapangan, laporan siap ESG terbentuk otomatis." },
];

const beforeAfter = [
  ["Proposal ditulis manual berminggu-minggu", "Proposal dibantu AI, selesai dalam hitungan hari"],
  ["Laporan Excel tercecer di banyak folder", "Dashboard real-time untuk semua program"],
  ["Dana tidak terlacak setelah ditransfer", "Jejak dana transparan dari pusat ke penerima"],
  ["Komunitas kecil tidak terlihat pendana", "Komunitas lokal mudah ditemukan dan dicocokkan"],
];

const channels = [
  { icon: MessageCircle, name: "WhatsApp", text: "Komunitas melapor progres lewat chat dan foto, tanpa aplikasi baru." },
  { icon: LayoutDashboard, name: "Web Dashboard", text: "Tim CSR memantau portofolio, menyetujui pencairan, dan melihat bukti." },
  { icon: Mail, name: "Email & PDF Report", text: "Ringkasan berkala untuk direksi dan dokumen lengkap untuk auditor." },
  { icon: Code2, name: "API", text: "Integrasikan data dampak ke sistem ESG dan pelaporan perusahaan." },
];

const impact = [
  { label: "Hektar mangrove dipulihkan", value: 1248, unit: "ha", icon: Waves, points: [8, 12, 11, 17, 21, 26, 25, 31, 38, 44] },
  { label: "Ton CO₂e diestimasi terserap", value: 18540, unit: "t CO₂e", icon: Leaf, points: [5, 7, 10, 12, 15, 19, 24, 28, 35, 41] },
  { label: "Komunitas didanai", value: 326, unit: "komunitas", icon: Users, points: [3, 6, 8, 9, 13, 15, 18, 22, 24, 30] },
  { label: "Bibit tertanam", value: 412800, unit: "bibit", icon: Sprout, points: [4, 9, 12, 15, 22, 27, 31, 36, 44, 52] },
];

const trust = [
  { title: "Jejak dana dari perusahaan hingga penerima", text: "Setiap transfer tercatat dengan waktu, jumlah, dan pihak yang menerima.", Mock: TrailMock },
  { title: "Verifikasi lapangan sebelum pencairan", text: "Dana tahap berikutnya baru cair setelah bukti lapangan dicek.", Mock: FieldCheckMock },
  { title: "Persetujuan bertahap per milestone", text: "Tim CSR menyetujui tiap tahap; komunitas tahu persis apa yang dibutuhkan.", Mock: MilestoneMock },
  { title: "Log aktivitas yang bisa diaudit", text: "Riwayat persetujuan, perubahan, dan pencairan tidak bisa dihapus diam-diam.", Mock: LogMock },
];

const stories = [
  { img: "/images/mangrove-project.jpg", tag: "Mangrove & Pesisir", title: "Kelompok perempuan pesisir yang menanam 3.200 bibit dalam satu musim", read: 6 },
  { img: "/images/waste-project.jpg", tag: "Pengelolaan Sampah", title: "Dari buku catatan ke WhatsApp: bank sampah yang kini siap diaudit", read: 4 },
  { img: "/images/forest-project.jpg", tag: "Reforestasi", title: "Patroli hutan, citra satelit, dan dana pemeliharaan tiga tahun", read: 7 },
];

const faqs = [
  ["Siapa saja yang bisa mengajukan pendanaan?", "Kelompok masyarakat, koperasi, BUMDes, yayasan, dan NGO yang menjalankan aksi iklim di Indonesia, mulai dari rehabilitasi mangrove, reforestasi, energi terbarukan desa, pengelolaan sampah, konservasi laut, hingga pertanian regeneratif."],
  ["Bagaimana dana diverifikasi?", "Dana dicairkan bertahap per milestone. Sebelum tiap pencairan, bukti lapangan seperti foto bertanda GPS, citra satelit, dan laporan warga dicek kecocokannya dengan lokasi dan rencana program. Verifikator manusia tetap meninjau hasil pemeriksaan otomatis."],
  ["Apakah komunitas kecil tanpa badan hukum bisa ikut?", "Bisa. Komunitas tanpa badan hukum dapat mendaftar dan menyusun proposal. Untuk pencairan, dana dapat disalurkan melalui mitra pendamping seperti yayasan, koperasi, atau pemerintah desa yang berbadan hukum."],
  ["Bagaimana laporan untuk tim ESG dibuat?", "Data dari lapangan (progres, foto, indikator) otomatis dirangkum menjadi laporan dampak yang dipetakan ke SDGs dan selaras dengan struktur pelaporan GRI. Laporan bisa diekspor ke PDF dan XLSX, atau ditarik lewat API."],
  ["Berapa biaya menggunakan Jaga Lestari?", "Komunitas dapat mendaftar dan menyusun proposal tanpa biaya. Untuk perusahaan dan lembaga pendana, biaya berlangganan disesuaikan dengan jumlah program dan kebutuhan pelaporan. Jadwalkan demo untuk mendapatkan penawaran."],
];

const footerCols = [
  ["Produk", [["Proposal Builder", "#modul"], ["Funder Matching", "#modul"], ["Disbursement Tracker", "#modul"], ["Impact Dashboard", "#modul"], ["Peta Dampak", "/map"]]],
  ["Untuk Siapa", [["Komunitas", "#peran"], ["Tim CSR", "#peran"], ["Verifikator Lapangan", "#peran"], ["Yayasan & NGO", "#peran"], ["Pemerintah Daerah", "#peran"]]],
  ["Sumber Daya", [["Kegiatan Lapangan", "/kegiatan"], ["Cerita Lapangan", "#cerita"], ["FAQ", "#faq"], ["Panduan Proposal", "#"], ["Dokumentasi API", "#"]]],
  ["Perusahaan", [["Tentang Kami", "#"], ["Karier", "#"], ["Kontak", "#demo"], ["Masuk", "/login"], ["Daftar", "/onboarding"]]],
] as const;

/* ── Halaman ─────────────────────────────────────────────────────────── */

export default function Home() {
  return (
    <main className="landing min-h-screen">
      <RevealRoot />
      <LandingNav />

      {/* 2. HERO */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[520px] bg-gradient-to-b from-tint to-white" />
        <Container className="relative grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-28 lg:pt-16">
          <div data-reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-edge bg-white px-3 py-1.5 text-xs font-semibold text-deep-2 shadow-[0_1px_2px_rgb(15_61_46/.05)]">
              <span className="grid size-5 place-items-center rounded-full bg-mint text-leaf"><Sprout className="size-3" aria-hidden /></span>
              Platform pendanaan iklim untuk Indonesia
            </p>
            <h1 id="hero-title" className="mt-6 font-display text-balance text-[42px] font-bold leading-[1] tracking-[-.045em] text-deep sm:text-6xl lg:text-[72px]">
              Menghubungkan aksi iklim dengan pendanaan yang <span className="text-leaf">layak diterimanya.</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-deep-2">
              Dari inisiatif lingkungan akar rumput hingga program CSR perusahaan, Jaga Lestari membuat pendanaan iklim lebih mudah diakses, transparan, dan terukur.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/onboarding?peran=komunitas" className={`${btnPrimary} group`}>Ajukan Program <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></Link>
              <a href="#kenapa" className={btnOutline}>Lihat Cara Kerjanya</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Jaminan platform">
              {["Dana Terlacak", "Dampak Terverifikasi", "Laporan Siap ESG"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1.5 text-sm font-semibold text-deep">
                  <BadgeCheck className="size-4 text-leaf-dark" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <HeroVisual />
            <p className="mt-4 text-center text-xs text-mute lg:text-right">Angka pada kartu bersifat ilustrasi.</p>
          </div>
        </Container>
      </section>

      {/* 3. UNTUK SIAPA */}
      <section id="peran" aria-labelledby="peran-title" className="py-20 sm:py-28">
        <Container>
          <SectionHead id="peran-title" eyebrow="Untuk siapa" title="Satu platform untuk semua pihak dalam pendanaan iklim." text="Pilih peran Anda dan lihat pekerjaan yang diringankan Jaga Lestari setiap hari." />
          <RolePicker />
        </Container>
      </section>

      {/* 4. KENAPA: TIGA PILAR + CARA KERJA */}
      <section id="kenapa" aria-labelledby="kenapa-title" className="border-t border-edge py-20 sm:py-28">
        <Container>
          <SectionHead id="kenapa-title" eyebrow="Kenapa Jaga Lestari" title="Kenapa pendanaan iklim butuh Jaga Lestari." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {pillars.map(({ n, key, title, text, Mock }, i) => (
              <article key={n} data-reveal style={{ transitionDelay: `${i * 0.1}s` }} className="flex flex-col rounded-[24px] border border-edge bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-leaf/40 sm:p-7">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-5xl font-bold tracking-[-.04em] text-leaf">{n}</span>
                  <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-leaf-dark">{key}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-[-.02em] text-deep">{title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-deep-2">{text}</p>
                <div className="mt-6 flex-1 rounded-[18px] bg-tint p-3" aria-hidden><Mock /></div>
              </article>
            ))}
          </div>

          <div id="cara-kerja" data-reveal className="mt-16 rounded-[24px] border border-edge bg-tint p-6 sm:p-10">
            <h3 className="font-display text-2xl font-bold tracking-[-.02em] text-deep sm:text-3xl">Cara kerjanya</h3>
            <ol className="relative mt-8 grid gap-6 md:grid-cols-4 md:gap-4">
              <div aria-hidden className="absolute left-[12.5%] right-[12.5%] top-6 hidden border-t-2 border-dashed border-leaf/35 md:block" />
              {steps.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
                  <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-leaf shadow-card ring-4 ring-tint">
                    <Icon className="size-5" aria-hidden />
                    <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-leaf font-display text-[11px] font-bold text-white">{i + 1}</span>
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold text-deep">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-deep-2">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* 5. ALUR DANA */}
      <section id="alur-dana" aria-labelledby="alur-title" className="bg-tint py-20 sm:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHead id="alur-title" eyebrow="Untuk tim CSR" title="Dana CSR yang sampai ke kampung penanam mangrove." text="Ikuti satu pencairan dari kantor pusat hingga desa pesisir. Setiap rupiah bisa ditelusuri." />
            <Illustrative className="self-start lg:self-end" />
          </div>
          <FundFlow />
        </Container>
      </section>

      {/* 6. KEGIATAN DI LAPANGAN */}
      <section id="kegiatan" aria-labelledby="kegiatan-title" className="py-20 sm:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHead id="kegiatan-title" eyebrow="Kegiatan di lapangan" title="Lihat aksi iklim yang sedang berjalan." text="Setiap pin adalah program yang didanai. Klik untuk melihat progres dan kegiatan terakhirnya." />
            <Illustrative className="self-start lg:self-end" />
          </div>
          <LandingActivities />
        </Container>
      </section>

      {/* 7. SEBELUM / SESUDAH */}
      <section aria-labelledby="ba-title" className="border-t border-edge py-20 sm:py-28">
        <Container>
          <SectionHead id="ba-title" center title="Dulu ribet. Sekarang terukur." />
          <div data-reveal className="mx-auto mt-12 grid max-w-5xl overflow-hidden rounded-[24px] border border-edge shadow-card md:grid-cols-2">
            <div className="bg-[#f6f7f6] p-7 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-[#6b6f6d]">Sebelum</p>
              <ul className="mt-6 grid gap-4">
                {beforeAfter.map(([before]) => (
                  <li key={before} className="flex items-start gap-3 text-[15px] leading-6 text-[#575c5a]">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#e6e8e7] text-[#7a7f7d]"><X className="size-3.5" strokeWidth={3} aria-hidden /></span>
                    {before}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative bg-white p-7 sm:p-10">
              <div aria-hidden className="absolute inset-y-0 left-0 hidden w-px bg-edge md:block" />
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-leaf-dark">Dengan Jaga Lestari</p>
              <ul className="mt-6 grid gap-4">
                {beforeAfter.map(([, after]) => (
                  <li key={after} className="flex items-start gap-3 text-[15px] font-medium leading-6 text-deep">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-leaf text-white"><Check className="size-3.5" strokeWidth={3} aria-hidden /></span>
                    {after}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* 8. KANAL */}
      <section aria-labelledby="kanal-title" className="border-t border-edge py-20 sm:py-28">
        <Container className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <SectionHead id="kanal-title" eyebrow="Bekerja di tempat mereka berada" title="Komunitas di WhatsApp. Tim CSR di dashboard." />
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {channels.map(({ icon: Icon, name, text }, i) => (
                <div key={name} data-reveal style={{ transitionDelay: `${i * 0.08}s` }} className="rounded-[20px] border border-edge bg-white p-5 transition hover:border-leaf/40 hover:shadow-card">
                  <span className="grid size-10 place-items-center rounded-xl bg-mint text-leaf"><Icon className="size-5" aria-hidden /></span>
                  <h3 className="mt-4 font-display text-lg font-bold text-deep">{name}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-deep-2">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute inset-6 rounded-full bg-mint blur-3xl" />
            <div className="relative"><ChatMock /></div>
          </div>
        </Container>
      </section>

      {/* 9. MODUL PRODUK */}
      <section id="modul" aria-labelledby="modul-title" className="overflow-hidden border-t border-edge py-20 sm:py-28">
        <Container>
          <SectionHead id="modul-title" eyebrow="Modul produk" title="Dari proposal sampai laporan dampak, semua di satu tempat." />
          <ModulesCarousel />
        </Container>
      </section>

      {/* 10. DAMPAK */}
      <section id="dampak" aria-labelledby="dampak-title" className="bg-tint py-20 sm:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHead id="dampak-title" eyebrow="Dampak" title="Lihat dampak yang tercipta." />
            <p className="max-w-sm text-sm leading-6 text-deep-2"><Illustrative className="mr-1.5 align-middle" /> Seluruh angka di bagian ini adalah contoh untuk menggambarkan tampilan dashboard, bukan data nyata.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {impact.map(({ label, value, unit, icon: Icon, points }, i) => (
              <article key={label} data-reveal style={{ transitionDelay: `${i * 0.1}s` }} className="rounded-[24px] border border-edge bg-white p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-mint text-leaf"><Icon className="size-5" aria-hidden /></span>
                  <Illustrative />
                </div>
                <p className="num mt-8 font-display text-[44px] font-bold leading-none tracking-[-.04em] text-leaf">
                  <Counter value={value} />
                </p>
                <p className="mt-1 text-sm font-medium text-deep-2">{unit} · {label}</p>
                <div className="mt-6 border-t border-edge pt-4">
                  <Sparkline points={points} />
                  <p className="mt-1 flex justify-between text-[11px] text-mute"><span>Jan</span><span>Okt</span></p>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* 11. TRANSPARANSI */}
      <section aria-labelledby="trust-title" className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[.85fr_1.15fr]">
          <div>
            <SectionHead id="trust-title" eyebrow="Kepercayaan" title="Dibangun untuk transparansi." text="Kepercayaan tidak diklaim, tetapi ditunjukkan. Setiap pihak melihat jejak yang sama." />
            <div data-reveal className="mt-10">
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-mute">Kerangka pelaporan yang dirujuk</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {["SDGs", "Selaras GRI", "Selaras POJK 51", "GHG Protocol (estimasi)"].map((b) => (
                  <li key={b} className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-leaf/40 bg-white px-3.5 py-2 text-sm font-semibold text-deep">
                    <ShieldCheck className="size-4 text-leaf" aria-hidden /> {b}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-5 text-mute">Placeholder: menunjukkan kerangka yang dijadikan acuan format laporan, bukan sertifikasi.</p>
            </div>
          </div>
          <ul className="grid gap-3">
            {trust.map(({ title, text, Mock }, i) => (
              <li key={title} data-reveal style={{ transitionDelay: `${i * 0.08}s` }} className="grid items-center gap-4 rounded-[20px] border border-edge bg-white p-5 sm:grid-cols-[auto_1fr_auto] sm:gap-6 sm:p-6">
                <span className="font-display text-sm font-bold text-leaf">0{i + 1}</span>
                <div>
                  <h3 className="font-display text-lg font-bold leading-snug text-deep">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-deep-2">{text}</p>
                </div>
                <div className="rounded-xl bg-tint p-3 sm:min-w-[210px]" aria-hidden><Mock /></div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 12. SEKTOR */}
      <section aria-labelledby="sektor-title" className="border-t border-edge py-20 sm:py-28">
        <Container>
          <SectionHead id="sektor-title" eyebrow="Program per sektor" title="Mendanai aksi iklim di setiap lanskap." />
          <SectorTabs />
        </Container>
      </section>

      {/* 13. CERITA */}
      <section id="cerita" aria-labelledby="cerita-title" className="border-t border-edge py-20 sm:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHead id="cerita-title" eyebrow="Jurnal" title="Cerita dari lapangan." />
            <a href="#cerita" className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-dark hover:underline">Semua cerita <ArrowUpRight className="size-4" aria-hidden /></a>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {stories.map((s, i) => (
              <article key={s.title} data-reveal style={{ transitionDelay: `${i * 0.1}s` }} className="group relative flex flex-col overflow-hidden rounded-[24px] border border-edge bg-white transition hover:-translate-y-1 hover:shadow-card">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={s.img} alt="" fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover transition duration-700 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="self-start rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-leaf-dark">{s.tag}</span>
                  <h3 className="mt-4 font-display text-xl font-bold leading-snug tracking-[-.01em] text-deep">
                    <a href="#cerita" className="after:absolute after:inset-0">{s.title}</a>
                  </h3>
                  <p className="mt-auto flex items-center gap-1.5 pt-6 text-sm text-mute"><Clock className="size-4" aria-hidden /> {s.read} menit baca</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-xs text-mute">Artikel contoh untuk keperluan desain.</p>
        </Container>
      </section>

      {/* 14. FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="border-t border-edge py-20 sm:py-28">
        <Container className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <SectionHead id="faq-title" eyebrow="FAQ" title="Pertanyaan yang sering diajukan." text="Belum menemukan jawabannya? Tim kami siap membantu saat demo." />
          <div data-reveal className="border-t border-edge">
            {faqs.map(([q, a], i) => (
              <details key={q} className="group border-b border-edge" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-semibold text-deep [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-edge text-leaf transition group-open:border-leaf group-open:bg-mint">
                    <Plus className="size-4 group-open:hidden" aria-hidden />
                    <Minus className="hidden size-4 group-open:block" aria-hidden />
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 pr-12 text-[15px] leading-7 text-deep-2">{a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* 15. CTA PENUTUP */}
      <section id="demo" aria-labelledby="demo-title" className="relative overflow-hidden bg-gradient-to-b from-tint to-white py-24 sm:py-32">
        <LeafLines className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-[1400px]" />
        <Container className="relative text-center">
          <div data-reveal>
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-leaf shadow-card"><Sprout className="size-7" aria-hidden /></span>
            <h2 id="demo-title" className="mx-auto mt-8 max-w-3xl font-display text-balance text-[40px] font-bold leading-[1.02] tracking-[-.04em] text-deep sm:text-6xl lg:text-[68px]">
              Setiap aksi iklim layak <span className="text-leaf">didanai.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-deep-2">Jadwalkan demo 30 menit dan lihat bagaimana dana CSR Anda sampai ke lapangan.</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <a href="mailto:hello@jagalestari.id?subject=Ajukan%20Demo%20Jaga Lestari%20AI" className={btnPrimary}>Ajukan Demo <ArrowRight className="size-4" aria-hidden /></a>
              <Link href="/onboarding?peran=komunitas" className={btnOutline}>Daftarkan Inisiatif</Link>
            </div>
          </div>
        </Container>
      </section>

      {/* 16. FOOTER */}
      <footer className="border-t border-edge bg-white pb-10 pt-16">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
            <div>
              <Logo />
              <p className="mt-5 max-w-xs text-sm leading-6 text-deep-2">Menghubungkan aksi iklim akar rumput dengan pendanaan yang transparan dan terukur.</p>
              <ul className="mt-6 flex gap-2" aria-label="Media sosial">
                {[["LinkedIn", "in"], ["Instagram", "ig"], ["YouTube", "yt"]].map(([name, short]) => (
                  <li key={name}>
                    <a href="#" aria-label={`Jaga Lestari di ${name}`} className="grid size-10 place-items-center rounded-full border border-edge font-display text-xs font-bold uppercase text-deep-2 transition hover:border-leaf hover:bg-mint hover:text-leaf-dark">{short}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-4">
              {footerCols.map(([head, links]) => (
                <nav key={head} aria-label={head}>
                  <p className="font-display text-sm font-bold text-deep">{head}</p>
                  <ul className="mt-4 grid gap-3">
                    {links.map(([label, href]) => (
                      <li key={label}><a href={href} className="text-sm text-deep-2 transition hover:text-leaf-dark">{label}</a></li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>
          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-edge pt-6 text-sm text-mute sm:flex-row">
            <p>© 2026 Jaga Lestari. Hak cipta dilindungi.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-leaf-dark">Kebijakan Privasi</a>
              <a href="#" className="hover:text-leaf-dark">Syarat Layanan</a>
              <a href="#" className="hover:text-leaf-dark">Keamanan Data</a>
            </div>
          </div>
        </Container>
      </footer>
    </main>
  );
}
