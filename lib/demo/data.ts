/**
 * FIXTURE data contoh (fiktif). Semua nama & angka adalah ilustrasi.
 * Jangan impor file ini dari komponen: baca data lewat repository di `lib/data/*`
 * (aturan ESLint `no-restricted-imports` menjaga batas ini).
 */
import type { Activity, Candidate, FeedItem, CommunityProfile, Company, Disbursement, MoneyItem, Notice, Program, Task, TeamMember, VerificationRecord, VerifierProfile } from "../domain/types";

export const COMPANY: Company = {
  id: "company-demo",
  name: "PT Nusantara Energi Hijau",
  short: "Nusantara Energi Hijau",
  user: "Dewi Lestari",
  role: "Manajer CSR & Keberlanjutan",
  budget: 3_200_000_000,
};

export const PROGRAMS: Program[] = [
  {
    id: "bedono", title: "Rehabilitasi Mangrove Bedono", community: "Kelompok Tani Mangrove Bedono", leader: "Ibu Sutini",
    village: "Desa Bedono, Sayung", regency: "Demak", province: "Jawa Tengah", lat: -6.9236, lng: 110.4936, sector: "mangrove",
    funder: COMPANY.name, budget: 480_000_000, disbursed: 192_000_000, spent: 146_500_000, progress: 62, stage: 3, status: "berjalan",
    seedlings: 12_400, hectares: 18, co2: 252, beneficiaries: 210, members: 34, photo: "/images/mangrove-hero.jpg",
    lastActivity: "Menanam 450 bibit mangrove di blok B", lastActivityAt: "2026-12-21T08:00:00+07:00", startedAt: "2026-07-03T09:12:00+07:00",
  },
  {
    id: "tongke", title: "Sabuk Hijau Pesisir Tongke-Tongke", community: "Kelompok Pesisir Tongke-Tongke", leader: "Pak Haris Daeng",
    village: "Tongke-Tongke, Sinjai Timur", regency: "Sinjai", province: "Sulawesi Selatan", lat: -5.145, lng: 120.288, sector: "mangrove",
    funder: COMPANY.name, budget: 350_000_000, disbursed: 210_000_000, spent: 188_000_000, progress: 74, stage: 4, status: "berjalan",
    seedlings: 9_800, hectares: 12, co2: 168, beneficiaries: 165, members: 27, photo: "/images/mangrove-project.jpg",
    lastActivity: "Verifikator mengunjungi lokasi", lastActivityAt: "2026-12-21T06:30:00+07:00", startedAt: "2026-05-12T10:00:00+07:00",
  },
  {
    id: "sembalun", title: "PLTS Komunal Sembalun", community: "Kelompok Energi Surya Sembalun", leader: "Pak Lalu Ahmad",
    village: "Sembalun Lawang", regency: "Lombok Timur", province: "Nusa Tenggara Barat", lat: -8.36, lng: 116.53, sector: "energi",
    funder: COMPANY.name, budget: 620_000_000, disbursed: 248_000_000, spent: 231_000_000, progress: 45, stage: 3, status: "perlu-perhatian",
    seedlings: 0, hectares: 0, co2: 96, beneficiaries: 140, members: 18, photo: null,
    lastActivity: "Laporan termin 1 terlambat 5 hari", lastActivityAt: "2026-12-20T15:10:00+07:00", startedAt: "2026-08-01T09:00:00+07:00",
  },
  {
    id: "merasa", title: "Reforestasi Hutan Kampung Merasa", community: "Lembaga Adat Kampung Merasa", leader: "Pak Yohanes Lung",
    village: "Kampung Merasa, Kelay", regency: "Berau", province: "Kalimantan Timur", lat: 1.95, lng: 117.18, sector: "reforestasi",
    funder: COMPANY.name, budget: 540_000_000, disbursed: 324_000_000, spent: 290_000_000, progress: 58, stage: 4, status: "berjalan",
    seedlings: 21_000, hectares: 42, co2: 357, beneficiaries: 320, members: 41, photo: "/images/forest-project.jpg",
    lastActivity: "Patroli hutan & penyulaman 800 bibit", lastActivityAt: "2026-12-19T11:00:00+07:00", startedAt: "2026-04-20T09:00:00+07:00",
  },
  {
    id: "oesapa", title: "Bank Sampah Pesisir Oesapa", community: "Komunitas Bank Sampah Oesapa", leader: "Ibu Maria Tefa",
    village: "Kelurahan Oesapa", regency: "Kota Kupang", province: "Nusa Tenggara Timur", lat: -10.145, lng: 123.633, sector: "sampah",
    funder: "PT Samudra Pangan Lestari", budget: 180_000_000, disbursed: 144_000_000, spent: 132_000_000, progress: 81, stage: 4, status: "berjalan",
    seedlings: 0, hectares: 0, co2: 41, beneficiaries: 400, members: 22, photo: "/images/waste-project.jpg",
    lastActivity: "1,8 ton sampah dipilah minggu ini", lastActivityAt: "2026-12-18T16:20:00+07:00", startedAt: "2026-03-02T09:00:00+07:00",
  },
  {
    id: "derawan", title: "Transplantasi Karang Pulau Derawan", community: "Kelompok Nelayan Penyu Derawan", leader: "Pak Rusdi",
    village: "Pulau Derawan", regency: "Berau", province: "Kalimantan Timur", lat: 2.285, lng: 118.245, sector: "laut",
    funder: COMPANY.name, budget: 290_000_000, disbursed: 87_000_000, spent: 52_000_000, progress: 30, stage: 2, status: "perlu-perhatian",
    seedlings: 0, hectares: 1.2, co2: 0, beneficiaries: 95, members: 16, photo: null,
    lastActivity: "Jumlah fragmen tidak sesuai laporan (selisih 18%)", lastActivityAt: "2026-12-17T13:00:00+07:00", startedAt: "2026-09-15T09:00:00+07:00",
  },
  {
    id: "wedung", title: "Sawah Organik Wedung", community: "Gapoktan Sumber Rejeki", leader: "Pak Slamet Riyadi",
    village: "Desa Mutih Wetan, Wedung", regency: "Demak", province: "Jawa Tengah", lat: -6.78, lng: 110.6, sector: "pertanian",
    funder: COMPANY.name, budget: 210_000_000, disbursed: 0, spent: 0, progress: 10, stage: 1, status: "menunggu",
    seedlings: 0, hectares: 45, co2: 0, beneficiaries: 60, members: 60, photo: "/images/community.jpg",
    lastActivity: "Disetujui, menunggu pencairan termin 1", lastActivityAt: "2026-12-16T10:00:00+07:00", startedAt: "2026-12-10T09:00:00+07:00",
  },
  {
    id: "bonto", title: "Kebun Bibit Desa Bonto", community: "Kelompok Wanita Tani Bonto Lestari", leader: "Ibu Hasnawati",
    village: "Desa Bonto, Sinjai Barat", regency: "Sinjai", province: "Sulawesi Selatan", lat: -5.21, lng: 119.95, sector: "reforestasi",
    funder: COMPANY.name, budget: 150_000_000, disbursed: 150_000_000, spent: 149_200_000, progress: 100, stage: 5, status: "selesai",
    seedlings: 30_000, hectares: 15, co2: 128, beneficiaries: 85, members: 25, photo: "/images/final-forest.jpg",
    lastActivity: "Program selesai, laporan akhir terbit", lastActivityAt: "2026-11-28T10:00:00+07:00", startedAt: "2026-01-10T09:00:00+07:00",
  },
];


