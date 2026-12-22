"use client";

import { useRouter } from "next/navigation";
import { saveCompanySettings } from "@/actions/workspace";
import { useState } from "react";
import { SECTORS, SECTOR_KEYS } from "@/lib/domain/labels";
import type { Company, Sector } from "@/lib/domain/types";
import { maskRupiah, parseRupiah } from "@/lib/format";
import { Chip } from "../ui/badge";
import { Button, fakeRequest } from "../ui/button";
import { Card } from "../ui/card";
import { Field, RupiahInput, inputClass } from "../ui/inputs";
import { useToast } from "../ui/toast";

const NOTIFS = [
  ["approval", "Persetujuan pencairan menunggu", true],
  ["verify", "Milestone terverifikasi", true],
  ["issue", "Masalah verifikasi lapangan", true],
  ["weekly", "Ringkasan AI mingguan (email Senin pagi)", false],
] as const;

type Preferences = { focus: string[]; notifications: Record<string, boolean> };

export function CompanySettings({ company, preferences }: { company: Company; preferences: Preferences }) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(company.name);
  const [budget, setBudget] = useState(maskRupiah(String(company.budget)));
  const [focus, setFocus] = useState<Sector[]>(preferences.focus as Sector[]);
  const [notif, setNotif] = useState<Record<string, boolean>>({ ...Object.fromEntries(NOTIFS.map(([k, , v]) => [k, v])), ...preferences.notifications });
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const err = name.trim().length < 3 ? "Nama perusahaan minimal 3 huruf" : undefined;

  return (
    <form
      className="grid max-w-3xl gap-6"
      onSubmit={async (e) => {
        e.preventDefault();
        if (err) return;
        setState("loading");
        const res = await saveCompanySettings({ name: name.trim(), budget: parseRupiah(budget), focus, notifications: notif });
        if (!res.success) { setState("idle"); toast({ tone: "info", title: "Gagal menyimpan", body: res.error }); return; }
        setState("success"); toast({ title: "Pengaturan disimpan" }); router.refresh();
        await fakeRequest(1200); setState("idle");
      }}
    >
      <Card as="section" className="grid gap-4 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-deep">Profil perusahaan</h2>
        <Field label="Nama perusahaan" error={err}>{(a) => <input {...a} value={name} onChange={(e) => setName(e.target.value)} className={inputClass(err)} />}</Field>
        <Field label="Anggaran CSR iklim tahun ini">{(a) => <RupiahInput {...a} value={budget} onChange={setBudget} />}</Field>
      </Card>
      <Card as="section" className="p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-deep">Fokus CSR</h2>
        <p className="mt-1 text-sm text-deep-2">Dipakai AI untuk mencocokkan inisiatif di halaman Temukan Inisiatif.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SECTOR_KEYS.map((s) => <Chip key={s} active={focus.includes(s)} onClick={() => setFocus((f) => (f.includes(s) ? f.filter((x) => x !== s) : [...f, s]))}>{SECTORS[s].label}</Chip>)}
        </div>
      </Card>
      <Card as="section" className="p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-deep">Notifikasi</h2>
        <ul className="mt-3 grid gap-1">
          {NOTIFS.map(([k, label]) => (
            <li key={k}>
              <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl px-2 hover:bg-tint">
                <span className="text-sm text-deep">{label}</span>
                <input type="checkbox" role="switch" checked={notif[k]} onChange={(e) => setNotif((n) => ({ ...n, [k]: e.target.checked }))} className="peer sr-only" />
                <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-edge transition peer-checked:bg-leaf peer-focus-visible:ring-4 peer-focus-visible:ring-leaf/25 after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
              </label>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex justify-end"><Button type="submit" state={state}>Simpan perubahan</Button></div>
    </form>
  );
}
