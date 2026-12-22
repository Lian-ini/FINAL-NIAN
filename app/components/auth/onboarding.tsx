"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Building2, Check, CloudCheck, LocateFixed, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { SECTORS, SECTOR_KEYS } from "@/lib/domain/labels";
import type { Sector } from "@/lib/domain/types";
import { completeOnboarding } from "@/actions/workspace";
import { isEmail } from "@/lib/validate";
import { Button, fakeRequest } from "../ui/button";
import { Chip } from "../ui/badge";
import { DemoMap } from "../ui/demo-map";
import { Field, NumberStepper, PhoneInput, RupiahInput, Select, inputClass } from "../ui/inputs";
import { PhotoUpload, type UploadedPhoto } from "../ui/photo-upload";
import { WizardProgress } from "../ui/progress";
import { SproutMark } from "../ui/sprout";
import { SECTOR_ICON } from "../domain/sector";
type DemoRole = "perusahaan" | "komunitas" | "verifikator";
// Di langkah terakhir akun dan profil disimpan ke database (completeOnboarding).
const AFTER: Record<DemoRole, { href: string; label: string }> = {
  perusahaan: { href: "/login", label: "Masuk ke akun" },
  komunitas: { href: "/login", label: "Masuk ke akun" },
  verifikator: { href: "/", label: "Kembali ke beranda" },
};

type Data = Record<string, unknown>;
type Errs = Partial<Record<string, string>>;
type StepDef = { title: string; hint: string; render: (d: Data, set: (k: string, v: unknown) => void, err: Errs) => React.ReactNode; validate?: (d: Data) => Errs };

const str = (d: Data, k: string) => (d[k] as string | undefined) ?? "";
const arr = (d: Data, k: string) => (d[k] as string[] | undefined) ?? [];
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const required = (d: Data, keys: [string, string][]) => Object.fromEntries(keys.filter(([k]) => !str(d, k).trim()).map(([k, label]) => [k, `${label} wajib diisi`]));

const PROVINCES = ["Jawa Tengah", "Sulawesi Selatan", "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Timur", "Jawa Timur", "Sumatera Selatan"];
const SDGS = ["SDG 6 Air bersih", "SDG 7 Energi bersih", "SDG 11 Kota berkelanjutan", "SDG 12 Konsumsi bertanggung jawab", "SDG 13 Aksi iklim", "SDG 14 Ekosistem laut", "SDG 15 Ekosistem darat"];

function ChipGroup({ label, options, value, onChange, icons }: { label: string; options: string[]; value: string[]; onChange: (v: string[]) => void; icons?: Record<string, React.ComponentType<{ className?: string }>> }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-deep">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => <Chip key={o} active={value.includes(o)} onClick={() => onChange(toggle(value, o))} icon={icons?.[o] as never}>{o}</Chip>)}
      </div>
    </fieldset>
  );
}

const sectorLabels = SECTOR_KEYS.map((s) => SECTORS[s].label);
const sectorIcons = Object.fromEntries(SECTOR_KEYS.map((s) => [SECTORS[s].label, SECTOR_ICON[s as Sector]]));