/* ── Kegiatan lapangan ─────────────────────────────────────────────── */

export const ACTIVITIES: Activity[] = [
  { id: "k-101", programId: "bedono", type: "Penanaman", title: "Kelompok Tani Bedono menanam 450 bibit mangrove", at: "2026-12-21T08:00:00+07:00", photos: ["/images/mangrove-hero.jpg", "/images/mangrove-project.jpg", "/images/community.jpg"], lat: -6.9241, lng: 110.4929, count: 450, unit: "bibit", status: "ditinjau", reportedBy: "Ibu Sutini" },
  { id: "k-102", programId: "tongke", type: "Verifikasi", title: "Verifikator mengunjungi lokasi Tongke-Tongke, Sinjai", at: "2026-12-21T06:30:00+07:00", photos: ["/images/mangrove-project.jpg"], lat: -5.1452, lng: 120.2884, count: 2_400, unit: "bibit dicek", status: "terverifikasi", reportedBy: "Rizky Pratama", verifier: "Rizky Pratama", verifiedAt: "2026-12-21T07:45:00+07:00" },
  { id: "k-103", programId: "merasa", type: "Patroli", title: "Patroli hutan dan penyulaman 800 bibit di Kampung Merasa", at: "2026-12-19T11:00:00+07:00", photos: ["/images/forest-project.jpg", "/images/final-forest.jpg"], lat: 1.951, lng: 117.182, count: 800, unit: "bibit", status: "terverifikasi", reportedBy: "Pak Yohanes Lung", verifier: "Andi Saputra", verifiedAt: "2026-12-20T09:10:00+07:00" },
  { id: "k-104", programId: "oesapa", type: "Pembersihan", title: "Bersih pantai Oesapa dan pemilahan 1,8 ton sampah", at: "2026-12-18T16:20:00+07:00", photos: ["/images/waste-project.jpg"], lat: -10.146, lng: 123.634, count: 1_800, unit: "kg sampah", status: "terverifikasi", reportedBy: "Ibu Maria Tefa", verifier: "Yuliana Nenobais", verifiedAt: "2026-12-19T10:30:00+07:00" },
  { id: "k-105", programId: "derawan", type: "Perawatan", title: "Perawatan rak transplantasi karang Derawan", at: "2026-12-17T13:00:00+07:00", photos: [], lat: 2.2855, lng: 118.2452, count: 320, unit: "fragmen", status: "perlu-perbaikan", reportedBy: "Pak Rusdi", verifier: "Andi Saputra", verifiedAt: "2026-12-18T15:00:00+07:00", note: "Hitungan lapangan 262 fragmen, selisih 18% dari laporan." },
  { id: "k-106", programId: "sembalun", type: "Instalasi", title: "Pemasangan 24 panel surya di balai dusun Sembalun", at: "2026-12-16T10:30:00+07:00", photos: [], lat: -8.3602, lng: 116.5304, count: 24, unit: "panel", status: "dilaporkan", reportedBy: "Pak Lalu Ahmad" },
  { id: "k-107", programId: "bedono", type: "Pembibitan", title: "Persemaian 2.000 propagul di kebun bibit Bedono", at: "2026-12-14T09:00:00+07:00", photos: ["/images/community.jpg", "/images/mangrove-project.jpg"], lat: -6.9232, lng: 110.494, count: 2_000, unit: "propagul", status: "terverifikasi", reportedBy: "Ibu Sutini", verifier: "Rizky Pratama", verifiedAt: "2026-12-15T11:20:00+07:00" },
  { id: "k-108", programId: "wedung", type: "Pelatihan", title: "Pelatihan pupuk organik untuk 60 petani Wedung", at: "2026-12-12T08:30:00+07:00", photos: ["/images/community.jpg"], lat: -6.7802, lng: 110.6004, count: 60, unit: "petani", status: "terverifikasi", reportedBy: "Pak Slamet Riyadi", verifier: "Rizky Pratama", verifiedAt: "2026-12-13T10:00:00+07:00" },
  { id: "k-109", programId: "tongke", type: "Penanaman", title: "Penanaman 1.200 bibit di sabuk hijau Tongke-Tongke", at: "2026-12-10T07:30:00+07:00", photos: ["/images/mangrove-hero.jpg"], lat: -5.1448, lng: 120.2879, count: 1_200, unit: "bibit", status: "terverifikasi", reportedBy: "Pak Haris Daeng", verifier: "Rizky Pratama", verifiedAt: "2026-12-11T14:00:00+07:00" },
  { id: "k-110", programId: "bonto", type: "Pembibitan", title: "Serah terima 30.000 bibit ke 12 desa di Sinjai Barat", at: "2026-11-27T09:00:00+07:00", photos: ["/images/final-forest.jpg", "/images/forest-project.jpg"], lat: -5.2102, lng: 119.9503, count: 30_000, unit: "bibit", status: "terverifikasi", reportedBy: "Ibu Hasnawati", verifier: "Rizky Pratama", verifiedAt: "2026-11-28T10:00:00+07:00" },
];

