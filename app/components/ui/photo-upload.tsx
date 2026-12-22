"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, MapPin, Plus, RotateCcw, X } from "lucide-react";
import { dateTime } from "@/lib/format";

export type UploadedPhoto = {
  id: string;
  url: string;
  name: string;
  originalKb: number;
  compressedKb: number;
  progress: number; // 0–100
  coords: [number, number] | null;
  takenAt: string;
  source: "exif" | "gps" | "demo";
  slot?: string;
  dataUrl?: string;
  mimeType?: string;
};

/** Kompres di perangkat: sisi terpanjang maks 1600px, JPEG 0,75. Hemat kuota di sinyal lemah. */
function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function compress(file: File): Promise<{ url: string; kb: number; dataUrl: string; mimeType: string }> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.75));
    if (blob) return { url: URL.createObjectURL(blob), kb: Math.round(blob.size / 1024), dataUrl: await toDataUrl(blob), mimeType: "image/jpeg" };
  } catch { /* format tidak didukung: pakai file asli */ }
  return { url: URL.createObjectURL(file), kb: Math.round(file.size / 1024), dataUrl: await toDataUrl(file), mimeType: file.type || "image/jpeg" };
}

/** Ambil lokasi: EXIF GPS → GPS perangkat → titik demo (fallback agar demo tetap jalan). */
async function locate(file: File, fallback: [number, number]): Promise<{ coords: [number, number]; takenAt: string; source: UploadedPhoto["source"] }> {
  try {
    const exifr = (await import("exifr")).default;
    const [gps, meta] = await Promise.all([exifr.gps(file).catch(() => null), exifr.parse(file, ["DateTimeOriginal"]).catch(() => null)]);
    if (gps?.latitude && gps?.longitude) {
      const taken = meta?.DateTimeOriginal instanceof Date ? meta.DateTimeOriginal.toISOString() : new Date().toISOString();
      return { coords: [gps.latitude, gps.longitude], takenAt: taken, source: "exif" };
    }
  } catch { /* lanjut ke GPS perangkat */ }
  const device = await new Promise<[number, number] | null>((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition((p) => resolve([p.coords.latitude, p.coords.longitude]), () => resolve(null), { timeout: 4000, maximumAge: 60_000 });
  });
  if (device) return { coords: device, takenAt: new Date().toISOString(), source: "gps" };
  const jitter = () => (Math.random() - 0.5) * 0.002;
  return { coords: [fallback[0] + jitter(), fallback[1] + jitter()], takenAt: new Date().toISOString(), source: "demo" };
}

