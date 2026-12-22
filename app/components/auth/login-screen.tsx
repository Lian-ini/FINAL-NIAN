"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Info } from "lucide-react";
import { EMAIL_RE } from "@/lib/validate";
import { loginAction } from "@/actions/auth";
import { Button, fakeRequest } from "../ui/button";
import { Field, PasswordInput, inputClass } from "../ui/inputs";
import { Modal } from "../ui/overlay";
import { DemoAccounts, SHOW_DEMO_ACCOUNTS } from "../demo-accounts";


function ForgotModal({ open, onClose, initialEmail }: { open: boolean; onClose: () => void; initialEmail: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const [sent, setSent] = useState(false);
  const err = email && !EMAIL_RE.test(email) ? "Format email belum benar" : undefined;
  return (
    <Modal open={open} onClose={() => { onClose(); setSent(false); setState("idle"); }} title={sent ? "Cek kotak masuk Anda" : "Atur ulang kata sandi"} description={sent ? `Kami mengirim tautan ke ${email}. Tautan berlaku 30 menit.` : "Masukkan email akun Anda. Kami kirim tautan untuk membuat kata sandi baru."}>
      {!sent && (
        <form className="grid gap-4" onSubmit={async (e) => { e.preventDefault(); if (!EMAIL_RE.test(email)) return; setState("loading"); await fakeRequest(); setState("success"); await fakeRequest(500); setSent(true); }}>
          <Field label="Email" error={err}>{(a) => <input {...a} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass(err)} placeholder="nama@email.com" data-autofocus />}</Field>
          {/* TODO(backend): endpoint reset kata sandi */}
          <Button type="submit" block state={state} disabled={!email || !!err}>Kirim tautan</Button>
        </form>
      )}
    </Modal>
  );
}

/**
 * Halaman masuk: email + kata sandi (NextAuth, loginAction yang sudah ada) untuk SEMUA peran.
 * Setelah masuk, pengguna diarahkan otomatis ke dashboard sesuai peran akunnya.
 */
export function LoginScreen() {
  const next = useSearchParams().get("next") ?? "";
  const [state, formAction, pending] = useActionState(loginAction, null);
  const [cred, setCred] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({ email: false, password: false });
  const [forgot, setForgot] = useState(false);
  const emailErr = touched.email && !EMAIL_RE.test(cred.email) ? (cred.email ? "Format email belum benar, contoh: nama@email.com" : "Email wajib diisi") : undefined;
  const passErr = touched.password && !cred.password ? "Kata sandi wajib diisi" : undefined;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep sm:text-4xl">Masuk</h1>
      <p className="mt-2 text-deep-2">Pakai email dan kata sandi akun Anda. Anda akan langsung dibawa ke dashboard sesuai peran: perusahaan, komunitas, verifikator, atau admin.</p>

      {next && (
        <p className="mt-5 flex items-start gap-2 rounded-2xl bg-info-soft px-4 py-3 text-sm text-info-ink">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> Silakan masuk dulu untuk membuka halaman itu.
        </p>
      )}

      <form
        action={formAction}
        noValidate
        onSubmit={(e) => {
          setTouched({ email: true, password: true });
          if (!EMAIL_RE.test(cred.email) || !cred.password) e.preventDefault();
        }}
        className="mt-6 grid gap-4"
      >
        <input type="hidden" name="next" value={next} />
        <Field label="Email" error={emailErr}>
          {(a) => <input {...a} name="email" type="email" autoComplete="email" placeholder="nama@email.com" value={cred.email} onChange={(e) => setCred({ ...cred, email: e.target.value.trim() })} onBlur={() => setTouched((t) => ({ ...t, email: true }))} className={inputClass(emailErr, true)} />}
        </Field>
        <div className="grid gap-1.5">
          <Field label="Kata sandi" error={passErr}>
            {(a) => <PasswordInput {...a} name="password" autoComplete="current-password" placeholder="Kata sandi akun" value={cred.password} onChange={(e) => setCred({ ...cred, password: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, password: true }))} error={passErr} />}
          </Field>
          <button type="button" onClick={() => setForgot(true)} className="min-h-9 justify-self-end text-sm font-semibold text-leaf-dark hover:underline">Lupa kata sandi?</button>
        </div>
        {state && !state.success && <p role="alert" className="rounded-2xl bg-bad-soft px-4 py-3 text-sm text-bad">{state.error}</p>}
        <Button type="submit" size="lg" block state={pending ? "loading" : "idle"}>Masuk <ArrowRight className="size-5" aria-hidden /></Button>
      </form>

      <p className="mt-5 text-center text-sm text-deep-2">
        Belum punya akun? <Link href="/register" className="font-semibold text-leaf-dark hover:underline">Daftar gratis</Link>
      </p>

      {SHOW_DEMO_ACCOUNTS && <DemoAccounts selectedEmail={cred.email} onPick={(c) => { setCred(c); setTouched({ email: false, password: false }); }} />}

      <ForgotModal open={forgot} onClose={() => setForgot(false)} initialEmail={cred.email} />
    </div>
  );
}