/** Peristiwa pencairan untuk feed publik. */
export const FUND_EVENTS: FeedItem[] = [
  { id: "dana-merasa", text: "PT Nusantara Energi Hijau mencairkan termin 2 untuk Kampung Merasa", at: "2026-12-20T14:00:00+07:00", kind: "dana", href: "/kegiatan/k-103", sector: "reforestasi" },
  { id: "dana-oesapa", text: "PT Samudra Pangan Lestari mencairkan termin 2 untuk Bank Sampah Oesapa", at: "2026-12-19T13:30:00+07:00", kind: "dana", href: "/kegiatan/k-104", sector: "sampah" },
];

/* ── Pencairan dana ────────────────────────────────────────────────── */

export const DISBURSEMENTS: Disbursement[] = [
  { id: "d-01", programId: "bedono", termin: "Termin 1 · Persiapan & persemaian", amount: 192_000_000, status: "dicairkan", evidence: 14, verifier: "Rizky Pratama", date: "2026-07-12T11:47:00+07:00" },
  { id: "d-02", programId: "bedono", termin: "Termin 2 · Penanaman", amount: 168_000_000, status: "menunggu-verifikasi", evidence: 9, date: "2026-12-23T09:00:00+07:00" },
  { id: "d-03", programId: "tongke", termin: "Termin 2 · Penanaman lanjutan", amount: 105_000_000, status: "siap-dicairkan", evidence: 18, verifier: "Rizky Pratama", date: "2026-12-21T07:45:00+07:00" },
  { id: "d-04", programId: "merasa", termin: "Termin 2 · Penyulaman & patroli", amount: 162_000_000, status: "siap-dicairkan", evidence: 22, verifier: "Andi Saputra", date: "2026-12-20T09:10:00+07:00" },
  { id: "d-05", programId: "sembalun", termin: "Termin 2 · Instalasi panel", amount: 248_000_000, status: "menunggu-verifikasi", evidence: 3, date: "2026-12-28T09:00:00+07:00" },
  { id: "d-06", programId: "wedung", termin: "Termin 1 · Pelatihan & input organik", amount: 84_000_000, status: "dijadwalkan", evidence: 2, date: "2026-12-27T09:00:00+07:00" },
  { id: "d-07", programId: "derawan", termin: "Termin 2 · Perluasan rak karang", amount: 116_000_000, status: "menunggu-verifikasi", evidence: 4, date: "2027-01-05T09:00:00+07:00" },
  { id: "d-08", programId: "merasa", termin: "Termin 1 · Pembibitan", amount: 162_000_000, status: "dicairkan", evidence: 16, verifier: "Andi Saputra", date: "2026-08-02T10:15:00+07:00" },
];

