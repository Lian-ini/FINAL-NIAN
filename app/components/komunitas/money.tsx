"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Camera, Check, Receipt } from "lucide-react";
import type { MoneyItem } from "@/lib/domain/types";
import { dateShort, idr, idrShort } from "@/lib/format";
import { Illustrative } from "../ui/badge";
import { Modal } from "../ui/overlay";
import { PhotoUpload, type UploadedPhoto } from "../ui/photo-upload";
import { Button, fakeRequest } from "../ui/button";
import { useToast } from "../ui/toast";
import { SyncBar, enqueue } from "../ui/offline";

export function MoneyTimeline({ items: initial }: { items: MoneyItem[] }) {
  const toast = useToast();
  const [items, setItems] = useState<MoneyItem[]>(initial);
  const [target, setTarget] = useState<MoneyItem | null>(null);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const inn = items.filter((m) => m.kind === "masuk").reduce((a, m) => a + m.amount, 0);
  const out = items.filter((m) => m.kind === "keluar").reduce((a, m) => a + m.amount, 0);
  const sorted = [...items].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  return (
    <div className="grid gap-5">
      <SyncBar />
      <section aria-label="Ringkasan dana" className="rounded-[24px] bg-gradient-to-br from-leaf to-leaf-dark p-6 text-white shadow-cta">
        <div className="flex items-start justify-between"><p className="text-white/85">Sisa dana kelompok</p><span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider">Ilustrasi</span></div>
        <p className="num mt-1 font-display text-4xl font-bold">{idr(inn - out)}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <p className="rounded-2xl bg-white/15 p-3"><span className="block text-white/80">Diterima</span><span className="num font-display text-lg font-bold">{idrShort(inn)}</span></p>
          <p className="rounded-2xl bg-white/15 p-3"><span className="block text-white/80">Dipakai</span><span className="num font-display text-lg font-bold">{idrShort(out)}</span></p>
        </div>
      </section>

      <section aria-label="Riwayat dana">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-xl font-bold text-deep">Riwayat</h2><Illustrative /></div>
        <ol className="relative grid gap-3 before:absolute before:bottom-4 before:left-6 before:top-4 before:w-0.5 before:bg-edge">
          {sorted.map((m) => (
            <li key={m.id} className="relative flex gap-3">
              <span className={`relative z-[1] grid size-12 shrink-0 place-items-center rounded-full border-4 border-[#f9fcfa] ${m.kind === "masuk" ? "bg-leaf text-white" : "bg-white text-deep-2 ring-1 ring-edge"}`}>
                {m.kind === "masuk" ? <ArrowDownLeft className="size-5" aria-hidden /> : <ArrowUpRight className="size-5" aria-hidden />}
              </span>
              <div className="min-w-0 flex-1 rounded-[20px] border border-edge bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold leading-snug text-deep">{m.label}</p>
                  <p className={`num shrink-0 font-display font-bold ${m.kind === "masuk" ? "text-leaf" : "text-deep"}`}>{m.kind === "masuk" ? "+" : "−"}{idrShort(m.amount)}</p>
                </div>
                <p className="mt-0.5 text-sm text-mute">{dateShort(m.at)}</p>
                {m.kind === "keluar" && (
                  m.receipt
                    ? <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-dark"><Check className="size-4" strokeWidth={3} aria-hidden /> Kwitansi terlampir</p>
                    : <button type="button" onClick={() => { setTarget(m); setPhotos([]); }} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-dashed border-warn/60 bg-warn-soft text-base font-semibold text-warn-ink"><Camera className="size-5" aria-hidden /> Foto kwitansi</button>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title="Foto kwitansi"
        description={target ? `${target.label} · ${idr(target.amount)}` : undefined}
        footer={<Button block size="lg" state={state} disabled={!photos.length || photos.some((p) => p.progress < 100)} onClick={async () => {
          if (!target) return;
          setState("loading"); await fakeRequest(800);
          if (!navigator.onLine) enqueue({ kind: "kwitansi", title: target.label });
          // TODO(backend): unggah kwitansi ke penyimpanan + tautkan ke pengeluaran.
          setState("success"); await fakeRequest(400);
          setItems((xs) => xs.map((x) => (x.id === target.id ? { ...x, receipt: true } : x)));
          setTarget(null); setState("idle");
          toast({ title: "Kwitansi tersimpan", body: "Pendana bisa melihatnya di jejak dana." });
        }}><Receipt className="size-5" aria-hidden /> Simpan kwitansi</Button>}
      >
        <PhotoUpload value={photos} onChange={setPhotos} max={2} big />
      </Modal>
    </div>
  );
}
