"use client";

import { useId, useRef, useState } from "react";
import { AlertCircle, Eye, EyeOff, Minus, Plus } from "lucide-react";
import { maskRupiah } from "@/lib/format";

const base =
  "w-full rounded-2xl border bg-white px-4 text-[15px] text-deep outline-none transition placeholder:text-mute/80 focus:border-leaf focus:ring-4 focus:ring-leaf/15";

export function inputClass(error?: string, big = false) {
  return `${base} ${big ? "h-14 text-lg" : "h-12"} ${error ? "border-bad focus:border-bad focus:ring-bad/15" : "border-edge"}`;
}

/** Label + kontrol + pesan bantuan/eror yang terhubung via aria. */
export function Field({ label, hint, error, children, optional, id: idProp }: { label: string; hint?: string; error?: string; optional?: boolean; id?: string; children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode }) {
  const auto = useId();
  const id = idProp ?? auto;
  const describedBy = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-deep">
        {label} {optional && <span className="font-normal text-mute">(opsional)</span>}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-e`} className="flex items-center gap-1.5 text-sm text-bad"><AlertCircle className="size-4 shrink-0" aria-hidden /> {error}</p>
      ) : hint ? (
        <p id={`${id}-h`} className="text-sm text-mute">{hint}</p>
      ) : null}
    </div>
  );
}

export function PasswordInput({ error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`${inputClass(error)} pr-12`} />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={show} className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-mute hover:bg-tint hover:text-deep">
        {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  );
}

/** "081234567890" / "6281234567890" / "81234567890" → "812-3456-7890" (tanpa awalan 0/62). */
export function maskLocalPhone(raw: string) {
  const d = raw.replace(/\D/g, "").replace(/^62/, "").replace(/^0/, "").slice(0, 12);
  return [d.slice(0, 3), d.slice(3, 7), d.slice(7)].filter(Boolean).join("-");
}

export function PhoneInput({ value, onChange, error, big = true, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: string; onChange: (v: string) => void; error?: string; big?: boolean }) {
  return (
    <div className="relative">
      <span className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-deep-2 ${big ? "text-lg" : ""}`}>+62</span>
      <input
        {...props}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="812-3456-7890"
        value={value}
        onChange={(e) => onChange(maskLocalPhone(e.target.value))}
        className={`${inputClass(error, big)} num pl-14`}
      />
    </div>
  );
}

export function RupiahInput({ value, onChange, error, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-deep-2">Rp</span>
      <input {...props} inputMode="numeric" value={value} onChange={(e) => onChange(maskRupiah(e.target.value))} className={`${inputClass(error)} num pl-12`} />
    </div>
  );
}

/** 6 kotak OTP: maju otomatis, mundur dengan Backspace, mendukung tempel kode. */
export function OtpInput({ value, onChange, length = 6, error, onComplete }: { value: string; onChange: (v: string) => void; length?: number; error?: boolean; onComplete?: (v: string) => void }) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const set = (next: string) => {
    const clean = next.replace(/\D/g, "").slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
    refs.current[Math.min(clean.length, length - 1)]?.focus();
  };
  return (
    <div className="flex justify-between gap-2" role="group" aria-label="Kode OTP 6 angka">
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Angka ke-${i + 1}`}
          maxLength={length}
          value={value[i] ?? ""}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, "");
            if (!typed) return;
            set((value.slice(0, i) + typed).slice(0, length));
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              const idx = value[i] ? i : Math.max(0, i - 1);
              onChange(value.slice(0, idx));
              refs.current[idx]?.focus();
            }
            if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight") refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => { e.preventDefault(); set(e.clipboardData.getData("text")); }}
          className={`num size-12 rounded-2xl border bg-white text-center font-display text-2xl font-bold text-deep outline-none transition focus:border-leaf focus:ring-4 focus:ring-leaf/15 sm:size-14 ${error ? "border-bad" : value[i] ? "border-leaf" : "border-edge"}`}
        />
      ))}
    </div>
  );
}

/** Input angka besar dengan tombol − / + (ramah jari & literasi digital rendah). */
export function NumberStepper({ value, onChange, step = 10, min = 0, max = 1_000_000, unit, label }: { value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; unit?: string; label: string }) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => onChange(clamp(value - step))} aria-label={`Kurangi ${step}`} className="grid size-14 shrink-0 place-items-center rounded-2xl border border-edge bg-white text-deep active:scale-95"><Minus className="size-6" aria-hidden /></button>
      <div className="relative flex-1">
        <input aria-label={label} inputMode="numeric" value={value ? value.toLocaleString("id-ID") : ""} placeholder="0" onChange={(e) => onChange(clamp(Number(e.target.value.replace(/\D/g, "")) || 0))} className="num h-14 w-full rounded-2xl border border-edge bg-white text-center font-display text-3xl font-bold text-deep outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/15" />
        {unit && <span className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-[11px] text-mute">{unit}</span>}
      </div>
      <button type="button" onClick={() => onChange(clamp(value + step))} aria-label={`Tambah ${step}`} className="grid size-14 shrink-0 place-items-center rounded-2xl bg-leaf text-white active:scale-95"><Plus className="size-6" aria-hidden /></button>
    </div>
  );
}

export function Select({ error, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
  return <select {...props} className={`${inputClass(error)} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%235d7268%22 stroke-width=%222%22><path d=%22m4 6 4 4 4-4%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10`}>{children}</select>;
}

export function Textarea({ error, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
  return <textarea {...props} className={`${base} min-h-28 py-3 leading-6 ${error ? "border-bad" : "border-edge"}`} />;
}
