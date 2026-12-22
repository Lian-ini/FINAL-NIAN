"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadFieldUpdate } from "@/actions/platform";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, Brush, Check, Droplets, Mic, Send, Sprout, Square, Trash2, Trees, CloudOff } from "lucide-react";
import { Button } from "../ui/button";
import { NumberStepper, Textarea } from "../ui/inputs";
import { PhotoUpload, type UploadedPhoto } from "../ui/photo-upload";
import { WizardProgress } from "../ui/progress";
import { SproutMark } from "../ui/sprout";
import { LeafBurst } from "../ui/toast";
import { SyncBar, enqueue, useOnline } from "../ui/offline";

const TYPES = [
  { key: "Penanaman", icon: Sprout, q: "Berapa bibit ditanam?", unit: "bibit", step: 50 },
  { key: "Pembibitan", icon: Trees, q: "Berapa bibit disemai?", unit: "bibit", step: 100 },
  { key: "Perawatan", icon: Droplets, q: "Berapa bibit dirawat?", unit: "bibit", step: 50 },
  { key: "Pelatihan", icon: BookOpen, q: "Berapa orang ikut pelatihan?", unit: "orang", step: 5 },
  { key: "Pembersihan", icon: Brush, q: "Berapa kg sampah dikumpulkan?", unit: "kg", step: 10 },
] as const;
type TypeKey = (typeof TYPES)[number]["key"];

const STEPS = ["Jenis kegiatan", "Foto", "Jumlah", "Catatan", "Kirim"] as const;
const DRAFT_KEY = "eg_lapor_draft";

/** Rekam pesan suara singkat (maks. 60 detik) dengan MediaRecorder. */
function VoiceNote({ url, onChange }: { url: string | null; onChange: (u: string | null) => void }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => {
    if (!rec) return;
    const t = setInterval(() => setSecs((s) => { if (s >= 59) rec.stop(); return s + 1; }), 1000);
    return () => clearInterval(t);
  }, [rec]);

  const start = async () => {
    setErr(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      chunks.current = [];
      r.ondataavailable = (e) => chunks.current.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        onChange(URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType })));
        setRec(null);
      };
      r.start();
      setSecs(0);
      setRec(r);
    } catch {
      setErr("Mikrofon tidak bisa dipakai. Izinkan akses mikrofon, atau tulis catatan saja.");
    }
  };

  if (url) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-edge bg-white p-3">
        <audio src={url} controls className="h-10 min-w-0 flex-1" />
        <button type="button" onClick={() => onChange(null)} aria-label="Hapus pesan suara" className="grid size-12 place-items-center rounded-full text-bad hover:bg-bad-soft"><Trash2 className="size-5" aria-hidden /></button>
      </div>
    );
  }
  return (
    <div>
      <button type="button" onClick={rec ? () => rec.stop() : start} className={`flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl border-2 text-lg font-semibold transition active:scale-[.98] ${rec ? "border-bad bg-bad-soft text-bad" : "border-dashed border-leaf/50 bg-mint/40 text-leaf-dark"}`}>
        {rec ? <><Square className="size-6 fill-current" aria-hidden /> Berhenti · <span className="num">0:{String(secs).padStart(2, "0")}</span></> : <><Mic className="size-6" aria-hidden /> Rekam pesan suara</>}
      </button>
      {err && <p className="mt-2 text-sm text-bad">{err}</p>}
    </div>
  );
}

