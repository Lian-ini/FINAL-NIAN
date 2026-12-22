"use client";

import { useRouter } from "next/navigation";
import { inviteUser, resetUserPassword } from "@/actions/workspace";
import { CredentialModal, type Credential } from "../ui/credentials";
import { useMemo, useState } from "react";
import { updateUserAccess } from "@/actions/admin";
import { Mail, UserMinus, UserPlus, UserCheck } from "lucide-react";
import type { AdminUser, PlatformRole } from "@/lib/domain/types";
import { relTime } from "@/lib/format";
import { Badge, Chip } from "../ui/badge";
import { Button } from "../ui/button";
import { Field, Select, inputClass } from "../ui/inputs";
import { Modal } from "../ui/overlay";
import { NoResults } from "../ui/states";
import { useToast } from "../ui/toast";
import { SearchInput } from "../ui/search-input";
import { isEmail } from "@/lib/validate";

const ROLES: PlatformRole[] = ["Perusahaan", "Komunitas", "Verifikator", "Super Admin"];
const ROLE_CODE = { Perusahaan: "COMPANY_PIC", Komunitas: "COMMUNITY_ADMIN", Verifikator: "FIELD_VERIFIER", "Super Admin": "SUPER_ADMIN" } as const;
const ROLE_HINT: Record<PlatformRole, string> = {
  Perusahaan: "Mendanai & menyetujui pencairan",
  Komunitas: "Melapor kegiatan & menerima dana",
  Verifikator: "Memeriksa lokasi program",
  "Super Admin": "Mengelola seluruh platform",
};

