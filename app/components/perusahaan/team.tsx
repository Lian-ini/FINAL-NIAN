"use client";

import { useRouter } from "next/navigation";
import { inviteMember, updateMember } from "@/actions/workspace";
import { CredentialModal, type Credential } from "../ui/credentials";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import type { TeamMember, TeamRole as Role } from "@/lib/domain/types";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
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

  const [credential, setCredential] = useState<Credential | null>(null);
  const router = useRouter();
  const fail = (body: string) => toast({ tone: "info", title: "Gagal menyimpan", body });

  const setActive = async (m: Member, active: boolean) => {
    const res = await updateMember({ id: m.id, active });
    if (!res.success) { fail(res.error); return false; }
    setMembers((xs) => (active ? [...xs, m] : xs.filter((x) => x.id !== m.id)));
    router.refresh();
    return true;
  };
  const changeRole = async (m: Member, r: Role) => {
    const res = await updateMember({ id: m.id, role: r });
    if (!res.success) return fail(res.error);
    setMembers((xs) => xs.map((x) => (x.id === m.id ? { ...x, role: r } : x)));
    toast({ title: `Peran ${m.name} diubah ke ${r}` });
  };

  const remove = async (m: Member) => {
    if (await setActive(m, false)) toast({ tone: "info", title: `${m.name} dihapus dari tim`, action: { label: "Urungkan", onClick: () => void setActive(m, true) } });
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
                  <select id={`role-${m.id}`} value={m.role} onChange={(e) => void changeRole(m, e.target.value as Role)} className="h-11 rounded-full border border-edge bg-white px-4 text-sm text-deep disabled:opacity-60">
                    {(Object.keys(ROLE_INFO) as Role[]).map((r) => <option key={r}>{r}</option>)}
                  </select>
                  <button type="button" onClick={() => void remove(m)} aria-label={`Hapus ${m.name}`} className="grid size-11 place-items-center rounded-full text-mute hover:bg-bad-soft hover:text-bad disabled:invisible"><Trash2 className="size-5" aria-hidden /></button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Card>

      <CredentialModal value={credential} onClose={() => setCredential(null)} />
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Undang anggota tim"
        description="Akun langsung dibuat dengan kata sandi sementara."
        footer={<>
          <Button variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
          <Button state={state} onClick={async () => {
            setTouched(true);
            if (!isEmail(email) || members.some((m) => m.email === email)) return;
            setState("loading");
            const res = await inviteMember({ email, role });
            if (!res.success) { setState("idle"); return fail(res.error); }
            setMembers((xs) => [...xs, { id: res.data.id, name: res.data.name, email: res.data.email, role, status: "aktif" }]);
            setOpen(false); setState("idle"); setCredential(res.data);
            router.refresh();
          }}><Mail className="size-5" aria-hidden /> Buat akun</Button>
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
