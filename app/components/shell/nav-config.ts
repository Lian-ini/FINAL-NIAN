import {
  Banknote, BookOpen, Building2, CalendarCheck, ClipboardCheck, ClipboardList, FileBarChart, FileCheck2, FileText, History, Home, LayoutDashboard,
  ListChecks, Map as MapIcon, MapPinned, Plus, ScrollText, Search, Settings, Sprout, User, UserCog, Users, Wallet, type LucideIcon,
} from "lucide-react";
import type { Area } from "@/lib/areas";

/** Satu menu: label pendek + penjelasan satu kalimat supaya orang awam tahu isinya sebelum membuka. */
export type NavItem = { label: string; href: string; icon: LucideIcon; desc: string; exact?: boolean };
export type NavGroup = { title: string; items: NavItem[] };

export type ShellConfig = {
  roleLabel: string;
  /** Kalimat sederhana: apa yang dikerjakan peran ini di aplikasi. */
  roleHint: string;
  groups: NavGroup[];
  /** Maksimal 5 item untuk navigasi bawah seluler. Sisanya ada di tombol "Menu". */
  mobile: NavItem[];
  fab?: { label: string; href: string; icon: LucideIcon };
  mobileFirst: boolean;
};

const I = (label: string, href: string, icon: LucideIcon, desc: string, exact = false): NavItem => ({ label, href, icon, desc, exact });

/* ── Perusahaan ─────────────────────────────────────────── */
const P = {
  home: I("Ringkasan", "/perusahaan", LayoutDashboard, "Gambaran dana & program, plus hal yang perlu Anda kerjakan", true),
  portfolio: I("Portofolio Program", "/perusahaan/portofolio", Sprout, "Semua program yang Anda danai dan progresnya"),
  discover: I("Temukan Inisiatif", "/perusahaan/temukan", Search, "Cari komunitas baru yang cocok untuk didanai"),
  pay: I("Pencairan Dana", "/perusahaan/pencairan", Banknote, "Setujui pembayaran setelah lapangan diperiksa"),
  field: I("Kegiatan Lapangan", "/perusahaan/kegiatan", MapPinned, "Foto & laporan terbaru dari lokasi program"),
  esg: I("Laporan ESG", "/perusahaan/laporan", FileBarChart, "Buat laporan dampak untuk direksi, unduh PDF/Excel"),
  team: I("Tim", "/perusahaan/tim", Users, "Undang rekan kerja dan atur hak aksesnya"),
  settings: I("Pengaturan", "/perusahaan/pengaturan", Settings, "Profil perusahaan, fokus CSR, notifikasi"),
};

/* ── Komunitas ─────────────────────────────────────────── */
const K = {
  home: I("Beranda", "/komunitas", Home, "Status program dan langkah berikutnya", true),
  report: I("Lapor Kegiatan", "/komunitas/lapor", Plus, "Kirim foto dan jumlah kegiatan hari ini"),
  acts: I("Kegiatan", "/komunitas/kegiatan", ClipboardList, "Laporan yang sudah dikirim dan hasil pemeriksaannya"),
  money: I("Dana", "/komunitas/dana", Wallet, "Uang yang diterima, dipakai, dan kwitansinya"),
  apply: I("Ajukan Pendanaan", "/komunitas/ajukan", Building2, "Minta dana baru, proposal disusun AI"),
  schedule: I("Jadwal Verifikasi", "/komunitas/jadwal", CalendarCheck, "Kapan petugas datang memeriksa"),
  docs: I("Laporan", "/komunitas/laporan", FileText, "Laporan otomatis untuk dikirim ke pendana"),
  profile: I("Profil", "/komunitas/profil", User, "Data kelompok, bantuan, dan keluar"),
};

/* ── Verifikator ───────────────────────────────────────── */
const V = {
  tasks: I("Tugas", "/verifikator", ListChecks, "Lokasi yang harus Anda kunjungi hari ini", true),
  map: I("Peta", "/verifikator/peta", MapIcon, "Lokasi tugas dan rute perjalanan"),
  verify: I("Verifikasi", "/verifikator/verifikasi", ClipboardCheck, "Mulai atau lanjutkan pemeriksaan di lokasi"),
  history: I("Riwayat", "/verifikator/riwayat", History, "Pemeriksaan yang sudah selesai"),
  profile: I("Profil", "/verifikator/profil", User, "Data Anda, bantuan, dan keluar"),
};

