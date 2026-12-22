"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { verifyFieldUpdate } from "@/actions/platform";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowLeft, ArrowRight, BadgeCheck, CheckCircle2, CloudOff, Crosshair, Eraser, MapPin, RotateCcw, Send, Wrench, XCircle } from "lucide-react";
import { countGapPercent } from "@/lib/domain/rules";
import type { PlatformRules } from "@/lib/settings";
import type { TaskView } from "@/lib/domain/types";
import { distanceMeters } from "@/lib/format";
import { Button, ButtonLink } from "../ui/button";
import { NumberStepper, Textarea, inputClass } from "../ui/inputs";
import { Modal } from "../ui/overlay";
import { PhotoUpload, type UploadedPhoto } from "../ui/photo-upload";
import { WizardProgress } from "../ui/progress";
import { SproutMark } from "../ui/sprout";
import { DemoMap } from "../ui/demo-map";
import { LeafBurst } from "../ui/toast";
import { SyncBar, enqueue, useOnline } from "../ui/offline";

const STEPS = ["Check-in lokasi", "Daftar periksa", "Foto bukti", "Hitung & bandingkan", "Catatan & tanda tangan", "Hasil", "Kirim"] as const;
const ANGLES = ["Papan program", "Tampak lebar lokasi", "Kondisi bibit (dekat)", "Titik hitung sampel"];
type Answer = "ya" | "sebagian" | "tidak";
type Result = "terverifikasi" | "perlu-perbaikan" | "ditolak";

type Draft = { step: number; me: [number, number] | null; answers: Record<string, Answer>; counted: number; notes: string; leader: string; signature: string | null; result: Result | null; reason: string; savedAt?: string };
const EMPTY: Draft = { step: 0, me: null, answers: {}, counted: 0, notes: "", leader: "", signature: null, result: null, reason: "" };

/* ── Tanda tangan di kanvas (pointer events: jari, stylus, mouse) ───────── */
function SignaturePad({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio;
    c.height = c.offsetHeight * ratio;
    const ctx = c.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0F3D2E";
    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, c.offsetWidth, c.offsetHeight);
      img.src = value;
    }
    // Hanya saat pasang; nilai berikutnya berasal dari kanvas ini sendiri.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-edge bg-white">
        <canvas
          ref={canvas}
          className="h-44 w-full touch-none"
          aria-label="Area tanda tangan. Gambar tanda tangan dengan jari."
          role="img"
          onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); const ctx = e.currentTarget.getContext("2d")!; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); }}
          onPointerMove={(e) => { if (!drawing.current) return; const ctx = e.currentTarget.getContext("2d")!; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); }}
          onPointerUp={(e) => { drawing.current = false; onChange(e.currentTarget.toDataURL("image/png")); }}
        />
        {!value && <span className="pointer-events-none absolute inset-x-0 bottom-6 mx-6 border-t border-edge pt-1 text-center text-sm text-mute">Tanda tangan di sini</span>}
      </div>
      {value && <button type="button" onClick={() => { const c = canvas.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); onChange(null); }} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-deep-2"><Eraser className="size-4" aria-hidden /> Ulangi tanda tangan</button>}
    </div>
  );
}

type Props = { rules: PlatformRules; task: TaskView; verifier: string; nextTaskId?: string };

