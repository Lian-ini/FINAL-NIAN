"use client";

import { useEffect, useSyncExternalStore } from "react";

type Language = "id" | "en";

// Format: ["Bahasa Indonesia", "English"]. Tambahkan teks baru di sini.
const pairs: [string, string][] = [
  ["PENDANAAN IKLIM BERBASIS AI", "AI-POWERED CLIMATE FUNDING"],
  ["Karbon Biru", "Blue Carbon"],
  ["Ekonomi Sirkular", "Circular Economy"],
  ["Keanekaragaman Hayati", "Biodiversity"],
  ["Restorasi Mangrove", "Mangrove Restoration"],
  ["Pengelolaan Sampah Komunitas", "Community Waste Management"],
  ["Konservasi Hutan", "Forest Conservation"],
  ["Restorasi pesisir dan penanaman mangrove yang dipimpin komunitas.", "Community-led coastal restoration and mangrove planting."],
  ["Pemilahan sampah lokal, daur ulang, dan inisiatif ekonomi sirkular.", "Local waste sorting, recycling, and circular economy initiatives."],
  ["Perlindungan hutan berbasis komunitas dan konservasi keanekaragaman hayati.", "Community-based forest protection and biodiversity conservation."],
  ["Ilustrasi", "Illustrative"],
  ["Target ilustrasi", "Illustrative target"],
  ["Lihat", "View"],
  ["Analisis proyek", "Project intelligence"],
  ["Dokumen", "Documents"],
  ["Anggaran", "Budget"],
  ["Terverifikasi", "Verified"],
  ["Kesesuaian CSR", "CSR fit"],
  ["Kesiapan pendanaan", "Funding readiness"],
  ["Rekomendasi AI", "AI recommendation"],
  ["Tambahkan bukti mitigasi risiko pesisir.", "Add coastal risk mitigation evidence."],
  ["Portofolio CSR", "CSR Portfolio"],
  ["Ikhtisar keberlanjutan", "Sustainability overview"],
  ["Aktif", "Active"],
  ["Dialokasikan", "Allocated"],
  ["Sesuai rencana", "On track"],
  ["Alokasi pendanaan", "Funding allocation"],
  ["Temukan proyek lingkungan yang relevan", "Discover relevant environmental projects"],
  ["Evaluasi dokumen proyek", "Evaluate project documentation"],
  ["Lacak alokasi pendanaan", "Track funding allocation"],
  ["Pantau pelaksanaan proyek", "Monitor project implementation"],
  ["Buat laporan dampak terstruktur", "Generate structured impact reports"],
  ["Daftarkan inisiatif lingkungan", "Register environmental initiatives"],
  ["Susun proposal profesional dengan AI", "Build professional proposals with AI"],
  ["Terhubung dengan calon pendana CSR", "Connect with potential CSR funders"],
  ["Dokumentasikan kegiatan lingkungan", "Document environmental activities"],
  ["Tampilkan dampak komunitas", "Showcase community impact"],
  ["Dibuat untuk aksi lokal", "Built for local action"],
  ["Dari pengetahuan komunitas menuju dampak yang layak didanai.", "From community knowledge to fundable impact."],
  ["Dokumentasi proyek", "Project documentation"],
  ["Catatan alokasi pendanaan", "Funding allocation records"],
  ["Verifikasi kegiatan", "Activity verification"],
  ["Bukti foto dan lokasi", "Photo & location evidence"],
  ["Pelacakan kemajuan", "Progress tracking"],
  ["Pelaporan yang ditinjau manusia", "Human-reviewed reporting"],
  ["Akuntabilitas manusia tetap penting.", "Human accountability remains essential."],
  ["AI membantu meninjau dokumen dan mengatur bukti, tetapi tidak menggantikan audit lapangan atau validasi independen.", "AI supports document review and evidence organization, but does not replace field audits or independent validation."],
  ["Baik perusahaan yang siap berinvestasi dalam keberlanjutan maupun komunitas yang siap membawa perubahan, langkah berikutnya dimulai di sini.", "Whether you're a company ready to invest in sustainability or a community ready to create change, your next step starts here."],
  ["Infrastruktur berbasis AI yang menghubungkan pendanaan CSR perusahaan dengan aksi lingkungan akar rumput.", "AI-powered infrastructure connecting corporate CSR funding with grassroots environmental action."],
  ["Hak cipta dilindungi.", "All rights reserved."],
  ["Membangun ekosistem dampak iklim yang lebih terhubung dan akuntabel.", "Building a more connected and accountable climate impact ecosystem."],
  ["Menghubungkan aksi iklim dengan pendanaan yang layak diterimanya.", "Connecting climate action with the funding it deserves."],
  ["Dari inisiatif lingkungan akar rumput hingga program CSR perusahaan, Jaga Lestari membuat pendanaan iklim lebih mudah diakses, transparan, dan terukur.", "From grassroots environmental initiatives to corporate CSR programs, Jaga Lestari makes climate funding more accessible, transparent, and measurable."],
  ["Jelajahi Proyek Lingkungan", "Explore Environmental Projects"],
  ["Jadi Mitra Kami", "Partner With Us"],
  ["Memberdayakan komunitas lokal. Mendorong dampak perusahaan.", "Empowering local communities. Enabling corporate impact."],
  ["Inisiatif yang dipimpin komunitas", "Community-led initiatives"],
  ["Aksi lokal, perubahan berkelanjutan", "Local action, lasting change"],
  ["Pendanaan transparan", "Transparent funding"],
  ["Dampak terukur", "Measurable impact"],
  ["Keyakinan kami", "Our belief"],
  ["Setiap aksi iklim layak mendapat kesempatan untuk berkembang.", "Every climate action deserves a chance to grow."],
  ["Sekilas dampak", "Impact at a glance"],
  ["Aksi kecil. Dampak lingkungan yang terukur.", "Small actions. Measurable environmental impact."],
  ["Data demo:", "Demo data:"],
  ["Angka berikut hanya ilustrasi dan bukan pencapaian nyata platform.", "Figures below are illustrative placeholders and do not represent actual platform achievements."],
  ["Proyek Didukung", "Projects Supported"],
  ["Komunitas Terhubung", "Communities Connected"],
  ["Pendanaan Disalurkan", "Funding Distributed"],
  ["Dampak Lingkungan", "Environmental Impact"],
  ["Kesenjangan pendanaan", "The funding gap"],
  ["Proyek lingkungan yang baik seharusnya mudah mendapatkan pendanaan.", "Good environmental projects shouldn't struggle to find funding."],
  ["Untuk komunitas", "For communities"],
  ["Idenya ada. Aksesnya sering terbatas.", "The ideas exist. Access often doesn’t."],
  ["Komunitas lingkungan lokal memiliki semangat dan proyek, tetapi sering kesulitan mengakses pendanaan perusahaan, menyusun proposal profesional, dan menggunakan alat pelaporan dampak.", "Local environmental communities have the passion and projects, but often lack access to corporate funding, professional proposals, and impact reporting tools."],
  ["Untuk perusahaan", "For corporations"],
  ["Niatnya nyata. Verifikasinya menantang.", "The intent is real. Verification is hard."],
  ["Perusahaan ingin menciptakan dampak lingkungan yang berarti, tetapi menemukan proyek tepercaya dan memverifikasi hasilnya masih menjadi tantangan.", "Companies want meaningful environmental impact, but identifying credible projects and verifying their outcomes remains challenging."],
  ["Jaga Lestari menghubungkan kedua pihak melalui satu ekosistem yang transparan.", "Jaga Lestari connects both sides through one transparent ecosystem."],
  ["Cara kerja", "How it works"],
  ["Dari inisiatif lokal menuju dampak terukur.", "From local initiatives to measurable impact."],
  ["Jalur yang lebih jelas dari gagasan awal komunitas hingga aksi lingkungan yang dapat dipertanggungjawabkan.", "A clearer pathway from a community's first idea to accountable environmental action."],
  ["Temukan", "Discover"],
  ["Komunitas mendaftarkan inisiatif dan proposal proyek mereka.", "Communities register their initiatives and project proposals."],
  ["Evaluasi", "Assess"],
  ["AI membantu persiapan, analisis, dan kelengkapan dokumen.", "AI assists with preparation, analysis, and document completeness."],
  ["Cocokkan", "Match"],
  ["Pencocokan cerdas menghubungkan proyek dengan prioritas CSR perusahaan.", "Smart matching connects projects with corporate CSR priorities."],
  ["Pantau", "Monitor"],
  ["Pantau pendanaan, kemajuan, bukti, dan hasil yang dilaporkan.", "Track funding, progress, evidence, and reported outcomes."],
  ["Proyek unggulan", "Featured projects"],
  ["Komunitas nyata. Aksi iklim yang bermakna.", "Real communities. Meaningful climate action."],
  ["Contoh ilustrasi proyek — bukan peluang pendanaan aktif yang telah diverifikasi.", "Illustrative project demonstrations only — not verified active funding opportunities."],
  ["Infrastruktur berbasis AI", "AI-powered infrastructure"],
  ["Teknologi cerdas di balik setiap dampak.", "Intelligence behind every impact."],
  ["AI membantu mengubah inisiatif lingkungan menjadi proyek terstruktur, mudah ditemukan, dan terukur.", "AI helps transform fragmented environmental initiatives into structured, discoverable, and measurable projects."],
  ["Asisten Proposal AI", "AI Proposal Assistant"],
  ["Ubah pengetahuan lokal menjadi proposal pendanaan profesional.", "Turn local knowledge into professional funding proposals."],
  ["Pencocokan CSR Cerdas", "Smart CSR Matching"],
  ["Selaraskan proyek dengan tujuan dan fokus keberlanjutan.", "Align projects with sustainability goals and focus areas."],
  ["Analisis Proyek", "Project Intelligence"],
  ["Tinjau anggaran, risiko, dan kelengkapan dokumen.", "Review budgets, risks, and document completeness."],
  ["Pemantauan Dampak", "Impact Monitoring"],
  ["Atur bukti dan susun laporan dampak.", "Organize evidence and structure impact reporting."],
  ["Pastikan investasi CSR Anda berdampak.", "Make your CSR investment count."],
  ["Temukan inisiatif lingkungan tepercaya, terhubung dengan komunitas lokal, dan pantau kemajuan investasi keberlanjutan Anda.", "Discover credible environmental initiatives, connect with local communities, and monitor the progress of your sustainability investments."],
  ["Jadi Mitra Perusahaan", "Become a Corporate Partner"],
  ["Komunitas Anda dapat menciptakan dampak lebih besar.", "Your community can create a bigger impact."],
  ["Anda membawa inisiatifnya. Jaga Lestari membantu menemukan peluangnya.", "You bring the initiative. Jaga Lestari helps you find the opportunity."],
  ["Daftarkan Komunitas Anda", "Register Your Community"],
  ["Transparansi sejak awal", "Transparency by design"],
  ["Kepercayaan bukan sekadar klaim. Kepercayaan dibuktikan.", "Trust is not claimed. It is demonstrated."],
  ["Mulai perjalanan dampak Anda", "Start your impact journey"],
  ["Mari ubah pendanaan iklim menjadi aksi nyata.", "Let's turn climate funding into climate action."],
  ["Bergabung sebagai Mitra Perusahaan", "Join as a Corporate Partner"],
  ["Daftar sebagai Komunitas", "Register as a Community"],
  ["Platform", "Platform"],
  ["Berpartisipasi", "Get involved"],
  ["Kontak", "Contact"],
  ["Informasi hukum", "Legal"],
  ["Ketentuan Layanan", "Terms of Service"],
  ["Cara Kerja", "How It Works"],
  ["Jelajahi Proyek", "Explore Projects"],
  ["Untuk Perusahaan", "For Corporates"],
  ["Untuk Komunitas", "For Communities"],
  ["Tentang Kami", "About Us"],
  ["Mulai Sekarang", "Get Started"],
  ["Navigasi utama", "Main navigation"],
  ["Navigasi seluler", "Mobile navigation"],
  ["Buka/tutup menu", "Toggle menu"],
  ["Aksi iklim yang terhubung", "Climate action, connected"],
  ["Wujudkan ide berikutnya.", "Make your next idea count."],
  ["Selamat datang kembali.", "Welcome back to the work that matters."],
  ["Temukan mitra dan pendanaan untuk mengembangkan proyek lingkunganmu.", "Find the people and funding that can help your environmental project grow."],
  ["Lanjutkan langkahmu untuk membangun masa depan yang lebih berkelanjutan.", "Pick up where you left off and keep building a more sustainable future."],
  ["Dipimpin komunitas. Transparan. Terukur.", "Community-led. Transparent. Measurable."],
  ["Kembali ke beranda", "Back to home"],
  ["Mulai bersama kami", "Get started with us"],
  ["Senang bertemu lagi", "Welcome back"],
  ["Buat akun", "Create account"],
  ["Masuk ke akun", "Sign in to your account"],
  ["Daftar untuk mulai mengembangkan dampak proyekmu.", "Sign up to grow your project's impact."],
  ["Masukkan detail akun untuk melanjutkan.", "Enter your account details to continue."],
  ["Daftar sebagai", "Register as"],
  ["Komunitas", "Community"],
  ["Kelompok atau penggerak lokal", "Local group or organizer"],
  ["Instansi / Perusahaan", "Organization / Company"],
  ["Lembaga atau mitra CSR", "Institution or CSR partner"],
  ["Nama lengkap", "Full name"],
  ["Nama kamu", "Your name"],
  ["Nama komunitas", "Community name"],
  ["Nama instansi / perusahaan", "Organization / company name"],
  ["Contoh: Komunitas Hijau Bersama", "Example: Green Together Community"],
  ["Nama lembaga atau perusahaan", "Organization or company name"],
  ["Kata sandi", "Password"],
  ["Lupa kata sandi?", "Forgot password?"],
  ["Minimal 8 karakter", "At least 8 characters"],
  ["Saya menyetujui", "I agree to the"],
  ["Syarat Layanan", "Terms of Service"],
  ["Kebijakan Privasi", "Privacy Policy"],
  ["Sudah punya akun?", "Already have an account?"],
  ["Belum punya akun?", "Don't have an account?"],
  ["Daftar sekarang", "Sign up"],
  ["Dengan melanjutkan, kamu ikut mendukung aksi iklim yang berdampak.", "By continuing, you support meaningful climate action."],
  ["Pendaftaran", "Registration for"],
  ["komunitas", "community"],
  ["instansi/perusahaan", "organization/company"],
  ["siap dikirim. Hubungkan autentikasi backend untuk melanjutkan.", "is ready to submit. Connect backend authentication to continue."],
  ["Dana CSR yang sampai ke kampung penanam mangrove.", "CSR funding reaching mangrove-planting communities."],
  ["Masuk", "Sign in"],
  ["Daftar", "Register"],
];