/* ── Super admin ───────────────────────────────────────── */
const A = {
  home: I("Ringkasan", "/admin", LayoutDashboard, "Kondisi platform hari ini dan tugas admin", true),
  orgs: I("Organisasi", "/admin/organisasi", Building2, "Setujui atau tangguhkan perusahaan & komunitas"),
  users: I("Pengguna", "/admin/pengguna", UserCog, "Akun setiap orang dan perannya"),
  kyb: I("Dokumen Legal", "/admin/verifications", FileCheck2, "Periksa dokumen KYB/KYC yang diunggah (data asli)"),
  programs: I("Program", "/admin/program", Sprout, "Semua program di platform dan tahapannya"),
  assign: I("Penugasan Verifikator", "/admin/penugasan", ClipboardCheck, "Kirim petugas ke lokasi yang perlu diperiksa"),
  money: I("Dana & Escrow", "/admin/dana", Banknote, "Uang yang masuk, ditahan, dan sudah dicairkan"),
  audit: I("Log Audit", "/admin/audit", ScrollText, "Catatan semua tindakan, tidak bisa dihapus"),
  guide: I("Panduan", "/admin/panduan", BookOpen, "Cara kerja platform untuk setiap peran"),
  settings: I("Pengaturan", "/admin/pengaturan", Settings, "Aturan platform: radius, batas selisih, biaya"),
};

export const SHELL: Record<Area, ShellConfig> = {
  perusahaan: {
    roleLabel: "Perusahaan",
    roleHint: "Anda mendanai program iklim dan memantau ke mana uangnya pergi.",
    mobileFirst: false,
    groups: [
      { title: "Mulai di sini", items: [P.home] },
      { title: "Program", items: [P.portfolio, P.discover, P.field] },
      { title: "Uang & laporan", items: [P.pay, P.esg] },
      { title: "Akun", items: [P.team, P.settings] },
    ],
    mobile: [P.home, { ...P.portfolio, label: "Program" }, { ...P.pay, label: "Pencairan" }, { ...P.field, label: "Kegiatan" }, { ...P.esg, label: "Laporan" }],
    fab: { label: "Temukan inisiatif", href: P.discover.href, icon: Search },
  },
  komunitas: {
    roleLabel: "Komunitas",
    roleHint: "Anda melaporkan kegiatan di lapangan dan menerima dana bertahap.",
    mobileFirst: true,
    groups: [
      { title: "Mulai di sini", items: [K.home, K.report] },
      { title: "Kegiatan & dana", items: [K.acts, K.money, K.schedule] },
      { title: "Pendanaan & laporan", items: [K.apply, K.docs] },
      { title: "Akun", items: [K.profile] },
    ],
    mobile: [K.home, K.acts, K.money, K.docs, K.profile],
    fab: { label: "Lapor kegiatan", href: K.report.href, icon: Plus },
  },
  verifikator: {
    roleLabel: "Verifikator",
    roleHint: "Anda mendatangi lokasi dan memastikan laporan komunitas sesuai kenyataan.",
    mobileFirst: true,
    groups: [
      { title: "Hari ini", items: [V.tasks, V.map, V.verify] },
      { title: "Catatan", items: [V.history] },
      { title: "Akun", items: [V.profile] },
    ],
    mobile: [V.tasks, V.map, V.verify, V.history, V.profile],
  },
  admin: {
    roleLabel: "Super Admin",
    roleHint: "Anda menjaga platform: memeriksa akun, menugaskan verifikator, mengawasi dana.",
    mobileFirst: false,
    groups: [
      { title: "Mulai di sini", items: [A.home] },
      { title: "Akun & legalitas", items: [A.orgs, A.users, A.kyb] },
      { title: "Program & lapangan", items: [A.programs, A.assign] },
      { title: "Uang & keamanan", items: [A.money, A.audit] },
      { title: "Lainnya", items: [A.guide, A.settings] },
    ],
    mobile: [A.home, A.orgs, { ...A.assign, label: "Penugasan" }, { ...A.money, label: "Dana" }, { ...A.audit, label: "Audit" }],
  },
};

export const allItems = (area: Area) => SHELL[area].groups.flatMap((g) => g.items);

export function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Menu yang sedang dibuka (paling spesifik). */
export function currentItem(area: Area, pathname: string) {
  return allItems(area).filter((i) => isActive(pathname, i)).sort((a, b) => b.href.length - a.href.length)[0];
}
