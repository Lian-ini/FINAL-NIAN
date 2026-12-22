"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, MapPin, Pencil, Sparkles, Send } from "lucide-react";
import { saveProposal } from "@/actions/platform";
import { polishProposalText, scoreProposalText } from "@/lib/ai-polisher";
import { SECTORS, SECTOR_KEYS } from "@/lib/domain/labels";
import type { Sector } from "@/lib/domain/types";
import { idr, maskRupiah, parseRupiah } from "@/lib/format";
import { polygonAround } from "@/lib/geo";
import { Button, fakeRequest } from "../ui/button";
import { inputClass, NumberStepper, RupiahInput, Textarea } from "../ui/inputs";
import { WizardProgress } from "../ui/progress";
import { SproutMark } from "../ui/sprout";
import { LeafBurst } from "../ui/toast";
import { SECTOR_ICON } from "../domain/sector";
import { LocationPicker } from "./location-picker";

const STEPS = ["Masalah", "Kegiatan", "Target", "Lokasi", "Dana", "Draf AI"] as const;
const PROBLEMS = ["Abrasi pantai", "Banjir rob", "Hutan rusak", "Sampah menumpuk", "Lahan kering", "Ikan berkurang"];
const KEY = "jl_proposal_draft_v2";

const CATEGORY: Record<Sector, string> = {
  mangrove: "MANGROVE_BLUE_CARBON",
  reforestasi: "REFORESTATION",
  energi: "RENEWABLE_ENERGY",
  sampah: "WASTE_CIRCULAR",
  laut: "OCEAN_CONSERVATION",
  pertanian: "REGENERATIVE_AGRICULTURE",
};
const SDG: Record<Sector, string[]> = {
  mangrove: ["SDG 13", "SDG 14"],
  reforestasi: ["SDG 13", "SDG 15"],
  energi: ["SDG 7", "SDG 13"],
  sampah: ["SDG 11", "SDG 12"],
  laut: ["SDG 13", "SDG 14"],
  pertanian: ["SDG 2", "SDG 13"],
};

type Draft = {
  problems: string[]; problemText: string; sector: Sector | null; activity: string;
  target: number; people: number; need: string; text: string; title: string;
  durationMonths: number; areaHectares: number;
  lat: number | null; lng: number | null;
  village: string; regency: string; province: string;
};

type Props = {
  location?: string;
  village?: string;
  regency?: string;
  province?: string;
  latitude?: number | null;
  longitude?: number | null;
};