const dictionaries: Record<Language, Map<string, string>> = {
  id: new Map(pairs.map(([id, en]) => [en, id])),
  en: new Map(pairs.map(([id, en]) => [id, en])),
};

function translate(value: string, language: Language) {
  const trimmed = value.trim();
  const found = dictionaries[language].get(trimmed);
  // Spasi di awal dan akhir teks tetap dipertahankan
  return found ? value.replace(trimmed, () => found) : value;
}

// Menyimpan teks asli dan teks yang sedang ditampilkan
type Saved = { original: string; shown: string };
const savedTexts = new WeakMap<Node, Saved>();
const savedAttributes = new WeakMap<Element, Record<string, Saved>>();

function nextState(current: string, saved: Saved | undefined, language: Language): Saved {
  // Jika isinya diubah oleh React, anggap sebagai teks asli yang baru
  const original = saved && saved.shown === current ? saved.original : current;
  return { original, shown: translate(original, language) };
}

// Elemen hasil SSR yang belum di-hydrate React (mis. isi <Suspense> yang baru di-stream)
// belum punya properti internal "__reactFiber$". Teks di dalamnya tidak boleh diubah dulu,
// karena React akan membandingkannya dengan teks dari server dan memicu hydration mismatch.
const hydratedElements = new WeakSet<Element>();