const FLOWS: Record<DemoRole, StepDef[]> = {
  perusahaan: [
    {
      title: "Data perusahaan", hint: "Informasi dasar untuk profil pendana.",
      validate: (d) => ({ ...required(d, [["company", "Nama perusahaan"], ["pic", "Nama PIC"], ["email", "Email kerja"]]), ...(str(d, "email") && !isEmail(str(d, "email")) ? { email: "Format email belum benar" } : {}) }),
      render: (d, set, e) => (
        <div className="grid gap-4">
          <Field label="Nama perusahaan" error={e.company}>{(a) => <input {...a} value={str(d, "company")} onChange={(x) => set("company", x.target.value)} placeholder="PT Nusantara Energi Hijau" className={inputClass(e.company)} />}</Field>
          <Field label="Industri" optional>{(a) => <Select {...a} value={str(d, "industry")} onChange={(x) => set("industry", x.target.value)}><option value="">Pilih industri</option>{["Energi", "Manufaktur", "Pangan & agribisnis", "Pertambangan", "Perbankan", "Telekomunikasi"].map((o) => <option key={o}>{o}</option>)}</Select>}</Field>
          <Field label="Nama PIC CSR" error={e.pic}>{(a) => <input {...a} value={str(d, "pic")} onChange={(x) => set("pic", x.target.value)} placeholder="Dewi Lestari" autoComplete="name" className={inputClass(e.pic)} />}</Field>
          <Field label="Email kerja" error={e.email}>{(a) => <input {...a} type="email" value={str(d, "email")} onChange={(x) => set("email", x.target.value)} placeholder="dewi@perusahaan.co.id" autoComplete="email" className={inputClass(e.email)} />}</Field>
        </div>
      ),
    },
    {
      title: "Fokus CSR", hint: "Dipakai AI untuk mencocokkan inisiatif yang relevan.",
      validate: (d) => (arr(d, "sectors").length ? {} : { sectors: "Pilih minimal satu sektor" }),
      render: (d, set, e) => (
        <div className="grid gap-6">
          <ChipGroup label="Sektor prioritas" options={sectorLabels} value={arr(d, "sectors")} onChange={(v) => set("sectors", v)} icons={sectorIcons} />
          {e.sectors && <p className="-mt-4 text-sm text-bad">{e.sectors}</p>}
          <ChipGroup label="Target SDG" options={SDGS} value={arr(d, "sdgs")} onChange={(v) => set("sdgs", v)} />
          <ChipGroup label="Wilayah prioritas" options={PROVINCES} value={arr(d, "regions")} onChange={(v) => set("regions", v)} />
        </div>
      ),
    },
    {
      title: "Anggaran", hint: "Perkiraan saja, bisa diubah kapan pun.",
      validate: (d) => (str(d, "budget") ? {} : { budget: "Isi perkiraan anggaran" }),
      render: (d, set, e) => (
        <div className="grid gap-4">
          <Field label="Anggaran CSR iklim per tahun" error={e.budget} hint="Contoh: 3.200.000.000">{(a) => <RupiahInput {...a} value={str(d, "budget")} onChange={(v) => set("budget", v)} placeholder="0" error={e.budget} />}</Field>
          <Field label="Rentang dana per program">{(a) => <Select {...a} value={str(d, "ticket") || "100–500 jt"} onChange={(x) => set("ticket", x.target.value)}>{["< 100 jt", "100–500 jt", "500 jt – 1 M", "> 1 M"].map((o) => <option key={o}>{o}</option>)}</Select>}</Field>
          <Field label="Pencairan bertahap" hint="Dana cair per termin setelah verifikasi lapangan.">{(a) => <Select {...a} value={str(d, "termin") || "3 termin (40/35/25)"} onChange={(x) => set("termin", x.target.value)}>{["2 termin (60/40)", "3 termin (40/35/25)", "4 termin (25 × 4)"].map((o) => <option key={o}>{o}</option>)}</Select>}</Field>
        </div>
      ),
    },
    {
      title: "Undang tim", hint: "Opsional. Anda bisa melewati langkah ini.",
      render: (d, set) => {
        const team = (d.team as Array<{ email: string; role: string }> | undefined) ?? [{ email: "", role: "Approver" }];
        const upd = (i: number, patch: Partial<{ email: string; role: string }>) => set("team", team.map((t, j) => (j === i ? { ...t, ...patch } : t)));
        return (
          <div className="grid gap-3">
            {team.map((t, i) => (
              <div key={i} className="flex gap-2">
                <input aria-label={`Email anggota ${i + 1}`} type="email" value={t.email} onChange={(x) => upd(i, { email: x.target.value })} placeholder="rekan@perusahaan.co.id" className={inputClass()} />
                <select aria-label={`Peran anggota ${i + 1}`} value={t.role} onChange={(x) => upd(i, { role: x.target.value })} className="h-12 rounded-2xl border border-edge bg-white px-3 text-sm text-deep">
                  {["Admin", "Approver", "Viewer"].map((r) => <option key={r}>{r}</option>)}
                </select>
                {team.length > 1 && <button type="button" onClick={() => set("team", team.filter((_, j) => j !== i))} aria-label="Hapus baris" className="grid size-12 shrink-0 place-items-center rounded-2xl text-mute hover:bg-bad-soft hover:text-bad"><Trash2 className="size-5" aria-hidden /></button>}
              </div>
            ))}
            <button type="button" onClick={() => set("team", [...team, { email: "", role: "Viewer" }])} className="inline-flex min-h-11 items-center gap-2 justify-self-start text-sm font-semibold text-leaf-dark"><Plus className="size-4" aria-hidden /> Tambah anggota</button>
            <p className="rounded-2xl bg-tint p-3 text-sm text-deep-2"><strong>Admin</strong> mengatur semua · <strong>Approver</strong> menyetujui pencairan · <strong>Viewer</strong> hanya melihat.</p>
          </div>
        );
      },
    },
  ],
  komunitas: [
    {
      title: "Profil kelompok", hint: "Kenalkan kelompok Anda.",
      validate: (d) => ({ ...required(d, [["group", "Nama kelompok"], ["leader", "Nama ketua"]]), ...(str(d, "phone").replace(/\D/g, "").length < 9 ? { phone: "Nomor HP belum lengkap" } : {}) }),
      render: (d, set, e) => (
        <div className="grid gap-4">
          <Field label="Nama kelompok" error={e.group}>{(a) => <input {...a} value={str(d, "group")} onChange={(x) => set("group", x.target.value)} placeholder="Kelompok Tani Mangrove Bedono" className={inputClass(e.group, true)} />}</Field>
          <Field label="Nama ketua" error={e.leader}>{(a) => <input {...a} value={str(d, "leader")} onChange={(x) => set("leader", x.target.value)} placeholder="Ibu Sutini" autoComplete="name" className={inputClass(e.leader, true)} />}</Field>
          <Field label="Nomor HP ketua (WhatsApp)" error={e.phone}>{(a) => <PhoneInput {...a} value={str(d, "phone")} onChange={(v) => set("phone", v)} error={e.phone} />}</Field>
        </div>
      ),
    },
    {
      title: "Lokasi", hint: "Di mana kegiatan kelompok berlangsung?",
      validate: (d) => required(d, [["province", "Provinsi"], ["village", "Desa"]]),
      render: (d, set, e) => {
        const pin = (d.pin as [number, number] | undefined) ?? null;
        return (
          <div className="grid gap-4">
            <Field label="Provinsi" error={e.province}>{(a) => <Select {...a} value={str(d, "province")} onChange={(x) => set("province", x.target.value)} error={e.province}><option value="">Pilih provinsi</option>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</Select>}</Field>
            <Field label="Desa / kelurahan" error={e.village}>{(a) => <input {...a} value={str(d, "village")} onChange={(x) => set("village", x.target.value)} placeholder="Desa Bedono, Kec. Sayung, Demak" className={inputClass(e.village, true)} />}</Field>
            <LocateButton onLocate={(p) => set("pin", p)} />
            {pin && <DemoMap points={[{ id: "pin", lat: pin[0], lng: pin[1], label: "Lokasi kelompok" }]} className="h-52" initialZoom={13} />}
          </div>
        );
      },
    },
    {
      title: "Jenis kegiatan", hint: "Pilih semua yang Anda kerjakan.",
      validate: (d) => (arr(d, "acts").length ? {} : { acts: "Pilih minimal satu kegiatan" }),
      render: (d, set, e) => (
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {sectorLabels.map((l) => {
              const on = arr(d, "acts").includes(l);
              const Icon = sectorIcons[l]!;
              return (
                <button key={l} type="button" aria-pressed={on} onClick={() => set("acts", toggle(arr(d, "acts"), l))} className={`flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center text-sm font-semibold transition ${on ? "border-leaf bg-mint text-deep" : "border-edge bg-white text-deep-2 hover:border-leaf/50"}`}>
                  <span className={`grid size-11 place-items-center rounded-xl ${on ? "bg-leaf text-white" : "bg-tint text-leaf"}`}><Icon className="size-6" /></span>
                  {l}
                </button>
              );
            })}
          </div>
          {e.acts && <p className="mt-3 text-sm text-bad">{e.acts}</p>}
        </div>
      ),
    },
    {
      title: "Anggota", hint: "Perkiraan saja juga boleh.",
      render: (d, set) => (
        <div className="grid gap-6">
          <div><p className="mb-2 text-sm font-semibold text-deep">Jumlah anggota aktif</p><NumberStepper label="Jumlah anggota" value={(d.members as number) ?? 20} step={1} onChange={(v) => set("members", v)} unit="orang" /></div>
          <div><p className="mb-2 text-sm font-semibold text-deep">Anggota perempuan</p><NumberStepper label="Anggota perempuan" value={(d.women as number) ?? 10} step={1} onChange={(v) => set("women", v)} unit="orang" /></div>
        </div>
      ),
    },
    {
      title: "Dokumen", hint: "Opsional. Badan hukum tidak wajib.",
      render: (d, set) => (
        <div className="grid gap-4">
          <p className="rounded-2xl bg-mint/60 p-4 text-sm leading-6 text-deep"><strong>Belum berbadan hukum? Tidak apa-apa.</strong> Dana dapat disalurkan lewat mitra pendamping (yayasan, koperasi, atau pemerintah desa).</p>
          <p className="text-sm font-semibold text-deep">Foto dokumen yang Anda punya (KTP ketua, surat keterangan desa, SK kelompok)</p>
          <PhotoUpload value={(d.docs as UploadedPhoto[]) ?? []} onChange={(next) => set("docs", typeof next === "function" ? next((d.docs as UploadedPhoto[]) ?? []) : next)} max={4} />
        </div>
      ),
    },
  ],
  verifikator: [
    {
      title: "Profil", hint: "Data diri verifikator lapangan.",
      validate: (d) => ({ ...required(d, [["name", "Nama lengkap"]]), ...(str(d, "phone").replace(/\D/g, "").length < 9 ? { phone: "Nomor HP belum lengkap" } : {}) }),
      render: (d, set, e) => (
        <div className="grid gap-4">
          <Field label="Nama lengkap" error={e.name}>{(a) => <input {...a} value={str(d, "name")} onChange={(x) => set("name", x.target.value)} placeholder="Rizky Pratama" autoComplete="name" className={inputClass(e.name)} />}</Field>
          <Field label="Nomor HP" error={e.phone}>{(a) => <PhoneInput {...a} value={str(d, "phone")} onChange={(v) => set("phone", v)} error={e.phone} big={false} />}</Field>
          <Field label="Lembaga" optional>{(a) => <input {...a} value={str(d, "org")} onChange={(x) => set("org", x.target.value)} placeholder="Mis. Universitas Diponegoro" className={inputClass()} />}</Field>
        </div>
      ),
    },
    { title: "Wilayah kerja", hint: "Kami menugaskan kunjungan terdekat.", validate: (d) => (arr(d, "regions").length ? {} : { regions: "Pilih minimal satu wilayah" }), render: (d, set, e) => <div><ChipGroup label="Provinsi" options={PROVINCES} value={arr(d, "regions")} onChange={(v) => set("regions", v)} />{e.regions && <p className="mt-2 text-sm text-bad">{e.regions}</p>}</div> },
    { title: "Keahlian", hint: "Jenis program yang bisa Anda periksa.", validate: (d) => (arr(d, "skills").length ? {} : { skills: "Pilih minimal satu keahlian" }), render: (d, set, e) => <div><ChipGroup label="Sektor" options={sectorLabels} value={arr(d, "skills")} onChange={(v) => set("skills", v)} icons={sectorIcons} />{e.skills && <p className="mt-2 text-sm text-bad">{e.skills}</p>}</div> },
    {
      title: "Verifikasi identitas", hint: "Foto KTP dan swafoto untuk keamanan dana.",
      validate: (d) => (((d.id as UploadedPhoto[]) ?? []).length >= 2 ? {} : { id: "Lengkapi kedua foto" }),
      render: (d, set, e) => (
        <div className="grid gap-3">
          <PhotoUpload value={(d.id as UploadedPhoto[]) ?? []} onChange={(next) => set("id", typeof next === "function" ? next((d.id as UploadedPhoto[]) ?? []) : next)} slots={["Foto KTP", "Swafoto memegang KTP"]} />
          {e.id && <p className="text-sm text-bad">{e.id}</p>}
          <p className="text-xs text-mute">Foto hanya dipakai untuk verifikasi dan disimpan terenkripsi.</p>
        </div>
      ),
    },
  ],
};