export function UsersTable({ users: initial, organizations }: { users: AdminUser[]; organizations: { id: string; name: string; type: string }[] }) {
  const router = useRouter();
  const [orgId, setOrgId] = useState("");
  const [credential, setCredential] = useState<Credential | null>(null);
  const toast = useToast();
  const [users, setUsers] = useState(initial);
  const [q, setQ] = useState("");
  const [role, setRole] = useState<PlatformRole | "semua">("semua");
  const [invite, setInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<PlatformRole>("Verifikator");
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const list = useMemo(() => users.filter((u) => (role === "semua" || u.role === role) && `${u.name} ${u.email} ${u.org}`.toLowerCase().includes(q.toLowerCase())), [users, q, role]);
  const emailErr = email && !isEmail(email) ? "Format email belum benar" : undefined;

  /** Simpan ke database; tampilan hanya berubah bila berhasil. */
  const save = async (id: string, patch: { role?: PlatformRole; active?: boolean }) => {
    const res = await updateUserAccess({ id, role: patch.role && ROLE_CODE[patch.role], active: patch.active });
    if (res.success) setUsers((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    else toast({ tone: "info", title: "Gagal menyimpan", body: res.error });
    return res.success;
  };

  const reset = async (u: AdminUser) => {
    const res = await resetUserPassword(u.id);
    if (res.success) setCredential(res.data);
    else toast({ tone: "info", title: "Gagal mengatur ulang", body: res.error });
  };

  const toggleActive = async (u: AdminUser) => {
    if (await save(u.id, { active: !u.active })) toast({ tone: "info", title: u.active ? `${u.name} dinonaktifkan` : `${u.name} diaktifkan`, action: { label: "Urungkan", onClick: () => void save(u.id, { active: u.active }) } });
  };

  const changeRole = async (u: AdminUser, r: PlatformRole) => {
    if (await save(u.id, { role: r })) toast({ title: `Peran ${u.name} diubah ke ${r}`, body: ROLE_HINT[r] });
  };

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={q} onChange={setQ} label="Cari pengguna" placeholder="Cari nama, email, atau organisasi" className="flex-1" />
        <Button onClick={() => { setInvite(true); setEmail(""); }}><UserPlus className="size-5" aria-hidden /> Undang pengguna</Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip active={role === "semua"} onClick={() => setRole("semua")} count={users.length}>Semua</Chip>
        {ROLES.map((r) => <Chip key={r} active={role === r} onClick={() => setRole(r)} count={users.filter((u) => u.role === r).length}>{r}</Chip>)}
      </div>

      <div className="mt-4">
        {list.length === 0 ? <NoResults onReset={() => { setQ(""); setRole("semua"); }} /> : (
          <ul className="overflow-hidden rounded-[20px] border border-edge bg-white">
            {list.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 border-b border-edge px-4 py-3.5 last:border-0 sm:px-5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${u.active ? "bg-mint text-leaf-dark" : "bg-draft-soft text-draft-ink"}`}>{u.name.replace(/^(Ibu|Pak) /, "").split(" ").map((x) => x[0]).slice(0, 2).join("")}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-deep">{u.name} {!u.active && <Badge tone="draft" icon={false} className="ml-1">Nonaktif</Badge>}</p>
                  <p className="truncate text-sm text-mute">{u.email} · {u.org}</p>
                  <p className="text-xs text-mute">Terakhir aktif {relTime(u.lastActive)}</p>
                </div>
                <label className="sr-only" htmlFor={`r-${u.id}`}>Peran {u.name}</label>
                <select id={`r-${u.id}`} value={u.role} onChange={(e) => void changeRole(u, e.target.value as PlatformRole)} className="h-11 rounded-full border border-edge bg-white px-4 text-sm text-deep">
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
                <Button size="sm" variant="ghost" onClick={() => void reset(u)} aria-label={`Atur ulang kata sandi ${u.name}`}>Reset sandi</Button>
                <Button size="sm" variant="ghost" onClick={() => void toggleActive(u)} aria-label={u.active ? `Nonaktifkan ${u.name}` : `Aktifkan ${u.name}`}>
                  {u.active ? <><UserMinus className="size-4" aria-hidden /> Nonaktifkan</> : <><UserCheck className="size-4" aria-hidden /> Aktifkan</>}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <CredentialModal value={credential} onClose={() => setCredential(null)} />
      <Modal open={invite} onClose={() => setInvite(false)} title="Undang pengguna" description="Akun langsung dibuat dengan kata sandi sementara."
        footer={<>
          <Button variant="ghost" onClick={() => setInvite(false)}>Batal</Button>
          <Button state={state} disabled={!isEmail(email) || ((newRole === "Perusahaan" || newRole === "Komunitas") && !orgId)} onClick={async () => {
            setState("loading");
            const res = await inviteUser({ email, role: ROLE_CODE[newRole], organizationId: orgId || undefined });
            setState("idle");
            if (!res.success) { toast({ tone: "info", title: "Gagal membuat akun", body: res.error }); return; }
            const org = organizations.find((o) => o.id === orgId)?.name ?? "Platform";
            setUsers((xs) => [...xs, { id: res.data.id, name: res.data.name, email: res.data.email, role: newRole, org, lastActive: new Date().toISOString(), active: true }]);
            setInvite(false); setCredential(res.data); router.refresh();
          }}><Mail className="size-5" aria-hidden /> Buat akun</Button>
        </>}
      >
        <div className="grid gap-4">
          <Field label="Email" error={emailErr}>{(a) => <input {...a} data-autofocus type="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} placeholder="nama@email.com" className={inputClass(emailErr)} />}</Field>
          <Field label="Peran" hint={ROLE_HINT[newRole]}>{(a) => <Select {...a} value={newRole} onChange={(e) => { setNewRole(e.target.value as PlatformRole); setOrgId(""); }}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Select>}</Field>
          {(newRole === "Perusahaan" || newRole === "Komunitas") && (
            <Field label="Organisasi">{(a) => <Select {...a} value={orgId} onChange={(e) => setOrgId(e.target.value)}><option value="">Pilih organisasi</option>{organizations.filter((o) => o.type === newRole).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select>}</Field>
          )}
        </div>
      </Modal>
    </>
  );
}