export function VerifyFlow({ rules, task, verifier, nextTaskId }: Props) {
  const p = task.program;
  const site: [number, number] = [p.lat, p.lng];
  const RADIUS = rules.radius;
  const online = useOnline();
  const router = useRouter();
  const [sendError, setSendError] = useState<string | null>(null);
  const key = `eg_verif_${task.id}`;
  const [d, setD] = useState<Draft>(EMPTY);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [dir, setDir] = useState(1);
  const [locating, setLocating] = useState(false);
  const [gpsErr, setGpsErr] = useState<string | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);
  const [sendState, setSendState] = useState<"idle" | "loading" | "success">("idle");
  const [done, setDone] = useState<null | "sent" | "queued">(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  // Draf tersimpan otomatis per tugas (foto tidak, agar penyimpanan tidak penuh).
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(key) ?? "null") as Draft | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- pulihkan draf sekali saat dibuka
      if (s) setD({ ...EMPTY, ...s, step: Math.min(s.step, 2) }); // foto tidak disimpan → ulang dari langkah foto bila perlu
    } catch { /* abaikan */ }
  }, [key]);
  useEffect(() => {
    if (done || d === EMPTY) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(key, JSON.stringify({ ...d, savedAt: new Date().toISOString() })); } catch { /* abaikan */ }
    }, 400);
    return () => clearTimeout(t);
  }, [d, key, done]);

  const dist = d.me ? distanceMeters(d.me, site) : null;
  const inside = dist !== null && dist <= RADIUS;
  const gap = Math.round(countGapPercent(task.reportedCount, d.counted));
  const flagged = d.counted > 0 && gap > rules.gap;
  const needReason = d.result === "perlu-perbaikan" || d.result === "ditolak";
  const photoSlotsDone = ANGLES.every((a) => photos.some((ph) => ph.slot === a && ph.progress >= 100));

  const ok = [
    inside,
    task.checklist.every((c) => d.answers[c]),
    photoSlotsDone,
    d.counted > 0,
    (!rules.signature || !!d.signature) && d.leader.trim().length >= 3,
    !!d.result && (!needReason || d.reason.trim().length >= 10),
    true,
  ][d.step];

  const go = (n: number) => { setDir(n); set("step", d.step + n); };

  const locate = (demo: boolean) => {
    setGpsErr(null);
    if (demo) { set("me", [p.lat + 0.0011, p.lng - 0.0008]); return; }
    if (!navigator.geolocation) { setGpsErr("GPS tidak tersedia di perangkat ini."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocating(false); set("me", [pos.coords.latitude, pos.coords.longitude]); },
      () => { setLocating(false); setGpsErr("Lokasi tidak didapat. Pastikan GPS aktif dan izin lokasi diberikan."); },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const submit = async () => {
    setSendError(null);
    setSendState("loading");
    const payload = {
      id: task.id,
      status: d.result === "terverifikasi" ? "VERIFIED" as const : "REJECTED" as const,
      note: [d.reason, d.notes].filter(Boolean).join(" · ") || undefined,
      counted: d.counted,
    };
    if (!navigator.onLine) {
      enqueue({ kind: "verifikasi", title: `${p.community} · ${task.title}`, payload });
      setDone("queued"); setSendState("success");
      try { localStorage.removeItem(key); } catch { /* abaikan */ }
      return;
    }
    const res = await verifyFieldUpdate(payload);
    if (!res.success) { setSendState("idle"); setSendError(res.error); return; }
    setDone("sent"); setSendState("success"); router.refresh();
    try { localStorage.removeItem(key); } catch { /* abaikan */ }
  };


  if (task.reviewed && !done) {
    return (
      <div className="grid justify-items-center gap-4 py-10 text-center">
        <SproutMark size={96} />
        <h1 className="font-display text-2xl font-bold text-deep">Tugas ini sudah diperiksa</h1>
        <ButtonLink href="/verifikator/riwayat">Lihat riwayat</ButtonLink>
      </div>
    );
  }

  if (done) {
    return (
      <div className="grid justify-items-center gap-4 py-10 text-center">
        <LeafBurst trigger={d.result === "terverifikasi" ? 1 : 0} />
        <SproutMark size={112} />
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">{done === "sent" ? "Verifikasi terkirim" : "Tersimpan di perangkat"}</h1>
        <p className="max-w-sm text-lg text-deep-2">
          {done === "sent"
            ? d.result === "terverifikasi" ? `Milestone ${p.community} terverifikasi 🌱 Pendana bisa mencairkan termin berikutnya.` : "Komunitas dan pendana menerima catatan Anda untuk ditindaklanjuti."
            : "Akan terkirim otomatis saat ada sinyal."}
        </p>
        {done === "queued" && <p className="inline-flex items-center gap-2 rounded-full bg-warn-soft px-4 py-2 text-sm font-semibold text-warn-ink"><CloudOff className="size-4" aria-hidden /> Menunggu sinyal</p>}
        <div className="mt-4 grid w-full max-w-sm gap-3">
          {nextTaskId && <Link href={`/verifikator/verifikasi/${nextTaskId}`} className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-leaf text-lg font-semibold text-white shadow-cta">Tugas berikutnya <ArrowRight className="size-5" aria-hidden /></Link>}
          <Link href="/verifikator" className="flex min-h-14 items-center justify-center rounded-full border border-edge text-lg font-semibold text-deep">Kembali ke daftar tugas</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <SyncBar />
      <div className="flex items-center gap-3">
        <Link href="/verifikator" aria-label="Kembali ke tugas" className="grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-white"><ArrowLeft className="size-6" aria-hidden /></Link>
        <div className="min-w-0">
          <h1 className="truncate font-display text-xl font-bold text-deep">{p.community}</h1>
          <p className="truncate text-sm text-deep-2">{task.title}</p>
        </div>
      </div>
      <WizardProgress steps={STEPS} current={d.step} />
      {d.savedAt && <p className="-mt-3 text-xs text-mute">Draf tersimpan otomatis</p>}

      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={d.step} initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }} transition={{ duration: 0.2 }} aria-live="polite">
          {/* 1. Check-in */}
          {d.step === 0 && (
            <div className="grid gap-4">
              <div><h2 className="text-xl font-semibold text-deep">Pastikan Anda di lokasi</h2><p className="mt-1 text-deep-2">GPS harus berada dalam radius {RADIUS} m dari titik program.</p></div>
              <DemoMap points={[{ id: "site", lat: p.lat, lng: p.lng, label: p.title, tone: "ok" }]} radius={{ lat: p.lat, lng: p.lng, meters: RADIUS }} me={d.me} initialZoom={15} cooperative={false} className="h-56" />
              {dist !== null && (
                <p className={`flex items-center gap-3 rounded-2xl p-4 text-base font-semibold ${inside ? "bg-mint text-leaf-dark" : "bg-bad-soft text-bad"}`}>
                  {inside ? <CheckCircle2 className="size-6 shrink-0" aria-hidden /> : <XCircle className="size-6 shrink-0" aria-hidden />}
                  {inside ? <>Anda di lokasi · <span className="num">{Math.round(dist)}</span> m dari titik program</> : <>Masih <span className="num">{dist > 5000 ? `${(dist / 1000).toFixed(1)} km` : `${Math.round(dist)} m`}</span> dari lokasi. Mendekat dulu.</>}
                </p>
              )}
              {gpsErr && <p className="rounded-2xl bg-warn-soft p-3 text-sm text-warn-ink">{gpsErr}</p>}
              <Button size="lg" block state={locating ? "loading" : "idle"} onClick={() => locate(false)}><Crosshair className="size-5" aria-hidden /> {d.me ? "Perbarui lokasi saya" : "Check-in dengan GPS"}</Button>
              <button type="button" onClick={() => locate(true)} className="min-h-11 text-sm font-semibold text-leaf-dark">Mode demo: simulasikan berada di lokasi</button>
            </div>
          )}

          {/* 2. Checklist */}
          {d.step === 1 && (
            <div className="grid gap-4">
              <h2 className="text-xl font-semibold text-deep">Periksa kondisi lapangan</h2>
              {task.checklist.map((c) => (
                <fieldset key={c} className="rounded-[20px] border border-edge bg-white p-4">
                  <legend className="sr-only">{c}</legend>
                  <p aria-hidden className="text-lg font-semibold text-deep">{c}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {(["ya", "sebagian", "tidak"] as const).map((a) => {
                      const on = d.answers[c] === a;
                      const color = a === "ya" ? "border-leaf bg-mint text-leaf-dark" : a === "sebagian" ? "border-warn bg-warn-soft text-warn-ink" : "border-bad bg-bad-soft text-bad";
                      return <button key={a} type="button" aria-pressed={on} onClick={() => set("answers", { ...d.answers, [c]: a })} className={`min-h-14 rounded-2xl border-2 text-base font-semibold capitalize transition active:scale-[.97] ${on ? color : "border-edge bg-white text-deep-2"}`}>{a === "ya" ? "Ya" : a === "tidak" ? "Tidak" : "Sebagian"}</button>;
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          )}

          {/* 3. Foto */}
          {d.step === 2 && (
            <div className="grid gap-3">
              <div><h2 className="text-xl font-semibold text-deep">Ambil foto dari 4 sudut wajib</h2><p className="mt-1 text-deep-2">Ikuti panduan bingkai. Geotag dan waktu tercatat otomatis.</p></div>
              <PhotoUpload value={photos} onChange={setPhotos} slots={ANGLES} fallback={site} big />
            </div>
          )}

          {/* 4. Hitung */}
          {d.step === 3 && (
            <div className="grid gap-5">
              <div><h2 className="text-xl font-semibold text-deep">Hitung di lapangan</h2><p className="mt-1 text-deep-2">Komunitas melaporkan <strong className="num text-deep">{task.reportedCount.toLocaleString("id-ID")} {task.unit}</strong>.</p></div>
              <NumberStepper value={d.counted} onChange={(v) => set("counted", v)} step={task.reportedCount > 500 ? 50 : 5} unit={`${task.unit} hasil hitung`} label="Jumlah hasil hitung" />
              {d.counted > 0 && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`rounded-[20px] border p-4 ${flagged ? "border-bad/40 bg-bad-soft" : "border-leaf/30 bg-mint/60"}`}>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div><p className="text-xs text-deep-2">Dilaporkan</p><p className="num font-display text-xl font-bold text-deep">{task.reportedCount.toLocaleString("id-ID")}</p></div>
                    <div><p className="text-xs text-deep-2">Dihitung</p><p className="num font-display text-xl font-bold text-deep">{d.counted.toLocaleString("id-ID")}</p></div>
                    <div><p className="text-xs text-deep-2">Selisih</p><p className={`num font-display text-xl font-bold ${flagged ? "text-bad" : "text-leaf"}`}>{gap}%</p></div>
                  </div>
                  <p className={`mt-3 flex items-start gap-2 text-sm font-semibold ${flagged ? "text-bad" : "text-leaf-dark"}`}>
                    {flagged ? <><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> Selisih lebih dari {rules.gap}%. Ditandai otomatis untuk ditinjau.</> : <><BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> Selisih dalam batas wajar (≤{rules.gap}%).</>}
                  </p>
                </motion.div>
              )}
            </div>
          )}

          {/* 5. Catatan & tanda tangan */}
          {d.step === 4 && (
            <div className="grid gap-4">
              <label className="grid gap-2"><span className="text-lg font-semibold text-deep">Catatan lapangan <span className="text-base font-normal text-mute">(opsional)</span></span><Textarea rows={3} value={d.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Contoh: 30 bibit di sisi timur hanyut, perlu disulam." /></label>
              <label className="grid gap-2"><span className="text-lg font-semibold text-deep">Nama ketua kelompok</span><input value={d.leader} onChange={(e) => set("leader", e.target.value)} placeholder={p.leader} className={inputClass(undefined, true)} /></label>
              <div><p className="mb-2 text-lg font-semibold text-deep">Tanda tangan ketua kelompok</p><SignaturePad value={d.signature} onChange={(v) => set("signature", v)} /></div>
            </div>
          )}

          {/* 6. Hasil */}
          {d.step === 5 && (
            <div className="grid gap-3">
              <h2 className="text-xl font-semibold text-deep">Apa hasil verifikasi?</h2>
              {flagged && <p className="flex items-center gap-2 rounded-2xl bg-warn-soft p-3 text-sm font-semibold text-warn-ink"><AlertTriangle className="size-4" aria-hidden /> Saran: Perlu Perbaikan (selisih hitungan {gap}%)</p>}
              {([
                ["terverifikasi", "Terverifikasi", "Kegiatan sesuai laporan. Dana termin berikutnya bisa dicairkan.", CheckCircle2, "border-leaf bg-mint", "text-leaf"],
                ["perlu-perbaikan", "Perlu Perbaikan", "Ada yang harus dibenahi komunitas sebelum dana cair.", Wrench, "border-warn bg-warn-soft", "text-warn-ink"],
                ["ditolak", "Ditolak", "Kegiatan tidak terjadi atau bukti tidak valid.", XCircle, "border-bad bg-bad-soft", "text-bad"],
              ] as const).map(([v, label, hint, Icon, on, ic]) => (
                <button key={v} type="button" aria-pressed={d.result === v} onClick={() => set("result", v)} className={`flex min-h-20 items-center gap-4 rounded-[20px] border-2 p-4 text-left transition active:scale-[.99] ${d.result === v ? on : "border-edge bg-white"}`}>
                  <Icon className={`size-8 shrink-0 ${ic}`} aria-hidden />
                  <span><span className="block text-lg font-semibold text-deep">{label}</span><span className="block text-sm text-deep-2">{hint}</span></span>
                </button>
              ))}
              {needReason && (
                <label className="mt-2 grid gap-2">
                  <span className="text-lg font-semibold text-deep">Alasan <span className="text-bad">*</span></span>
                  <Textarea rows={3} value={d.reason} onChange={(e) => set("reason", e.target.value)} error={d.reason && d.reason.trim().length < 10 ? "x" : undefined} placeholder="Jelaskan apa yang perlu dibenahi, minimal 10 huruf." aria-required="true" />
                  {d.reason.trim().length > 0 && d.reason.trim().length < 10 && <span className="text-sm text-bad">Tulis alasan minimal 10 huruf agar komunitas paham apa yang harus diperbaiki.</span>}
                </label>
              )}
            </div>
          )}

          {/* 7. Kirim */}
          {d.step === 6 && (
            <div className="grid gap-4">
              <h2 className="text-xl font-semibold text-deep">Ringkasan sebelum kirim</h2>
              <dl className="grid gap-0 overflow-hidden rounded-[20px] border border-edge bg-white">
                {[
                  ["Check-in", dist !== null ? `${Math.round(dist)} m dari titik` : "-"],
                  ["Daftar periksa", `${Object.values(d.answers).filter((a) => a === "ya").length}/${task.checklist.length} ya`],
                  ["Foto", `${photos.length} foto bergeotag`],
                  ["Hitungan", `${d.counted.toLocaleString("id-ID")} ${task.unit} (selisih ${gap}%)`],
                  ["Ditandatangani", d.leader],
                  ["Hasil", d.result === "terverifikasi" ? "Terverifikasi" : d.result === "perlu-perbaikan" ? "Perlu Perbaikan" : "Ditolak"],
                  ["Verifikator", verifier],
                ].map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-edge px-4 py-3 last:border-0"><dt className="text-deep-2">{k}</dt><dd className="text-right font-semibold text-deep">{v}</dd></div>)}
              </dl>
              {!online && <p className="flex items-center gap-2 rounded-2xl bg-warn-soft p-3 text-sm font-medium text-warn-ink"><CloudOff className="size-5" aria-hidden /> Tidak ada sinyal. Hasil disimpan dan terkirim otomatis.</p>}
              <p className="flex items-start gap-2 text-sm text-mute"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> Hasil ini tercatat di log audit dan tidak bisa diubah setelah dikirim.</p>
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      {sendError && <p role="alert" className="rounded-2xl border border-bad/30 bg-bad-soft px-4 py-3 text-sm font-semibold text-bad">{sendError}</p>}
      <div className="sticky bottom-[84px] z-10 -mx-4 flex gap-3 bg-gradient-to-t from-[#f9fcfa] via-[#f9fcfa] to-transparent px-4 pb-2 pt-6 lg:bottom-0">
        {d.step > 0 && <button type="button" onClick={() => go(-1)} className="min-h-14 rounded-full border border-edge bg-white px-6 text-lg font-semibold text-deep">Kembali</button>}
        {d.step < STEPS.length - 1 ? (
          <Button size="lg" block disabled={!ok} onClick={() => go(1)} className="flex-1 text-lg">Lanjut <ArrowRight className="size-5" aria-hidden /></Button>
        ) : (
          <Button size="lg" block state={sendState} className="flex-1 text-lg" variant={d.result === "ditolak" ? "danger" : "primary"} onClick={() => (d.result === "ditolak" ? setConfirmReject(true) : submit())}>
            <Send className="size-5" aria-hidden /> {online ? "Kirim hasil" : "Simpan & kirim nanti"}
          </Button>
        )}
      </div>

      <Modal
        open={confirmReject}
        onClose={() => setConfirmReject(false)}
        title="Tolak kegiatan ini?"
        description="Komunitas akan diberi tahu dan dana termin ini tidak bisa dicairkan. Pastikan alasan sudah jelas."
        footer={<>
          <Button variant="ghost" onClick={() => setConfirmReject(false)}><RotateCcw className="size-4" aria-hidden /> Periksa lagi</Button>
          <Button variant="danger" onClick={() => { setConfirmReject(false); void submit(); }}>Ya, tolak</Button>
        </>}
      >
        <p className="rounded-2xl bg-bad-soft p-4 text-sm text-deep">“{d.reason}”</p>
      </Modal>
    </div>
  );
}