const ACCOUNT_STEP: StepDef = {
  title: "Buat akun", hint: "Dipakai untuk masuk ke Jaga Lestari.",
  validate: (d) => ({ ...(isEmail(str(d, "email")) ? {} : { email: "Format email belum benar" }), ...(str(d, "password").length >= 10 ? {} : { password: "Minimal 10 karakter" }) }),
  render: (d, set, e) => (
    <div className="grid gap-4">
      <Field label="Email" error={e.email}>{(a) => <input {...a} type="email" autoComplete="email" value={str(d, "email")} onChange={(x) => set("email", x.target.value.trim())} className={inputClass(e.email)} />}</Field>
      <Field label="Kata sandi" error={e.password} hint="Minimal 10 karakter">{(a) => <input {...a} type="password" autoComplete="new-password" value={str(d, "password")} onChange={(x) => set("password", x.target.value)} className={inputClass(e.password)} />}</Field>
    </div>
  ),
};
for (const steps of Object.values(FLOWS)) steps.push(ACCOUNT_STEP);

const dataUrls = (d: Data, k: string) => ((d[k] as UploadedPhoto[] | undefined) ?? []).flatMap((p) => (p.dataUrl ? [p.dataUrl] : []));

/** Jawaban wizard → masukan server. */
function toPayload(role: DemoRole, d: Data) {
  const sectorKey = (label: string) => SECTOR_KEYS.find((s) => SECTORS[s].label === label)!;
  const team = ((d.team as Array<{ email: string; role: "Admin" | "Approver" | "Viewer" }> | undefined) ?? []).filter((t) => isEmail(t.email));
  return {
    role,
    email: str(d, "email"),
    password: str(d, "password"),
    personName: str(d, role === "perusahaan" ? "pic" : role === "komunitas" ? "leader" : "name"),
    organizationName: str(d, role === "perusahaan" ? "company" : "group"),
    phone: str(d, "phone"),
    members: role === "komunitas" ? ((d.members as number | undefined) ?? 20) : 0,
    description: [str(d, "village"), str(d, "province"), str(d, "industry"), str(d, "org"), arr(d, "regions").join(", "), arr(d, "sdgs").join(", ")].filter(Boolean).join(" · "),
    budget: Number(str(d, "budget").replace(/\D/g, "")) || 0,
    focus: (role === "perusahaan" ? arr(d, "sectors") : role === "komunitas" ? arr(d, "acts") : arr(d, "skills")).map(sectorKey),
    team,
    documents: dataUrls(d, role === "verifikator" ? "id" : "docs"),
  };
}

