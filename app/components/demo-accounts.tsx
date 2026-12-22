import { Building2, ShieldCheck, Sparkles, Users, type LucideIcon } from "lucide-react";

// Akun demo untuk prototipe lomba (dibuat oleh prisma/seed.ts).
// Sembunyikan dengan NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS="false".
export const SHOW_DEMO_ACCOUNTS = process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS !== "false";

const DEMO_PASSWORD = "JagaLestari2026!";

type DemoAccount = { label: string; description: string; can: string; email: string; Icon: LucideIcon };

const DEMO_ACCOUNTS: DemoAccount[] = [
  { label: "Perusahaan (CSR)", description: "Nusantara Energi Bersih", can: "Mendanai program, menyetujui pencairan, membuat laporan ESG", email: "nusantara-energi@demo.jagalestari.id", Icon: Building2 },
  { label: "Komunitas", description: "Koperasi Pesisir Banyuasin", can: "Melapor kegiatan, mengajukan dana, mencatat pengeluaran", email: "pesisir-banyuasin@demo.jagalestari.id", Icon: Users },
  { label: "Verifikator lapangan", description: "Field Verifier Sumsel", can: "Mengunjungi lokasi dan memeriksa laporan komunitas", email: "verifier@demo.jagalestari.id", Icon: ShieldCheck },
  { label: "Super admin", description: "Pengelola platform", can: "Mengelola akun, dokumen, penugasan, dan log audit", email: "admin@demo.jagalestari.id", Icon: Sparkles },
];

export type DemoCredentials = { email: string; password: string };

/** Kartu isi-cepat kredensial demo di halaman masuk: pilih peran, lalu tekan Masuk. */
export function DemoAccounts({ selectedEmail, onPick }: { selectedEmail: string; onPick: (credentials: DemoCredentials) => void }) {
  return (
    <section className="mt-8 rounded-[24px] border border-dashed border-leaf/35 bg-tint/70 p-5" aria-labelledby="akun-demo">
      <h2 id="akun-demo" className="font-display font-bold text-deep">Belum punya akun? Coba akun contoh</h2>
      <p className="mt-1 text-sm text-deep-2">Pilih salah satu. Email dan kata sandi terisi otomatis, lalu tekan <strong>Masuk</strong>.</p>
      <div className="mt-4 grid gap-2.5">
        {DEMO_ACCOUNTS.map(({ label, description, can, email, Icon }) => {
          const active = selectedEmail === email;
          return (
            <button
              key={email}
              type="button"
              onClick={() => onPick({ email, password: DEMO_PASSWORD })}
              aria-pressed={active}
              className={`flex min-h-16 items-start gap-3 rounded-2xl border p-3.5 text-left transition ${active ? "border-leaf bg-white ring-4 ring-leaf/15" : "border-edge bg-white hover:border-leaf/50"}`}
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${active ? "bg-leaf text-white" : "bg-mint text-leaf"}`}><Icon className="size-5" aria-hidden /></span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-deep">{label} <span className="font-normal text-mute">· {description}</span></span>
                <span className="mt-0.5 block text-xs leading-5 text-deep-2">{can}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-mute">Kata sandi semua akun contoh: <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-deep">{DEMO_PASSWORD}</code></p>
    </section>
  );
}