function isHydrated(element: Element | null) {
  if (!element) return false;
  if (hydratedElements.has(element)) return true;
  const hydrated = Object.keys(element).some((key) => key.startsWith("__reactFiber$"));
  if (hydrated) hydratedElements.add(element);
  return hydrated;
}

// Mengembalikan true jika masih ada teks yang menunggu hydration
function translatePage(language: Language) {
  let pending = false;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest("script, style, textarea")) continue;
    const current = node.textContent ?? "";
    const state = nextState(current, savedTexts.get(node), language);
    if (state.shown === current) {
      savedTexts.set(node, state);
      continue;
    }
    if (!isHydrated(node.parentElement)) {
      pending = true;
      continue;
    }
    savedTexts.set(node, state);
    node.textContent = state.shown;
  }

  document.querySelectorAll("[placeholder], [aria-label]").forEach((element) => {
    if (!isHydrated(element)) {
      pending = true;
      return;
    }
    const saved = savedAttributes.get(element) ?? {};
    for (const name of ["placeholder", "aria-label"]) {
      const current = element.getAttribute(name);
      if (current === null) continue;
      saved[name] = nextState(current, saved[name], language);
      if (saved[name].shown !== current) element.setAttribute(name, saved[name].shown);
    }
    savedAttributes.set(element, saved);
  });
  return pending;
}