/* ── Pencocokan inisiatif (Temukan Inisiatif) ──────────────────────── */

export const CANDIDATES: Candidate[] = [
  { id: "c-1", title: "Restorasi Mangrove Timbulsloko", community: "Kelompok Tani Mangrove Timbulsloko", location: "Sayung, Demak", sector: "mangrove", need: 320_000_000, score: 92, reasons: ["Sektor mangrove sesuai fokus CSR Anda", "18 km dari Terminal LNG Semarang (Ring 2)", "Mendukung SDG 13 & 14"], members: 29, since: 2019, legal: true, photo: "/images/mangrove-project.jpg", summary: "Menahan abrasi yang sudah menenggelamkan 3 dusun dengan sabuk mangrove 10 ha." },
  { id: "c-2", title: "Kebun Bibit Pesisir Lamalera", community: "Komunitas Muda Lamalera", location: "Lembata, NTT", sector: "mangrove", need: 210_000_000, score: 86, reasons: ["Anggaran sesuai rentang hibah", "Komunitas muda dengan rekam jejak 3 tahun", "Mendukung SDG 14"], members: 15, since: 2021, legal: false, photo: "/images/community.jpg", summary: "Persemaian mangrove dan cemara laut dikelola pemuda desa nelayan." },
  { id: "c-3", title: "Mikrohidro Dusun Tepal", community: "Kelompok Energi Tepal", location: "Sumbawa, NTB", sector: "energi", need: 540_000_000, score: 78, reasons: ["Energi desa termasuk prioritas kedua", "Wilayah operasional NTB", "Mengganti genset solar"], members: 21, since: 2020, legal: true, photo: null, summary: "Pembangkit mikrohidro 25 kW untuk 110 rumah yang belum teraliri listrik 24 jam." },
  { id: "c-4", title: "Agroforestri Kopi Lereng Kelud", community: "Gapoktan Margo Rukun", location: "Blitar, Jawa Timur", sector: "reforestasi", need: 260_000_000, score: 74, reasons: ["Reforestasi sesuai fokus sekunder", "Dampak ekonomi petani terukur", "Mendukung SDG 15"], members: 48, since: 2016, legal: true, photo: "/images/forest-project.jpg", summary: "Menanam pohon naungan di kebun kopi lereng untuk mengurangi longsor." },
];

