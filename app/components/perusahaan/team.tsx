"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import type { TeamMember, TeamRole as Role } from "@/lib/domain/types";
import { Badge } from "../ui/badge";
import { Button, fakeRequest } from "../ui/button";
import { Card } from "../ui/card";
import { Field, Select, inputClass } from "../ui/inputs";
import { Modal } from "../ui/overlay";
import { useToast } from "../ui/toast";
import { isEmail } from "@/lib/validate";

type Member = TeamMember;

const ROLE_INFO: Record<Role, string> = {
  Admin: "Mengatur tim, anggaran, dan semua pengaturan.",
  Approver: "Menyetujui program dan pencairan dana per termin.",
  Viewer: "Melihat portofolio dan laporan, tanpa mengubah.",
};


export function Team({ members: initial }: { members: TeamMember[] }) {
  const toast = useToast();
  const [members, setMembers] = useState<Member[]>(initial);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Viewer");
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const err = touched && !isEmail(email) ? "Masukkan email kantor yang valid, contoh nama@perusahaan.co.id" : touched && members.some((m) => m.email === email) ? "Orang ini sudah ada di tim" : undefined;

  const remove = (m: Member) => {
    setMembers((xs) => xs.filter((x) => x.id !== m.id));
    toast({ tone: "info", title: `${m.name} dihapus dari tim`, action: { label: "Urungkan", onClick: () => setMembers((xs) => [...xs, m]) } });
  };

  return (
    <>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {(Object.keys(ROLE_INFO) as Role[]).map((r) => (
          <Card key={r} className="p-4">
            <p className="flex items-center gap-2 font-semibold text-deep"><ShieldCheck className="size-4 text-leaf" aria-hidden /> {r}</p>
            <p className="mt-1 text-sm text-deep-2">{ROLE_INFO[r]}</p>
          </Card>
        ))}
      </div>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-edge p-5">
          <h2 className="font-display text-lg font-bold text-deep">Anggota tim <span className="num text-mute">({members.length})</span></h2>
          <Button onClick={() => { setOpen(true); setTouched(false); setEmail(""); }}><UserPlus className="size-5" aria-hidden /> Undang anggota</Button>
        </div>
        <ul>
          <AnimatePresence initial={false}>
            {members.map((m) => (
              <motion.li key={m.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="border-b border-edge last:border-0">
                <div className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <span className="grid size-10 place-items-center rounded-full bg-mint font-display text-sm font-bold text-leaf-dark">{m.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-deep">{m.name} {m.status === "diundang" && <Badge tone="warn" icon={false} className="ml-1">Menunggu</Badge>}</p>
                    <p className="truncate text-sm text-mute">{m.email}</p>
                  </div>
                  <label className="sr-only" htmlFor={`role-${m.id}`}>Peran {m.name}</label>
                  <select id={`role-${m.id}`} value={m.role} disabled={m.id === "u1"} onChange={(e) => { const r = e.target.value as Role; setMembers((xs) => xs.map((x) => (x.id === m.id ? { ...x, role: r } : x))); toast({ title: `Peran ${m.name} diubah ke ${r}` }); }} className="h-11 rounded-full border border-edge bg-white px-4 text-sm text-deep disabled:opacity-60">
                    {(Object.keys(ROLE_INFO) as Role[]).map((r) => <option key={r}>{r}</option>)}
                  </select>
                  <button type="button" disabled={m.id === "u1"} onClick={() => remove(m)} aria-label={`Hapus ${m.name}`} className="grid size-11 place-items-center rounded-full text-mute hover:bg-bad-soft hover:text-bad disabled:invisible"><Trash2 className="size-5" aria-hidden /></button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Undang anggota tim"
        description="Undangan dikirim lewat email dan berlaku 7 hari."
        footer={<>
          <Button variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
          <Button state={state} onClick={async () => {
            setTouched(true);
            if (!isEmail(email) || members.some((m) => m.email === email)) return;
            setState("loading"); await fakeRequest(); setState("success"); await fakeRequest(400);
            // TODO(backend): kirim email undangan dan simpan OrganizationMember.
            setMembers((xs) => [...xs, { id: `u${Date.now()}`, name: email.split("@")[0]!.replace(/[._]/g, " "), email, role, status: "diundang" }]);
            setOpen(false); setState("idle");
            toast({ title: "Undangan terkirim", body: `${email} sebagai ${role}.` });
          }}><Mail className="size-5" aria-hidden /> Kirim undangan</Button>
        </>}
      >
        <div className="grid gap-4">
          <Field label="Email kantor" error={err}>{(a) => <input {...a} data-autofocus type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} onBlur={() => setTouched(true)} placeholder="nama@nusantaraenergi.co.id" className={inputClass(err)} />}</Field>
          <Field label="Peran" hint={ROLE_INFO[role]}>{(a) => <Select {...a} value={role} onChange={(e) => setRole(e.target.value as Role)}>{(Object.keys(ROLE_INFO) as Role[]).map((r) => <option key={r}>{r}</option>)}</Select>}</Field>
        </div>
      </Modal>
    </>
  );
}
