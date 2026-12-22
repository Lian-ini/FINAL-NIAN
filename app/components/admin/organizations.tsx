"use client";

import { requestDocuments } from "@/actions/workspace";
import { useMemo, useState } from "react";
import { setOrganizationStatus } from "@/actions/admin";
import { Ban, Building2, CheckCircle2, FileText, RotateCcw, Users } from "lucide-react";
import type { Org, OrgStatus } from "@/lib/domain/types";
import { dateShort } from "@/lib/format";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Textarea } from "../ui/inputs";
import { Modal } from "../ui/overlay";
import { EmptyState, NoResults } from "../ui/states";
import { Tabs } from "../ui/tabs";
import { CrossFade } from "../ui/transition";
import { useToast } from "../ui/toast";
import { SearchInput } from "../ui/search-input";

const STATUS: Record<OrgStatus, { label: string; tone: "ok" | "warn" | "bad" }> = {
  aktif: { label: "Aktif", tone: "ok" },
  menunggu: { label: "Menunggu persetujuan", tone: "warn" },
  ditangguhkan: { label: "Ditangguhkan", tone: "bad" },
};

export function Organizations({ organizations }: { organizations: Org[] }) {
  const toast = useToast();
  const [orgs, setOrgs] = useState<Org[]>(organizations);
  const [tab, setTab] = useState<"semua" | OrgStatus>("menunggu");
  const [q, setQ] = useState("");
  const [suspend, setSuspend] = useState<Org | null>(null);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");

  const list = useMemo(() => orgs.filter((o) => (tab === "semua" || o.status === tab) && `${o.name} ${o.region} ${o.contact}`.toLowerCase().includes(q.toLowerCase())), [orgs, tab, q]);
  const setStatus = (id: string, status: OrgStatus) => setOrgs((xs) => xs.map((x) => (x.id === id ? { ...x, status } : x)));
  const count = (s: "semua" | OrgStatus) => (s === "semua" ? orgs.length : orgs.filter((o) => o.status === s).length);

  /** Simpan ke database; tampilan hanya berubah bila berhasil. */
  const save = async (id: string, status: OrgStatus, reason?: string) => {
    const res = await setOrganizationStatus({ id, status, reason });
    if (res.success) setStatus(id, status);
    else toast({ tone: "info", title: "Gagal menyimpan", body: res.error });
    return res.success;
  };

  const approve = async (o: Org) => {
    const prev = o.status;
    if (await save(o.id, "aktif")) toast({ title: `${o.name} disetujui`, body: "Organisasi kini bisa memakai platform.", action: { label: "Urungkan", onClick: () => void save(o.id, prev) } });
  };

  return (
    <>
      <Tabs
        label="Status organisasi"
        value={tab}
        onChange={setTab}
        tabs={([["menunggu", "Menunggu persetujuan"], ["aktif", "Aktif"], ["ditangguhkan", "Ditangguhkan"], ["semua", "Semua"]] as const).map(([value, label]) => ({ value, label, count: count(value) }))}
      />
      <SearchInput value={q} onChange={setQ} label="Cari organisasi" placeholder="Cari nama, wilayah, atau penanggung jawab" className="mt-4 max-w-md" />

      <CrossFade id={`${tab}-${list.length}`} className="mt-4">
        {list.length === 0 ? (
          q ? <NoResults onReset={() => setQ("")} /> : <EmptyState icon={CheckCircle2} title="Tidak ada yang perlu diproses" text="Semua organisasi di tab ini sudah ditangani." />
        ) : (
          <ul className="grid gap-3">
            {list.map((o) => (
              <li key={o.id} className="rounded-[20px] border border-edge bg-white p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mint text-leaf">{o.type === "Perusahaan" ? <Building2 className="size-5" aria-hidden /> : <Users className="size-5" aria-hidden />}</span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-deep">{o.name}</p><Badge tone={STATUS[o.status].tone}>{STATUS[o.status].label}</Badge></div>
                      <p className="text-sm text-deep-2">{o.type} · {o.region} · penanggung jawab {o.contact}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-mute"><FileText className="size-3.5" aria-hidden /> {o.docs} · daftar {dateShort(o.joinedAt)} · {o.programs} program</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {o.status === "menunggu" && <Button size="sm" onClick={() => void approve(o)}><CheckCircle2 className="size-4" aria-hidden /> Setujui</Button>}
                    {o.status === "aktif" && <Button size="sm" variant="outline" onClick={() => { setSuspend(o); setReason(""); }}><Ban className="size-4" aria-hidden /> Tangguhkan</Button>}
                    {o.status === "ditangguhkan" && <Button size="sm" variant="outline" onClick={async () => { if (await save(o.id, "aktif")) toast({ title: `${o.name} diaktifkan kembali` }); }}><RotateCcw className="size-4" aria-hidden /> Aktifkan kembali</Button>}
                    {o.status === "menunggu" && <Button size="sm" variant="ghost" onClick={async () => { const res = await requestDocuments(o.id); toast(res.success ? { tone: "info", title: "Permintaan kelengkapan dicatat", body: `Muncul di notifikasi ${o.name}.` } : { tone: "info", title: "Gagal mengirim", body: res.error }); }}>Minta kelengkapan</Button>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CrossFade>

      <Modal
        open={!!suspend}
        onClose={() => setSuspend(null)}
        title={`Tangguhkan ${suspend?.name ?? ""}?`}
        description="Anggota organisasi tidak bisa masuk dan pencairan dananya dihentikan sementara. Bisa diaktifkan kembali kapan saja."
        footer={<>
          <Button variant="ghost" onClick={() => setSuspend(null)}>Batal</Button>
          <Button variant="danger" state={state} disabled={reason.trim().length < 10} onClick={async () => {
            if (!suspend) return;
            setState("loading");
            const ok = await save(suspend.id, "ditangguhkan", reason.trim()); setState("idle");
            if (!ok) return;
            toast({ tone: "info", title: `${suspend.name} ditangguhkan`, body: "Tercatat di Log Audit." });
            setSuspend(null);
          }}>Ya, tangguhkan</Button>
        </>}
      >
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-deep">Alasan (wajib, minimal 10 huruf)</span>
          <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: laporan berulang tidak sesuai hasil hitung lapangan" />
          <span className="text-xs text-mute">Alasan dicatat di Log Audit.</span>
        </label>
      </Modal>
    </>
  );
}