// Pilihan bahasa dipakai bersama oleh semua tombol (desktop dan seluler)
const STORAGE_KEY = "jaga-lestari-language";
const CHANGE_EVENT = "jaga-lestari-language-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getLanguage(): Language {
  return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "id";
}

function getServerLanguage(): Language {
  return "id";
}

function chooseLanguage(language: Language) {
  localStorage.setItem(STORAGE_KEY, language);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export default function LanguageSwitcher() {
  const language = useSyncExternalStore(subscribe, getLanguage, getServerLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    // Hydration tidak mengubah DOM, jadi MutationObserver tidak terpicu saat bagian
    // yang tertunda selesai di-hydrate. Coba lagi sebentar sampai semuanya siap.
    let retry: number | undefined;
    let attempts = 0;
    const run = () => {
      window.clearTimeout(retry);
      if (translatePage(language) && attempts++ < 100) {
        retry = window.setTimeout(run, 100);
      }
    };
    run();
    const observer = new MutationObserver(() => {
      attempts = 0;
      run();
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "aria-label"],
    });
    return () => {
      observer.disconnect();
      window.clearTimeout(retry);
    };
  }, [language]);

  return (
    <div
      className="flex items-center gap-1 rounded-full border border-line bg-surface/80 p-1 text-[11px] font-bold"
      aria-label="Choose language"
    >
      {(["id", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => chooseLanguage(code)}
          aria-pressed={language === code}
          className={`rounded-full px-2.5 py-1.5 ${language === code ? "bg-leaf text-white" : "text-ink-2"}`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