function LocateButton({ onLocate }: { onLocate: (p: [number, number]) => void }) {
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  return (
    <Button type="button" variant="soft" state={state} onClick={() => {
      setState("loading");
      const done = (p: [number, number]) => { onLocate(p); setState("success"); setTimeout(() => setState("idle"), 900); };
      if (!("geolocation" in navigator)) return done([-6.9236, 110.4936]);
      navigator.geolocation.getCurrentPosition((x) => done([x.coords.latitude, x.coords.longitude]), () => done([-6.9236, 110.4936]), { timeout: 5000 });
    }}>
      <LocateFixed className="size-5" aria-hidden /> Pakai lokasi saya sekarang
    </Button>
  );
}

const ROLE_CARDS = [
  { value: "komunitas" as const, label: "Komunitas", text: "Kelompok warga yang menjalankan aksi iklim", icon: Users },
  { value: "perusahaan" as const, label: "Perusahaan", text: "Tim CSR / ESG yang mendanai program", icon: Building2 },
  { value: "verifikator" as const, label: "Verifikator", text: "Petugas yang memeriksa kegiatan di lapangan", icon: ShieldCheck },
];

export function Onboarding() {
  const router = useRouter();
  const params = useSearchParams();
  const initial = params.get("peran");
  const [role, setRole] = useState<DemoRole | null>(initial === "perusahaan" || initial === "komunitas" || initial === "verifikator" ? initial : null);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Data>({});
  const [errors, setErrors] = useState<Errs>({});
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState<"idle" | "loading" | "success">("idle");
  const [dir, setDir] = useState(1);
  const [failure, setFailure] = useState<string | null>(null);
  const [invited, setInvited] = useState<{ email: string; password: string }[]>([]);
  const flow = useMemo(() => (role ? FLOWS[role] : []), [role]);
  const key = role ? `eg_onboarding_${role}` : null;

  // Pulihkan progres tersimpan
  useEffect(() => {
    if (!key) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const saved = JSON.parse(raw) as { data: Data; step: number };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- memulihkan state dari localStorage sekali saat peran dipilih
        setData(saved.data ?? {});
        setStep(Math.min(saved.step ?? 0, FLOWS[role!].length - 1));
      }
    } catch { /* abaikan data rusak */ }
  }, [key, role]);

  // Simpan otomatis (tanpa foto/blob)
  useEffect(() => {
    if (!key || done) return;
    const t = setTimeout(() => {
      const plain = Object.fromEntries(Object.entries(data).filter(([k, v]) => k !== "password" && !(Array.isArray(v) && v[0] && typeof v[0] === "object" && "url" in (v[0] as object))));
      try { localStorage.setItem(key, JSON.stringify({ data: plain, step })); setSavedAt(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })); } catch { /* penuh */ }
    }, 400);
    return () => clearTimeout(t);
  }, [data, step, key, done]);

  const set = (k: string, v: unknown) => { setData((d) => ({ ...d, [k]: v })); setErrors((e) => { const n = { ...e }; delete n[k]; return n; }); };

  const next = async () => {
    const errs = flow[step]?.validate?.(data) ?? {};
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setDir(1);
    if (step < flow.length - 1) { setStep(step + 1); return; }
    setBusy("loading"); setFailure(null);
    const res = await completeOnboarding(toPayload(role!, data));
    if (!res.success) { setBusy("idle"); setFailure(res.error); return; }
    setInvited(res.data.invited);
    setBusy("success"); await fakeRequest(400);
    if (key) localStorage.removeItem(key);
    setDone(true);
  };
  const back = () => { setDir(-1); setErrors({}); if (step > 0) setStep(step - 1); else { setRole(null); } };

  if (done && role) {
    return (
      <div className="flex flex-col items-center text-center">
        <SproutMark size={120} />
        <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-6 font-display text-[32px] font-bold tracking-[-.03em] text-deep">Selamat datang!</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-2 max-w-sm text-deep-2">
          {role === "komunitas" ? "Akun kelompok sudah dibuat. Masuk, lalu ajukan pendanaan." : role === "perusahaan" ? "Akun dan fokus CSR tersimpan. Masuk untuk melihat inisiatif." : "Pendaftaran tersimpan. Akun aktif setelah admin memeriksa identitas Anda."}
        </motion.p>
        {invited.length > 0 && (
          <div className="mt-6 w-full max-w-sm rounded-2xl bg-tint p-4 text-left text-sm">
            <p className="font-semibold text-deep">Akun tim (catat sekarang, hanya tampil sekali)</p>
            {invited.map((m) => <p key={m.email} className="num mt-2 select-all text-deep-2">{m.email} · {m.password}</p>)}
          </div>
        )}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-8 w-full max-w-xs">
          <Button size="lg" block onClick={() => router.push(AFTER[role].href)} data-autofocus>{AFTER[role].label} <ArrowRight className="size-5" aria-hidden /></Button>
        </motion.div>
      </div>
    );
  }

  if (!role) {
    return (
      <div>
        <h1 className="font-display text-[34px] font-bold leading-tight tracking-[-.03em] text-deep">Daftar ke Jaga Lestari</h1>
        <p className="mt-2 text-deep-2">Anda mendaftar sebagai apa?</p>
        <div className="mt-6 grid gap-3">
          {ROLE_CARDS.map(({ value, label, text, icon: Icon }) => (
            <button key={value} type="button" onClick={() => { setRole(value); setStep(0); setData({}); }} className="group flex min-h-20 items-center gap-4 rounded-2xl border border-edge bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-leaf hover:shadow-card">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mint text-leaf"><Icon className="size-6" aria-hidden /></span>
              <span><span className="block font-display text-lg font-bold text-deep">{label}</span><span className="text-sm text-deep-2">{text}</span></span>
              <ArrowRight className="ml-auto size-5 text-mute transition group-hover:translate-x-1 group-hover:text-leaf" aria-hidden />
            </button>
          ))}
        </div>
      </div>
    );
  }

  const current = flow[step]!;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-leaf-dark">Daftar sebagai {ROLE_CARDS.find((r) => r.value === role)?.label}</p>
        {savedAt && <p className="flex items-center gap-1.5 text-xs text-mute" aria-live="polite"><CloudCheck className="size-4 text-leaf" aria-hidden /> Tersimpan otomatis {savedAt}</p>}
      </div>
      <div className="mt-4"><WizardProgress steps={flow.map((f) => f.title)} current={step} /></div>

      <div className="mt-6 overflow-hidden rounded-[24px] border border-edge bg-white p-5 shadow-card sm:p-7">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }} transition={{ duration: 0.2, ease: "easeOut" }}>
            <h1 className="font-display text-2xl font-bold tracking-[-.02em] text-deep">{current.title}</h1>
            <p className="mb-6 mt-1 text-deep-2">{current.hint}</p>
            {current.render(data, set, errors)}
          </motion.div>
        </AnimatePresence>
      </div>

      {failure && <p role="alert" className="mt-4 rounded-2xl border border-bad/30 bg-bad-soft px-4 py-3 text-sm font-semibold text-bad">{failure}</p>}
      <div className="mt-5 flex gap-3">
        <Button variant="outline" size="lg" onClick={back}><ArrowLeft className="size-5" aria-hidden /> Kembali</Button>
        <Button size="lg" block state={busy} onClick={() => void next()}>
          {step < flow.length - 1 ? <>Lanjut <ArrowRight className="size-5" aria-hidden /></> : <>Selesai <Check className="size-5" aria-hidden /></>}
        </Button>
      </div>
    </div>
  );
}