export function ReportWizard({ reporter, proposalId, latitude = -6.9236, longitude = 110.4936 }: { reporter: string; proposalId: string; latitude?: number; longitude?: number }) {
  const online = useOnline();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [type, setType] = useState<TypeKey | null>(null);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [count, setCount] = useState(0);
  const [note, setNote] = useState("");
  const [voice, setVoice] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const [done, setDone] = useState<null | "sent" | "queued">(null);
  const [burst, setBurst] = useState(0);
  const [restored, setRestored] = useState(false);

  // Draf tersimpan otomatis (tanpa foto/suara, agar ringan).
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as { type: TypeKey | null; count: number; note: string } | null;
      if (d && (d.type || d.count || d.note)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- pulihkan draf dari localStorage sekali saat dibuka
        setType(d.type); setCount(d.count); setNote(d.note); setRestored(true);
      }
    } catch { /* abaikan */ }
  }, []);
  useEffect(() => {
    if (done) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ type, count, note })); } catch { /* abaikan */ }
  }, [type, count, note, done]);

  const t = TYPES.find((x) => x.key === type);
  const canNext = step === 0 ? !!type : step === 1 ? photos.length > 0 && photos.every((p) => p.progress >= 100) : step === 2 ? count > 0 : true;
  const go = (d: number) => { setDir(d); setStep((s) => s + d); };

  const submit = async () => {
    setError(null);
    setState("loading");
    if (!proposalId) { setState("idle"); setError("Ajukan proposal terlebih dahulu sebelum mengirim laporan kegiatan."); return; }
    const photo = photos.find((p) => p.dataUrl);
    if (!photo?.dataUrl) { setState("idle"); setError("Foto belum siap diunggah. Coba tambahkan foto lagi."); return; }
    const payload = {
      proposalId,
      caption: note.trim() || `${type} · ${count} ${t?.unit ?? "unit"}`,
      imageBase64: photo.dataUrl,
      mimeType: photo.mimeType === "image/png" || photo.mimeType === "image/webp" ? photo.mimeType : "image/jpeg",
      activityType: type ?? "Penanaman",
      count,
      unit: t?.unit ?? "unit",
      latitude: photo.coords?.[0] ?? latitude,
      longitude: photo.coords?.[1] ?? longitude,
      capturedAt: photo.takenAt,
    };
    if (!navigator.onLine) {
      enqueue({ kind: "laporan", title: `${type} · ${count} ${t?.unit}`, payload });
      setDone("queued"); setState("success"); setBurst(Date.now());
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* abaikan */ }
      return;
    }
    const res = await uploadFieldUpdate(payload);
    if (!res.success) { setState("idle"); setError(res.error); return; }
    setDone("sent"); setState("success"); setBurst(Date.now());
    router.refresh();
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* abaikan */ }
  };

  const reset = () => { setStep(0); setType(null); setPhotos([]); setCount(0); setNote(""); setVoice(null); setDone(null); setState("idle"); };

  if (done) {
    return (
      <div className="grid justify-items-center gap-4 py-10 text-center">
        <LeafBurst trigger={burst} />
        <SproutMark size={112} />
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">{done === "sent" ? "Laporan terkirim! 🌱" : "Laporan tersimpan"}</h1>
        <p className="max-w-sm text-lg text-deep-2">
          {done === "sent" ? "Terima kasih. AI sedang memeriksa foto Anda, lalu verifikator akan dijadwalkan." : "Belum ada sinyal. Laporan akan terkirim otomatis saat ada sinyal."}
        </p>
        {done === "queued" && <p className="inline-flex items-center gap-2 rounded-full bg-warn-soft px-4 py-2 text-sm font-semibold text-warn-ink"><CloudOff className="size-4" aria-hidden /> Akan terkirim saat ada sinyal</p>}
        <div className="mt-4 grid w-full max-w-sm gap-3">
          <Link href="/komunitas" className="flex min-h-14 items-center justify-center rounded-full bg-leaf text-lg font-semibold text-white shadow-cta">Kembali ke Beranda</Link>
          <button type="button" onClick={reset} className="min-h-14 rounded-full border border-edge text-lg font-semibold text-deep">Lapor kegiatan lain</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <SyncBar />
      <div className="flex items-center gap-3">
        <Link href="/komunitas" aria-label="Kembali ke Beranda" className="grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-white"><ArrowLeft className="size-6" aria-hidden /></Link>
        <h1 className="font-display text-2xl font-bold tracking-[-.02em] text-deep">Lapor Kegiatan</h1>
      </div>
      <WizardProgress steps={STEPS} current={step} />
      {restored && step === 0 && <p className="rounded-2xl bg-info-soft px-4 py-3 text-sm text-info-ink">Draf sebelumnya dipulihkan. Foto perlu diambil ulang.</p>}

      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={step} initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }} transition={{ duration: 0.2 }} aria-live="polite">
          {step === 0 && (
            <fieldset>
              <legend className="mb-4 text-xl font-semibold text-deep">Kegiatan apa yang Anda lakukan?</legend>
              <div className="grid grid-cols-2 gap-3">
                {TYPES.map(({ key, icon: Icon }) => (
                  <button key={key} type="button" aria-pressed={type === key} onClick={() => setType(key)} className={`flex min-h-32 flex-col items-center justify-center gap-3 rounded-[20px] border-2 p-4 text-lg font-semibold transition active:scale-[.98] ${type === key ? "border-leaf bg-mint text-deep" : "border-edge bg-white text-deep-2"}`}>
                    <span className={`grid size-14 place-items-center rounded-2xl ${type === key ? "bg-leaf text-white" : "bg-tint text-leaf"}`}><Icon className="size-7" aria-hidden /></span>
                    {key}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold text-deep">Ambil foto kegiatan</h2>
              <p className="mt-1 text-deep-2">Lokasi dan waktu dicatat otomatis. Foto diperkecil agar hemat kuota.</p>
              <div className="mt-4"><PhotoUpload value={photos} onChange={setPhotos} max={4} big fallback={[latitude, longitude]} /></div>
            </div>
          )}
          {step === 2 && t && (
            <div>
              <h2 className="mb-6 text-xl font-semibold text-deep">{t.q}</h2>
              <NumberStepper value={count} onChange={setCount} step={t.step} unit={t.unit} label={t.q} />
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {[t.step * 2, t.step * 5, t.step * 10].map((n) => <button key={n} type="button" onClick={() => setCount(n)} className="num min-h-11 rounded-full border border-edge bg-white px-4 font-semibold text-deep-2">{n.toLocaleString("id-ID")}</button>)}
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="grid gap-4">
              <div><h2 className="text-xl font-semibold text-deep">Ada cerita tambahan?</h2><p className="mt-1 text-deep-2">Boleh dilewati. Pilih rekam suara atau tulis.</p></div>
              <VoiceNote url={voice} onChange={setVoice} />
              <label className="grid gap-2"><span className="font-semibold text-deep">Atau tulis singkat</span><Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Contoh: Air pasang tinggi, penanaman blok C dilanjut besok." className="text-base" /></label>
            </div>
          )}
          {step === 4 && t && (
            <div>
              <h2 className="text-xl font-semibold text-deep">Periksa sebelum kirim</h2>
              <dl className="mt-4 grid gap-2 rounded-[20px] border border-edge bg-white p-4 text-base">
                <div className="flex justify-between gap-3"><dt className="text-deep-2">Kegiatan</dt><dd className="font-semibold text-deep">{type}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-deep-2">Jumlah</dt><dd className="num font-semibold text-deep">{count.toLocaleString("id-ID")} {t.unit}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-deep-2">Foto</dt><dd className="font-semibold text-deep">{photos.length} foto · lokasi tercatat</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-deep-2">Catatan</dt><dd className="font-semibold text-deep">{voice ? "Pesan suara" : note ? "Teks" : "-"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-deep-2">Pelapor</dt><dd className="font-semibold text-deep">{reporter}</dd></div>
              </dl>
              <ul className="mt-3 flex gap-2">{photos.map((p) => <li key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau blob lokal, bukan aset statis */}
                <img src={p.url} alt="" className="size-16 rounded-xl object-cover" /></li>)}</ul>
              {!online && <p className="mt-4 flex items-center gap-2 rounded-2xl bg-warn-soft p-3 text-sm font-medium text-warn-ink"><CloudOff className="size-5" aria-hidden /> Tidak ada sinyal. Laporan akan disimpan dan terkirim otomatis.</p>}
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      {error && <p role="alert" className="rounded-2xl border border-bad/30 bg-bad-soft px-4 py-3 text-sm font-semibold text-bad">{error}</p>}
      {/* Tombol navigasi besar, menempel di atas bottom nav */}
      <div className="sticky bottom-[84px] z-10 -mx-4 mt-2 flex gap-3 bg-gradient-to-t from-[#f9fcfa] via-[#f9fcfa] to-transparent px-4 pb-2 pt-6 lg:bottom-0">
        {step > 0 && <button type="button" onClick={() => go(-1)} className="min-h-14 rounded-full border border-edge bg-white px-6 text-lg font-semibold text-deep">Kembali</button>}
        {step < STEPS.length - 1 ? (
          <Button size="lg" block disabled={!canNext} onClick={() => go(1)} className="min-h-14 flex-1 text-lg">{step === 3 && !note && !voice ? "Lewati" : "Lanjut"} <ArrowRight className="size-5" aria-hidden /></Button>
        ) : (
          <Button size="lg" block state={state} onClick={submit} className="min-h-14 flex-1 text-lg">{online ? <><Send className="size-5" aria-hidden /> Kirim laporan</> : <><Check className="size-5" aria-hidden /> Simpan & kirim nanti</>}</Button>
        )}
      </div>
    </div>
  );
}