/** `location` = desa & kabupaten kelompok, dipakai di draf proposal. */
export function ProposalWizard({ location = "", village = "", regency = "", province = "", latitude = null, longitude = null }: Props) {
  const router = useRouter();
  const EMPTY = useMemo<Draft>(() => ({
    problems: [], problemText: "", sector: null, activity: "", target: 0, people: 0, need: "", text: "", title: "",
    durationMonths: 12, areaHectares: 10, lat: latitude, lng: longitude,
    village, regency, province,
  }), [village, regency, province, latitude, longitude]);
  const [d, setD] = useState<Draft>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [thinking, setThinking] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Draft> | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- pulihkan draf sekali saat dibuka
      if (saved) setD({ ...EMPTY, ...saved });
    } catch { /* abaikan */ }
    setHydrated(true);
  }, [EMPTY]);
  useEffect(() => { if (hydrated) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* abaikan */ } } }, [d, hydrated]);

  const unit = d.sector === "sampah" ? "kg sampah" : d.sector === "energi" ? "rumah tangga" : d.sector === "laut" ? "fragmen karang" : "bibit";
  const need = parseRupiah(d.need);
  const hasPoint = d.lat != null && d.lng != null && Number.isFinite(d.lat) && Number.isFinite(d.lng) && Math.abs(d.lat) <= 90 && Math.abs(d.lng) <= 180;
  const hasRegion = d.village.trim().length >= 2 && d.regency.trim().length >= 2 && d.province.trim().length >= 2;
  const canNext = [
    d.problems.length > 0 || d.problemText.trim().length > 5,
    !!d.sector && d.activity.trim().length > 5,
    d.target > 0 && d.people > 0,
    hasPoint && hasRegion && d.areaHectares > 0,
    need >= 10_000_000,
    d.text.trim().length > 40 && d.title.trim().length >= 5,
  ][step];
  const placeLabel = location || [d.village, d.regency, d.province].filter(Boolean).join(", ") || "desa kami";

  const rawAnswers = useMemo(() => [
    `Wilayah kami di ${[d.village, d.regency, d.province].filter(Boolean).join(", ") || placeLabel} menghadapi ${d.problems.join(", ").toLowerCase()}${d.problemText ? `. ${d.problemText}` : ""}.`,
    d.activity,
    `Target kami ${d.target.toLocaleString("id-ID")} ${unit} dengan ${d.people} warga terlibat, termasuk pemeliharaan dan pemantauan rutin.`,
    `Dana yang dibutuhkan ${idr(need)}.`,
  ].join("\n"), [d, unit, need, placeLabel]);

  const draftAI = async () => {
    setThinking(true);
    await fakeRequest(900);
    // Polisher berbasis aturan dipakai agar tetap berjalan tanpa koneksi LLM.
    setD((x) => ({
      ...x,
      text: polishProposalText(rawAnswers),
      title: x.title.trim() || `${SECTORS[x.sector ?? "mangrove"].short} di ${x.village || "Desa Kami"}`,
    }));
    setThinking(false);
  };

  const go = (n: number) => {
    setError(null);
    setDir(n);
    setStep((s) => s + n);
    if (step === 4 && n === 1 && !d.text) void draftAI();
  };

  const score = scoreProposalText(d.text);
  const rab = [
    { category: "BIBIT_MATERIAL", label: "Bibit & material", share: 0.4 },
    { category: "UPAH_LOKAL", label: "Upah warga", share: 0.3 },
    { category: "LOGISTIK", label: "Perahu & logistik", share: 0.15 },
    { category: "MONITORING", label: "Pemantauan", share: 0.1 },
    { category: "ADMIN", label: "Administrasi", share: 0.05 },
  ] as const;

  const submit = async () => {
    if (!d.sector || !hasPoint || d.target <= 0) { setError("Lengkapi data proposal terlebih dahulu."); return; }
    setError(null);
    setState("loading");
    const amounts = rab.map((item) => Math.round(need * item.share));
    amounts[amounts.length - 1] = need - amounts.slice(0, -1).reduce((a, b) => a + b, 0);
    const payload = {
      title: d.title.trim(),
      summary: d.text.trim(),
      climateCategory: CATEGORY[d.sector],
      sdgTargets: SDG[d.sector],
      totalBudget: need,
      treeOrUnitCount: d.target,
      durationMonths: d.durationMonths || 12,
      areaHectares: d.areaHectares,
      polygonGeoJson: polygonAround(d.lat!, d.lng!, d.areaHectares),
      latitude: d.lat!,
      longitude: d.lng!,
      village: d.village.trim(),
      regency: d.regency.trim(),
      province: d.province.trim(),
      location: [d.village, d.regency, d.province].map((x) => x.trim()).filter(Boolean).join(", "),
      beneficiaries: d.people,
      rabItems: rab.map((item, i) => ({ category: item.category, itemName: item.label, quantity: 1, unit: "paket", unitPrice: amounts[i]! })),
      milestones: [
        { title: "Persiapan & pelaksanaan", percentage: 60, deliverables: "Persiapan lahan, bibit/material, dan laporan pelaksanaan" },
        { title: "Pemeliharaan & laporan akhir", percentage: 40, deliverables: "Pemeliharaan, pemantauan, dan laporan akhir" },
      ],
      publish: true,
    };
    const res = await saveProposal(payload);
    if (!res.success) {
      setState("idle");
      setError(res.error);
      return;
    }
    try { localStorage.removeItem(KEY); } catch { /* abaikan */ }
    setState("success");
    await fakeRequest(400);
    setDone(true);
    router.refresh();
  };

  if (done) {
    return (
      <div className="grid justify-items-center gap-4 py-10 text-center">
        <LeafBurst trigger={1} />
        <SproutMark size={112} />
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">Proposal terkirim! 🌱</h1>
        <p className="max-w-sm text-lg text-deep-2">Proposal Anda sudah tersimpan dan tayang di halaman Temukan Inisiatif. AI akan mencarikan pendana yang cocok.</p>
        <Link href="/komunitas" className="mt-4 flex min-h-14 w-full max-w-sm items-center justify-center rounded-full bg-leaf text-lg font-semibold text-white shadow-cta">Kembali ke Beranda</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex items-center gap-3">
        <Link href="/komunitas" aria-label="Kembali ke Beranda" className="grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-white"><ArrowLeft className="size-6" aria-hidden /></Link>
        <div><h1 className="font-display text-2xl font-bold tracking-[-.02em] text-deep">Ajukan Pendanaan</h1><p className="text-sm text-mute">Jawab pertanyaan sederhana, AI menyusun proposalnya. Tersimpan otomatis.</p></div>
      </div>
      <WizardProgress steps={STEPS} current={step} />

      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={step} initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }} transition={{ duration: 0.2 }}>
          {step === 0 && (
            <div className="grid gap-4">
              <h2 className="text-xl font-semibold text-deep">Masalah apa yang terjadi di desa Anda?</h2>
              <div className="flex flex-wrap gap-2">
                {PROBLEMS.map((p) => {
                  const on = d.problems.includes(p);
                  return <button key={p} type="button" aria-pressed={on} onClick={() => set("problems", on ? d.problems.filter((x) => x !== p) : [...d.problems, p])} className={`inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-4 text-base font-semibold ${on ? "border-leaf bg-mint text-deep" : "border-edge bg-white text-deep-2"}`}>{on && <Check className="size-4 text-leaf" strokeWidth={3} aria-hidden />}{p}</button>;
                })}
              </div>
              <label className="grid gap-2"><span className="font-semibold text-deep">Ceritakan dengan kata-kata Anda <span className="font-normal text-mute">(boleh bahasa sehari-hari)</span></span><Textarea rows={3} value={d.problemText} onChange={(e) => set("problemText", e.target.value)} placeholder="Contoh: rob makin sering, tambak warga rusak, rumah di pinggir pantai kebanjiran" /></label>
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-4">
              <h2 className="text-xl font-semibold text-deep">Kegiatan apa yang ingin dilakukan?</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {SECTOR_KEYS.map((s) => {
                  const Icon = SECTOR_ICON[s];
                  const on = d.sector === s;
                  return <button key={s} type="button" aria-pressed={on} onClick={() => set("sector", s)} className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-[20px] border-2 p-3 text-sm font-semibold ${on ? "border-leaf bg-mint text-deep" : "border-edge bg-white text-deep-2"}`}><Icon className={`size-7 ${on ? "text-leaf" : "text-mute"}`} aria-hidden />{SECTORS[s].short}</button>;
                })}
              </div>
              <label className="grid gap-2"><span className="font-semibold text-deep">Apa yang akan dikerjakan?</span><Textarea rows={3} value={d.activity} onChange={(e) => set("activity", e.target.value)} placeholder="Contoh: nanam mangrove di sabuk pantai blok C dan D, bikin kebun bibit sendiri biar gak beli terus" /></label>
            </div>
          )}
          {step === 2 && (
            <div className="grid gap-6">
              <div><h2 className="mb-4 text-xl font-semibold text-deep">Berapa target Anda?</h2><NumberStepper value={d.target} onChange={(v) => set("target", v)} step={d.sector === "energi" ? 5 : 500} unit={unit} label={`Target ${unit}`} /></div>
              <div><h2 className="mb-4 text-xl font-semibold text-deep">Berapa warga yang ikut?</h2><NumberStepper value={d.people} onChange={(v) => set("people", v)} step={5} unit="orang" label="Jumlah warga" /></div>
              <label className="grid gap-2"><span className="font-semibold text-deep">Durasi program (bulan)</span><input type="number" inputMode="numeric" min={1} max={60} value={d.durationMonths} onChange={(e) => set("durationMonths", Math.max(1, Number(e.target.value) || 1))} className={inputClass()} /></label>
            </div>
          )}
          {step === 3 && (
            <div className="grid gap-4">
              <div>
                <h2 className="text-xl font-semibold text-deep">Di mana lokasi program?</h2>
                <p className="mt-1 text-sm text-deep-2">Klik titik lokasi di peta. Titik dan poligon area ini disimpan ke database bersama koordinatnya.</p>
              </div>
              <LocationPicker
                value={hasPoint ? { lat: d.lat!, lng: d.lng!, areaHectares: d.areaHectares } : null}
                defaultCenter={latitude != null && longitude != null ? [latitude, longitude] : null}
                onChange={({ lat, lng }) => setD((x) => ({ ...x, lat, lng }))}
                className="h-72"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1.5"><span className="text-sm font-semibold text-deep">Desa / dusun</span><input value={d.village} onChange={(e) => set("village", e.target.value)} className={inputClass()} placeholder="mis. Desa Bedono, Sayung" /></label>
                <label className="grid gap-1.5"><span className="text-sm font-semibold text-deep">Kabupaten / kota</span><input value={d.regency} onChange={(e) => set("regency", e.target.value)} className={inputClass()} placeholder="mis. Demak" /></label>
                <label className="grid gap-1.5"><span className="text-sm font-semibold text-deep">Provinsi</span><input value={d.province} onChange={(e) => set("province", e.target.value)} className={inputClass()} placeholder="mis. Jawa Tengah" /></label>
                <div className="grid gap-1.5"><span className="text-sm font-semibold text-deep">Luas area (hektar)</span><NumberStepper value={d.areaHectares} onChange={(v) => set("areaHectares", v)} step={1} min={0.1} unit="ha" label="Luas area" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-edge bg-white p-3">
                <label className="grid gap-1"><span className="text-xs font-semibold text-deep-2">Latitude</span><input type="number" step="0.000001" value={d.lat ?? ""} onChange={(e) => set("lat", e.target.value === "" ? null : Number(e.target.value))} className={inputClass()} /></label>
                <label className="grid gap-1"><span className="text-xs font-semibold text-deep-2">Longitude</span><input type="number" step="0.000001" value={d.lng ?? ""} onChange={(e) => set("lng", e.target.value === "" ? null : Number(e.target.value))} className={inputClass()} /></label>
                <p className="col-span-2 flex items-center gap-1.5 text-xs text-mute"><MapPin className="size-3.5 text-leaf" aria-hidden /> {hasPoint ? `Titik terpilih: ${d.lat!.toFixed(5)}, ${d.lng!.toFixed(5)} · area ±${d.areaHectares} ha` : "Belum ada titik lokasi dipilih"}</p>
              </div>
            </div>
          )}
          {step === 4 && (
            <div className="grid gap-4">
              <h2 className="text-xl font-semibold text-deep">Berapa dana yang dibutuhkan?</h2>
              <RupiahInput value={d.need} onChange={(v) => set("need", v)} aria-label="Dana yang dibutuhkan" className="text-lg" />
              <div className="flex flex-wrap gap-2">{[50, 100, 250].map((n) => <button key={n} type="button" onClick={() => set("need", maskRupiah(String(n * 1e6)))} className="num min-h-11 rounded-full border border-edge bg-white px-4 font-semibold text-deep-2">Rp {n} jt</button>)}</div>
              {need >= 10_000_000 && (
                <div className="rounded-[20px] border border-edge bg-white p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-deep"><Sparkles className="size-4 text-leaf" aria-hidden /> Saran pembagian dari AI</p>
                  <ul className="mt-3 grid gap-2">{rab.map((item) => <li key={item.category} className="flex justify-between text-sm"><span className="text-deep-2">{item.label}</span><span className="num font-semibold text-deep">{idr(Math.round(need * item.share))}</span></li>)}</ul>
                </div>
              )}
            </div>
          )}
          {step === 5 && (
            <div className="grid gap-4">
              {thinking ? (
                <div className="grid justify-items-center gap-3 rounded-[24px] border border-edge bg-white p-10 text-center" role="status">
                  <SproutMark size={72} />
                  <p className="text-lg font-semibold text-deep">AI sedang menyusun proposal Anda…</p>
                  <div className="grid w-full gap-2">{[90, 100, 75, 95, 60].map((w, i) => <span key={i} className="skeleton h-3 rounded-full" style={{ width: `${w}%` }} />)}</div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-semibold text-deep">Periksa draf proposal</h2><span className="inline-flex items-center gap-1 rounded-full bg-mint px-3 py-1 text-sm font-semibold text-leaf-dark"><Sparkles className="size-4" aria-hidden /> Disusun AI</span></div>
                  <label className="grid gap-2"><span className="text-sm font-semibold text-deep">Judul proposal</span><input value={d.title} onChange={(e) => set("title", e.target.value)} className={inputClass()} placeholder="mis. Rehabilitasi Mangrove Desa Kami" /></label>
                  <label className="grid gap-2"><span className="flex items-center gap-1.5 text-sm text-deep-2"><Pencil className="size-4" aria-hidden /> Anda bisa mengubah teks di bawah</span><Textarea rows={10} value={d.text} onChange={(e) => set("text", e.target.value)} className="text-base leading-relaxed" /></label>
                  <div className="rounded-[20px] border border-edge bg-white p-4">
                    <div className="flex items-center justify-between"><p className="font-semibold text-deep">Kekuatan proposal</p><p className="num font-display text-xl font-bold text-leaf">{score.score}/100</p></div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-mint"><motion.div className="h-full rounded-full bg-leaf" animate={{ width: `${score.score}%` }} /></div>
                    {score.missing.length > 0 && <ul className="mt-3 grid gap-1 text-sm text-deep-2">{score.missing.map((m) => <li key={m}>• Tambahkan {m}</li>)}</ul>}
                  </div>
                  <button type="button" onClick={draftAI} className="inline-flex min-h-11 items-center justify-center gap-2 font-semibold text-leaf-dark"><Sparkles className="size-4" aria-hidden /> Susun ulang dengan AI</button>
                </>
              )}
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      {error && <p role="alert" className="rounded-2xl border border-bad/30 bg-bad-soft px-4 py-3 text-sm font-semibold text-bad">{error}</p>}

      <div className="sticky bottom-[84px] z-10 -mx-4 flex gap-3 bg-gradient-to-t from-[#f9fcfa] via-[#f9fcfa] to-transparent px-4 pb-2 pt-6 lg:bottom-0">
        {step > 0 && <button type="button" onClick={() => go(-1)} className="min-h-14 rounded-full border border-edge bg-white px-6 text-lg font-semibold text-deep">Kembali</button>}
        {step < STEPS.length - 1 ? (
          <Button size="lg" block disabled={!canNext} onClick={() => go(1)} className="flex-1 text-lg">Lanjut <ArrowRight className="size-5" aria-hidden /></Button>
        ) : (
          <Button size="lg" block disabled={!canNext || thinking} state={state} className="flex-1 text-lg" onClick={() => void submit()}><Send className="size-5" aria-hidden /> Kirim proposal</Button>
        )}
      </div>
    </div>
  );
}
