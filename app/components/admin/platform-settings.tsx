"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button, fakeRequest } from "../ui/button";
import { Card } from "../ui/card";
import { NumberStepper } from "../ui/inputs";
import { Modal } from "../ui/overlay";
import { useToast } from "../ui/toast";

type S = { radius: number; gap: number; fee: number; approvals: number; signature: boolean; satellite: boolean; offline: boolean };
const INIT: S = { radius: 500, gap: 10, fee: 3, approvals: 1, signature: true, satellite: false, offline: true };

const NUMBERS: Array<{ k: "radius" | "gap" | "fee" | "approvals"; label: string; hint: string; unit: string; step: number; min: number; max: number }> = [
  { k: "radius", label: "Radius check-in verifikator", hint: "Seberapa dekat petugas harus berada dari titik program agar bisa mulai memeriksa.", unit: "meter", step: 50, min: 100, max: 2000 },
  { k: "gap", label: "Batas selisih hitungan", hint: "Bila hitungan petugas berbeda lebih dari angka ini dengan laporan komunitas, laporan ditandai otomatis.", unit: "persen", step: 1, min: 1, max: 50 },
  { k: "fee", label: "Biaya platform", hint: "Persentase dari setiap pencairan untuk operasional verifikasi.", unit: "persen", step: 1, min: 0, max: 10 },
  { k: "approvals", label: "Jumlah persetujuan pencairan", hint: "Berapa orang approver perusahaan yang harus menyetujui sebelum dana cair.", unit: "orang", step: 1, min: 1, max: 3 },
];
const TOGGLES: Array<{ k: "signature" | "satellite" | "offline"; label: string; hint: string }> = [
  { k: "signature", label: "Wajib tanda tangan ketua kelompok", hint: "Verifikasi tidak bisa dikirim tanpa tanda tangan di lokasi." },
  { k: "satellite", label: "Cek citra satelit otomatis", hint: "Bandingkan tutupan lahan sebelum dan sesudah (butuh layanan berbayar)." },
  { k: "offline", label: "Izinkan laporan offline", hint: "Komunitas & verifikator bisa menyimpan laporan saat tidak ada sinyal." },
];

export function PlatformSettings() {
  const toast = useToast();
  const [s, setS] = useState<S>(INIT);
  const [saved, setSaved] = useState<S>(INIT);
  const [confirm, setConfirm] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const changes = (Object.keys(s) as Array<keyof S>).filter((k) => s[k] !== saved[k]);

  return (
    <div className="grid max-w-3xl gap-6">
      <Card as="section" className="grid gap-6 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-deep">Aturan verifikasi & dana</h2>
        {NUMBERS.map(({ k, label, hint, unit, step, min, max }) => (
          <div key={k}>
            <p className="font-semibold text-deep">{label}</p>
            <p className="mb-3 text-sm text-deep-2">{hint}</p>
            <div className="max-w-sm"><NumberStepper value={s[k]} onChange={(v) => setS((x) => ({ ...x, [k]: v }))} step={step} min={min} max={max} unit={unit} label={label} /></div>
          </div>
        ))}
      </Card>
      <Card as="section" className="p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-deep">Fitur</h2>
        <ul className="mt-3 grid gap-1">
          {TOGGLES.map(({ k, label, hint }) => (
            <li key={k}>
              <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-xl px-2 py-2 hover:bg-tint">
                <span><span className="block text-sm font-semibold text-deep">{label}</span><span className="block text-xs text-deep-2">{hint}</span></span>
                <input type="checkbox" role="switch" checked={s[k]} onChange={(e) => setS((x) => ({ ...x, [k]: e.target.checked }))} className="peer sr-only" />
                <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-edge transition peer-checked:bg-leaf peer-focus-visible:ring-4 peer-focus-visible:ring-leaf/25 after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
              </label>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex items-center justify-end gap-3">
        {changes.length > 0 && <p className="text-sm text-warn-ink">{changes.length} perubahan belum disimpan</p>}
        <Button disabled={!changes.length} onClick={() => setConfirm(true)}><Save className="size-5" aria-hidden /> Simpan perubahan</Button>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Terapkan ke seluruh platform?" description="Aturan baru langsung berlaku untuk semua perusahaan, komunitas, dan verifikator. Perubahan tercatat di Log Audit."
        footer={<>
          <Button variant="ghost" onClick={() => setConfirm(false)}>Batal</Button>
          <Button state={state} onClick={async () => {
            setState("loading"); await fakeRequest(); setState("success"); await fakeRequest(400);
            // TODO(backend): simpan PlatformSetting + AuditLog.
            setSaved(s); setConfirm(false); setState("idle");
            toast({ title: "Pengaturan platform diperbarui" });
          }}>Ya, terapkan</Button>
        </>}
      >
        <ul className="grid gap-1.5 text-sm text-deep">
          {changes.map((k) => <li key={k} className="flex justify-between gap-3 rounded-xl bg-tint px-3 py-2"><span>{NUMBERS.find((n) => n.k === k)?.label ?? TOGGLES.find((t) => t.k === k)?.label}</span><span className="num font-semibold">{String(saved[k])} → {String(s[k])}</span></li>)}
        </ul>
      </Modal>
    </div>
  );
}
