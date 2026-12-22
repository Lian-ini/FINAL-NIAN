import { AlertTriangle, BadgeCheck, CircleDashed, Clock3, Info, XCircle, type LucideIcon } from "lucide-react";

export type Tone = "ok" | "warn" | "bad" | "info" | "draft" | "mint";

const TONE: Record<Tone, string> = {
  ok: "bg-ok-soft text-leaf-dark",
  warn: "bg-warn-soft text-warn-ink",
  bad: "bg-bad-soft text-bad",
  info: "bg-info-soft text-info-ink",
  draft: "bg-draft-soft text-draft-ink",
  mint: "bg-mint text-deep",
};

const ICON: Record<Tone, LucideIcon | null> = { ok: BadgeCheck, warn: Clock3, bad: XCircle, info: Info, draft: CircleDashed, mint: null };

export function Badge({ tone = "mint", icon = true, children, className = "" }: { tone?: Tone; icon?: boolean | LucideIcon; children: React.ReactNode; className?: string }) {
  const Icon = icon === true ? ICON[tone] : icon || null;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[tone]} ${className}`}>
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}

/** Satu pemetaan status → warna untuk seluruh aplikasi. */
const STATUS: Record<string, [Tone, string]> = {
  // kegiatan
  terverifikasi: ["ok", "Terverifikasi"],
  ditinjau: ["warn", "Sedang ditinjau"],
  "perlu-perbaikan": ["bad", "Perlu perbaikan"],
  dilaporkan: ["info", "Dilaporkan"],
  ditolak: ["bad", "Ditolak"],
  // program
  berjalan: ["ok", "Berjalan"],
  "perlu-perhatian": ["warn", "Perlu perhatian"],
  menunggu: ["info", "Menunggu dana"],
  selesai: ["draft", "Selesai"],
  draft: ["draft", "Draf"],
  // pencairan
  dicairkan: ["ok", "Dicairkan"],
  "siap-dicairkan": ["info", "Siap dicairkan"],
  "menunggu-verifikasi": ["warn", "Menunggu verifikasi"],
  dijadwalkan: ["draft", "Dijadwalkan"],
  // tugas
  tinggi: ["bad", "Prioritas tinggi"],
  sedang: ["warn", "Prioritas sedang"],
  rendah: ["draft", "Prioritas rendah"],
  antre: ["warn", "Menunggu sinyal"],
};

export function StatusBadge({ status, className = "" }: { status: string; className?: string }) {
  const [tone, label] = STATUS[status] ?? (["draft", status] as [Tone, string]);
  return <Badge tone={tone} className={className}>{label}</Badge>;
}

export function Illustrative({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-edge bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-mute ${className}`} title="Angka contoh untuk demo, bukan data nyata">
      ilustrasi
    </span>
  );
}

export function Chip({ active = false, children, onClick, icon: Icon, count }: { active?: boolean; children: React.ReactNode; onClick?: () => void; icon?: LucideIcon; count?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition active:scale-[.98] ${active ? "border-leaf bg-mint text-deep" : "border-edge bg-white text-deep-2 hover:border-leaf/50 hover:text-leaf-dark"}`}
    >
      {Icon && <Icon className={`size-4 ${active ? "text-leaf" : ""}`} aria-hidden />}
      {children}
      {count !== undefined && <span className={`num rounded-full px-1.5 text-xs ${active ? "bg-white text-leaf-dark" : "bg-tint text-mute"}`}>{count}</span>}
    </button>
  );
}

export function WarnNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-warn-soft px-3 py-2.5 text-sm text-warn-ink">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> <span>{children}</span>
    </p>
  );
}