/* ── Verifikator ───────────────────────────────────────────────────── */

export const VERIFIER: VerifierProfile = { name: "Rizky Pratama", region: "Jawa Tengah & Sulawesi Selatan", since: 2025, skills: ["Mangrove", "Reforestasi", "Pertanian"], location: [-6.9667, 110.4167] };

export const TASKS: Task[] = [
  { id: "t-1", programId: "bedono", activityId: "k-101", title: "Verifikasi penanaman 450 bibit · blok B", distanceKm: 8.4, deadline: "2026-12-21T15:00:00+07:00", priority: "tinggi", reportedCount: 450, unit: "bibit", checklist: ["Jumlah bibit sesuai laporan?", "Kondisi tanaman sehat?", "Papan program terpasang?", "Ajir & tali pengaman terpasang?"], status: "baru" },
  { id: "t-2", programId: "wedung", title: "Cek lahan sawah organik sebelum Termin 1", distanceKm: 31.2, deadline: "2026-12-21T17:00:00+07:00", priority: "sedang", reportedCount: 45, unit: "hektar", checklist: ["Luas lahan sesuai proposal?", "Petani peserta hadir?", "Papan program terpasang?"], status: "baru" },
  { id: "t-3", programId: "bedono", title: "Uji tingkat hidup bibit Termin 1", distanceKm: 8.9, deadline: "2026-12-22T12:00:00+07:00", priority: "rendah", reportedCount: 2_000, unit: "bibit", checklist: ["Tingkat hidup di atas 70%?", "Tidak ada serangan hama?", "Papan program terpasang?"], status: "baru" },
];

