"use client";

import Link from "next/link";
import { releaseMilestone } from "@/actions/platform";
import { useMemo, useState } from "react";
import { BadgeCheck, Banknote, Camera, Lock, ShieldCheck } from "lucide-react";
import type { DisbursementStatus, DisbursementView } from "@/lib/domain/types";
import { dateShort, dateTime, idr, idrShort } from "@/lib/format";
import { StatusBadge } from "../ui/badge";
import { Button, fakeRequest } from "../ui/button";
import { Modal } from "../ui/overlay";
import { NoResults } from "../ui/states";
import { Tabs, Term, TERMIN_TIP } from "../ui/tabs";
import { CrossFade } from "../ui/transition";
import { useToast } from "../ui/toast";
import { SectorPhoto } from "../domain/sector";

type Filter = "semua" | DisbursementStatus;

function ReleaseModal({ d, onClose, onDone }: { d: DisbursementView | null; onClose: () => void; onDone: (id: string) => void }) {
  const toast = useToast();
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const p = d?.program ?? null;
  const close = () => { onClose(); setChecked(false); setState("idle"); };
  return (
    <Modal
      open={!!d}
      onClose={close}
      size="lg"
      title="Konfirmasi pencairan dana"
      description="Periksa nominal, penerima, dan bukti sebelum mencairkan. Tindakan ini tercatat di log audit."
      footer={<>
        <Button variant="ghost" onClick={close}>Batal</Button>
        <Button state={state} disabled={!checked} onClick={async () => {
          if (!d || !p) return;
          setState("loading");
          const res = await releaseMilestone(d.id);
          if (!res.success) { setState("idle"); toast({ tone: "info", title: "Pencairan gagal", body: res.error }); return; }
          setState("success"); await fakeRequest(500);
          onDone(d.id); close();
          toast({ title: `${d.termin.split(" · ")[0]} dicairkan 🌱`, body: `${idr(d.amount)} dikirim ke ${p.community}.`, leaves: true });
        }}><Banknote className="size-5" aria-hidden /> Cairkan {d ? idrShort(d.amount) : ""}</Button>
      </>}
    >
      {d && p && (
        <div className="grid gap-4">
          <div className="grid gap-3 rounded-2xl bg-tint p-4 sm:grid-cols-2">
            <div><p className="text-xs text-mute">Nominal</p><p className="num font-display text-2xl font-bold text-deep">{idr(d.amount)}</p><p className="text-sm text-deep-2">{d.termin}</p></div>
            <div><p className="text-xs text-mute">Penerima</p><p className="font-semibold text-deep">{p.community}</p><p className="num text-sm text-deep-2">BRI ••••&nbsp;4821 · a.n. {p.leader.replace(/^(Ibu|Pak) /, "")}</p></div>
          </div>
          <div className="rounded-2xl border border-leaf/30 bg-mint/40 p-4">
            <p className="flex items-center gap-2 font-semibold text-deep"><BadgeCheck className="size-5 text-leaf" aria-hidden /> Bukti terverifikasi oleh {d.verifier}</p>
            <p className="mt-1 text-sm text-deep-2">{d.evidence} foto bertanda GPS · diperiksa {dateTime(d.date)}</p>
            <ul className="mt-3 flex gap-2">
              {d.evidenceItems.map((e) => (
                <li key={e.activityId}><Link href={`/perusahaan/kegiatan/${e.activityId}`} target="_blank" className="block overflow-hidden rounded-xl" aria-label={`Bukti: ${e.title}`}><SectorPhoto sector={p.sector} src={e.photo} alt="" sizes="96px" className="h-16 w-24" /></Link></li>
              ))}
            </ul>
          </div>
          <label className="flex min-h-11 items-start gap-3 text-sm text-deep">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 size-5 accent-[#16a34a]" />
            Saya sudah memeriksa bukti lapangan dan menyetujui pencairan ini.
          </label>
        </div>
      )}
    </Modal>
  );
}

export function Disbursements({ disbursements }: { disbursements: DisbursementView[] }) {
  const [rows, setRows] = useState(disbursements);
  const [filter, setFilter] = useState<Filter>("semua");
  const [target, setTarget] = useState<DisbursementView | null>(null);
  const count = (s: Filter) => (s === "semua" ? rows.length : rows.filter((r) => r.status === s).length);
  const list = useMemo(() => rows.filter((r) => filter === "semua" || r.status === filter), [rows, filter]);

  const action = (d: DisbursementView) =>
    d.status === "siap-dicairkan" ? <Button size="sm" className="whitespace-nowrap" onClick={() => setTarget(d)}>Tinjau & cairkan</Button>
      : d.status === "menunggu-verifikasi" ? <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-mute" title="Pencairan terbuka setelah verifikator memeriksa lapangan"><Lock className="size-3.5" aria-hidden /> Menunggu verifikasi</span>
      : d.status === "dicairkan" ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-leaf-dark"><BadgeCheck className="size-4" aria-hidden /> {dateShort(d.date)}</span>
      : <span className="text-xs text-mute">Jadwal {dateShort(d.date)}</span>;

  return (
    <>
      <p className="mb-4 flex items-start gap-2 rounded-2xl bg-tint p-4 text-sm text-deep-2">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden />
        <span>Dana hanya bisa dicairkan setelah verifikasi lapangan. Setiap <Term tip={TERMIN_TIP}>termin</Term> butuh persetujuan Approver dan tercatat di log audit.</span>
      </p>
      <Tabs
        label="Status pencairan"
        value={filter}
        onChange={setFilter}
        tabs={([["semua", "Semua"], ["siap-dicairkan", "Siap dicairkan"], ["menunggu-verifikasi", "Menunggu verifikasi"], ["dicairkan", "Dicairkan"], ["dijadwalkan", "Dijadwalkan"]] as const).map(([v, l]) => ({ value: v, label: l, count: count(v) }))}
      />
      <CrossFade id={filter} className="mt-4">
        {list.length === 0 ? <NoResults onReset={() => setFilter("semua")} /> : (
          <>
            {/* Tabel desktop */}
            <div className="hidden overflow-hidden rounded-[20px] border border-edge bg-white md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Pencairan dana per milestone</caption>
                <thead className="bg-tint text-xs uppercase tracking-wider text-mute">
                  <tr>{["Program", "Termin", "Nominal", "Bukti", "Status", ""].map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {list.map((d) => {
                    const p = d.program;
                    return (
                      <tr key={d.id} className="border-t border-edge">
                        <td className="px-4 py-3.5"><Link href={`/perusahaan/portofolio/${p.id}`} className="font-semibold text-deep hover:text-leaf-dark">{p.community}</Link><p className="text-xs text-mute">{p.regency}</p></td>
                        <td className="px-4 py-3.5 text-deep-2">{d.termin}</td>
                        <td className="num whitespace-nowrap px-4 py-3.5 font-semibold text-deep">{idr(d.amount)}</td>
                        <td className="px-4 py-3.5"><span className="inline-flex items-center gap-1 text-deep-2"><Camera className="size-4 text-leaf" aria-hidden /> {d.evidence}</span></td>
                        <td className="px-4 py-3.5"><StatusBadge status={d.status} /></td>
                        <td className="px-4 py-3.5 text-right">{action(d)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {/* Kartu seluler */}
            <ul className="grid gap-3 md:hidden">
              {list.map((d) => {
                const p = d.program;
                return (
                  <li key={d.id} className="rounded-[20px] border border-edge bg-white p-4">
                    <div className="flex items-start justify-between gap-2"><p className="font-semibold text-deep">{p.community}</p><StatusBadge status={d.status} /></div>
                    <p className="text-sm text-deep-2">{d.termin}</p>
                    <div className="mt-3 flex items-center justify-between gap-2"><p className="num font-display text-xl font-bold text-deep">{idrShort(d.amount)}</p>{action(d)}</div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CrossFade>
      <ReleaseModal d={target} onClose={() => setTarget(null)} onDone={(id) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status: "dicairkan", date: new Date().toISOString() } : r)))} />
    </>
  );
}