export function PhotoUpload({
  value, onChange, slots, max = 6, fallback = [-6.9236, 110.4936], big = false,
}: {
  value: UploadedPhoto[];
  onChange: (next: UploadedPhoto[] | ((prev: UploadedPhoto[]) => UploadedPhoto[])) => void;
  /** Sudut foto wajib (verifikator), mis. ["Tampak depan", "Papan program"]. */
  slots?: string[];
  max?: number;
  fallback?: [number, number];
  big?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [slotTarget, setSlotTarget] = useState<string | undefined>();
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = async (files: FileList | null, slot?: string) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, slot ? 1 : Math.max(0, max - value.length));
    for (const file of list) {
      const pid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const { url, kb, dataUrl, mimeType } = await compress(file);
      urls.current.push(url);
      const draft: UploadedPhoto = { id: pid, url, name: file.name, originalKb: Math.round(file.size / 1024), compressedKb: kb, progress: 0, coords: null, takenAt: new Date().toISOString(), source: "demo", slot, dataUrl, mimeType };
      onChange((prev) => [...prev.filter((p) => !slot || p.slot !== slot), draft]);
      // Simulasi unggah (TODO(backend): ganti dengan unggahan ke storage + endpoint field update)
      let pct = 0;
      const timer = setInterval(() => {
        pct = Math.min(100, pct + 12 + Math.random() * 18);
        onChange((prev) => prev.map((p) => (p.id === pid ? { ...p, progress: pct } : p)));
        if (pct >= 100) clearInterval(timer);
      }, 140);
      const loc = await locate(file, fallback);
      onChange((prev) => prev.map((p) => (p.id === pid ? { ...p, ...loc } : p)));
    }
  };

  const remove = (pid: string) => onChange((prev) => prev.filter((p) => p.id !== pid));

  const tile = big ? "aspect-[4/3]" : "aspect-square";
  return (
    <div>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/*"
        capture="environment"
        multiple={!slots}
        className="sr-only"
        onChange={(e) => { void add(e.target.files, slotTarget); e.target.value = ""; }}
      />
      <div className={`grid gap-3 ${big ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}>
        {slots
          ? slots.map((slot) => {
              const photo = value.find((p) => p.slot === slot);
              return photo ? (
                <PhotoTile key={slot} photo={photo} onRemove={() => remove(photo.id)} label={slot} className={tile} />
              ) : (
                <button key={slot} type="button" onClick={() => { setSlotTarget(slot); requestAnimationFrame(() => input.current?.click()); }} className={`group relative flex ${tile} flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-leaf/35 bg-tint text-center transition hover:border-leaf`}>
                  {/* panduan kamera: bingkai sudut */}
                  {[["left-3 top-3", "border-l-2 border-t-2"], ["right-3 top-3", "border-r-2 border-t-2"], ["left-3 bottom-3", "border-l-2 border-b-2"], ["right-3 bottom-3", "border-r-2 border-b-2"]].map(([pos, b]) => (
                    <span key={pos} className={`absolute ${pos} size-5 rounded-sm border-leaf ${b}`} aria-hidden />
                  ))}
                  <span className="grid size-12 place-items-center rounded-full bg-white text-leaf shadow-card transition group-hover:scale-105"><Camera className="size-6" aria-hidden /></span>
                  <span className="px-3 text-sm font-semibold text-deep">{slot}</span>
                  <span className="text-xs text-mute">Wajib</span>
                </button>
              );
            })
          : (
            <>
              {value.map((p) => <PhotoTile key={p.id} photo={p} onRemove={() => remove(p.id)} className={tile} />)}
              {value.length < max && (
                <label htmlFor={id} onClick={() => setSlotTarget(undefined)} className={`flex ${tile} cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-leaf/35 bg-tint text-center transition hover:border-leaf`}>
                  <span className="grid size-12 place-items-center rounded-full bg-leaf text-white shadow-cta">{value.length ? <Plus className="size-6" aria-hidden /> : <Camera className="size-6" aria-hidden />}</span>
                  <span className="px-2 text-sm font-semibold text-deep">{value.length ? "Tambah foto" : "Ambil / pilih foto"}</span>
                  <span className="px-2 text-xs text-mute">Lokasi & waktu tercatat otomatis</span>
                </label>
              )}
            </>
          )}
      </div>
    </div>
  );
}

function PhotoTile({ photo, onRemove, label, className }: { photo: UploadedPhoto; onRemove: () => void; label?: string; className: string }) {
  const done = photo.progress >= 100;
  const r = 18, c = 2 * Math.PI * r;
  return (
    <figure className={`relative ${className} overflow-hidden rounded-2xl border border-edge bg-tint`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- object URL lokal, bukan aset yang dioptimasi */}
      <img src={photo.url} alt={label ? `Foto ${label}` : "Foto kegiatan yang diunggah"} className={`size-full object-cover transition ${done ? "" : "brightness-75"}`} />
      {!done && (
        <div className="absolute inset-0 grid place-items-center">
          <svg width="48" height="48" viewBox="0 0 44 44" role="progressbar" aria-valuenow={Math.round(photo.progress)} aria-label="Mengunggah foto">
            <circle cx="22" cy="22" r={r} fill="rgb(255 255 255 / .9)" stroke="#E5EFE8" strokeWidth="4" />
            <circle cx="22" cy="22" r={r} fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - photo.progress / 100)} transform="rotate(-90 22 22)" style={{ transition: "stroke-dashoffset .15s" }} />
            <text x="22" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F3D2E">{Math.round(photo.progress)}</text>
          </svg>
        </div>
      )}
      <AnimatePresence>
        {done && photo.coords && (
          <motion.div className="absolute inset-x-2 bottom-2 flex flex-col items-start gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.span className="grid size-7 place-items-center rounded-full bg-leaf text-white shadow-float" initial={{ y: -36, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 14 }} aria-hidden>
              <MapPin className="size-4" />
            </motion.span>
            <motion.span className="rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold text-leaf-dark shadow-card" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
              Lokasi terdeteksi{photo.source === "demo" ? " (demo)" : ""}
            </motion.span>
            <span className="num rounded-md bg-deep/70 px-1.5 py-0.5 font-mono text-[10px] text-white">{photo.coords[0].toFixed(4)}, {photo.coords[1].toFixed(4)} · {dateTime(photo.takenAt)}</span>
          </motion.div>
        )}
      </AnimatePresence>
      {label && <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-deep">{label}</span>}
      <button type="button" onClick={onRemove} aria-label="Hapus foto" className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-white/95 text-deep shadow-card hover:text-bad">
        {label ? <RotateCcw className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
      </button>
      {done && <figcaption className="sr-only">Dikompres dari {photo.originalKb} KB menjadi {photo.compressedKb} KB.</figcaption>}
    </figure>
  );
}