export const VERIFIER_HISTORY: VerificationRecord[] = [
  { id: "h-1", program: "Sabuk Hijau Pesisir Tongke-Tongke", at: "2026-12-21T07:45:00+07:00", result: "terverifikasi", minutes: 52 },
  { id: "h-2", program: "Rehabilitasi Mangrove Bedono", at: "2026-12-15T11:20:00+07:00", result: "terverifikasi", minutes: 47 },
  { id: "h-3", program: "Sawah Organik Wedung", at: "2026-12-13T10:00:00+07:00", result: "terverifikasi", minutes: 38 },
  { id: "h-4", program: "Sabuk Hijau Pesisir Tongke-Tongke", at: "2026-12-11T14:00:00+07:00", result: "terverifikasi", minutes: 61 },
  { id: "h-5", program: "Kebun Bibit Desa Bonto", at: "2026-11-28T10:00:00+07:00", result: "terverifikasi", minutes: 44 },
  { id: "h-6", program: "Rehabilitasi Mangrove Bedono", at: "2026-11-20T09:30:00+07:00", result: "perlu-perbaikan", minutes: 55 },
  { id: "h-7", program: "Kebun Bibit Desa Bonto", at: "2026-11-08T13:15:00+07:00", result: "terverifikasi", minutes: 40 },
];

/* ── Komunitas (akun demo: Bedono) ─────────────────────────────────── */

export const COMMUNITY_USER: CommunityProfile = { name: "Ibu Sutini", group: "Kelompok Tani Mangrove Bedono", phone: "0812-2345-6789", programId: "bedono" };

export const MONEY: MoneyItem[] = [
  { id: "m-1", kind: "masuk", label: "Termin 1 dari PT Nusantara Energi Hijau", amount: 192_000_000, at: "2026-07-12T11:47:00+07:00" },
  { id: "m-2", kind: "keluar", label: "Pembelian 15.000 propagul mangrove", amount: 45_000_000, at: "2026-07-20T10:00:00+07:00", receipt: true },
  { id: "m-3", kind: "keluar", label: "Upah tanam anggota (Agustus–Oktober)", amount: 61_200_000, at: "2026-10-31T16:00:00+07:00", receipt: true },
  { id: "m-4", kind: "keluar", label: "Ajir bambu & tali pengaman", amount: 18_300_000, at: "2026-11-12T09:30:00+07:00", receipt: true },
  { id: "m-5", kind: "keluar", label: "Sewa perahu & bahan bakar", amount: 22_000_000, at: "2026-12-05T08:00:00+07:00", receipt: false },
];

/* ── Notifikasi, tim ───────────────────────────────────────────────── */

export const NOTICES: Notice[] = [
  { id: "n-1", title: "Milestone terverifikasi", body: "Tongke-Tongke: penanaman lanjutan diverifikasi Rizky Pratama.", at: "2026-12-21T07:45:00+07:00", tone: "ok", href: "/kegiatan/k-102" },
  { id: "n-2", title: "Laporan baru masuk", body: "Bedono melaporkan 450 bibit tertanam di blok B.", at: "2026-12-21T08:00:00+07:00", tone: "info", href: "/kegiatan/k-101" },
  { id: "n-3", title: "Butuh persetujuan", body: "Termin 2 Kampung Merasa siap dicairkan (Rp 162 jt).", at: "2026-12-20T09:10:00+07:00", tone: "warn", href: "/perusahaan/pencairan" },
  { id: "n-4", title: "Selisih hitungan", body: "Derawan: fragmen karang 18% di bawah laporan.", at: "2026-12-18T15:00:00+07:00", tone: "bad", href: "/kegiatan/k-105" },
  { id: "n-5", title: "Laporan terlambat", body: "PLTS Sembalun belum mengirim laporan termin 1.", at: "2026-12-16T09:00:00+07:00", tone: "warn", href: "/perusahaan/portofolio/sembalun" },
];

export const TEAM: TeamMember[] = [
  { id: "tm-1", name: "Dewi Lestari", email: "dewi.lestari@nusantaraenergihijau.co.id", role: "Admin", status: "aktif" },
  { id: "tm-2", name: "Bagus Wicaksono", email: "bagus.w@nusantaraenergihijau.co.id", role: "Approver", status: "aktif" },
  { id: "tm-3", name: "Ratna Siregar", email: "ratna.siregar@nusantaraenergihijau.co.id", role: "Approver", status: "aktif" },
  { id: "tm-4", name: "Fajar Nugroho", email: "fajar.n@nusantaraenergihijau.co.id", role: "Viewer", status: "diundang" },
];
