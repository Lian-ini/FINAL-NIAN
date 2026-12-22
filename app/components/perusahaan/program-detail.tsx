"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BadgeCheck, Camera, MapPin, MessageSquare, Send, ShieldCheck, Users } from "lucide-react";
import { PROGRAM_STAGES } from "@/lib/domain/labels";
import type { ActivityView, Program } from "@/lib/domain/types";
import { dateTime, idr, idrShort, relTime } from "@/lib/format";
import { Illustrative, StatusBadge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardHead } from "../ui/card";
import { DemoMap } from "../ui/demo-map";
import { ProgressBar, Stepper } from "../ui/progress";
import { EmptyState } from "../ui/states";
import { Term, TERMIN_TIP } from "../ui/tabs";
import { SectorPhoto, SectorTag } from "../domain/sector";
import { useToast } from "../ui/toast";

const RAB = [["Bibit & material", 0.4], ["Upah lokal", 0.3], ["Logistik", 0.15], ["Monitoring", 0.1], ["Administrasi", 0.05]] as const;

type Msg = { id: number; who: string; role: string; text: string; at: string; mine?: boolean };

export function ProgramDetail({ program: p, activities: acts }: { program: Program; activities: ActivityView[] }) {
  const toast = useToast();
  const photos = acts.flatMap((a) => a.photos.map((src) => ({ src, a })));
  const reports = acts.filter((a) => a.verifier);
  const ratio = p.spent / p.budget;
  const chart = RAB.map(([k, share], i) => ({ kategori: k, Anggaran: Math.round(p.budget * share), Realisasi: Math.round(p.budget * share * ratio * [1.08, 0.96, 1.1, 0.7, 0.9][i]!) }));
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, who: p.leader, role: p.community, text: "Penanaman blok B selesai hari ini. Foto sudah kami unggah lewat WhatsApp.", at: p.lastActivityAt },
    { id: 2, who: "Rizky Pratama", role: "Verifikator lapangan", text: "Terima kasih, Bu. Saya jadwalkan kunjungan besok pagi pukul 08.00.", at: "2026-12-21T09:10:00+07:00" },
  ]);
  const [draft, setDraft] = useState("");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {/* Header program */}
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-0 md:grid-cols-[320px_minmax(0,1fr)]">
          <SectorPhoto sector={p.sector} src={p.photo} alt={p.title} sizes="320px" className="aspect-[16/10] md:aspect-auto md:h-full" />
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2"><StatusBadge status={p.status} /><SectorTag sector={p.sector} /></div>
            <p className="mt-3 flex items-center gap-1.5 text-deep-2"><Users className="size-4 text-leaf" aria-hidden /> {p.community} · Ketua {p.leader}</p>
            <p className="mt-1 flex items-center gap-1.5 text-deep-2"><MapPin className="size-4 text-leaf" aria-hidden /> {p.village}, {p.regency}, {p.province}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[["Anggaran", idrShort(p.budget)], ["Tersalurkan", idrShort(p.disbursed)], ["Terpakai", idrShort(p.spent)], ["Bibit", p.seedlings.toLocaleString("id-ID")]].map(([k, v]) => (
                <div key={k}><dt className="text-xs text-mute">{k}</dt><dd className="num font-display text-xl font-bold text-deep">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-5 flex items-center gap-3"><ProgressBar value={p.progress} size="lg" label="Progres program" /><span className="num font-display text-lg font-bold text-leaf">{p.progress}%</span></div>
          </div>
        </div>
      </Card>

      {/* Stepper milestone */}
      <Card as="section" className="p-5 sm:p-6">
        <CardHead title="Tahapan program" hint="Apa yang sudah terjadi, apa berikutnya, siapa yang bertanggung jawab" />
        <div className="mt-6"><Stepper steps={PROGRAM_STAGES} current={p.stage} issueAt={p.status === "perlu-perhatian" ? p.stage : undefined} /></div>
        <p className="mt-5 rounded-2xl bg-tint p-4 text-sm text-deep">
          <strong>Berikutnya:</strong>{" "}
          {p.stage === 3 ? <>verifikator memeriksa penanaman, lalu <Term tip={TERMIN_TIP}>Termin</Term> 2 siap Anda setujui.</> : p.stage === 4 ? "Termin 2 berjalan. Laporan akhir dijadwalkan 3 bulan lagi." : p.stage === 1 ? "Tim Anda menyetujui pencairan Termin 1 (Approver)." : p.stage === 2 ? "Komunitas melaporkan kegiatan Termin 1 untuk diverifikasi." : "Program selesai."}
        </p>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Anggaran vs realisasi" hint={`${Math.round(ratio * 100)}% anggaran terpakai`} action={<Illustrative />} />
          <div className="mt-4 h-72" role="img" aria-label="Grafik batang anggaran dibandingkan realisasi per kategori">
            <ResponsiveContainer>
              <BarChart data={chart} margin={{ left: 0, right: 8, top: 8 }} barGap={4}>
                <CartesianGrid vertical={false} stroke="#E5EFE8" />
                <XAxis dataKey="kategori" tick={{ fontSize: 11, fill: "#5D7268" }} tickLine={false} axisLine={false} interval={0} />
                <YAxis tickFormatter={(v: number) => idrShort(v).replace("Rp ", "")} tick={{ fontSize: 11, fill: "#5D7268" }} tickLine={false} axisLine={false} width={52} />
                <Tooltip formatter={(v) => idr(Number(v))} cursor={{ fill: "#F3FAF5" }} contentStyle={{ borderRadius: 12, border: "1px solid #E5EFE8" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Anggaran" fill="#DCFCE7" stroke="#16A34A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Realisasi" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Bukti foto & geotag" hint={`${photos.length} foto dari ${acts.length} kegiatan`} icon={Camera} />
          {photos.length === 0 ? (
            <div className="mt-4"><EmptyState compact icon={Camera} title="Belum ada foto bukti" text="Foto akan muncul setelah komunitas melapor kegiatan." /></div>
          ) : (
            <>
              <ul className="mt-4 grid grid-cols-3 gap-2">
                {photos.slice(0, 6).map(({ src, a }, i) => (
                  <li key={src + i}><Link href={`/perusahaan/kegiatan/${a.id}`} className="block overflow-hidden rounded-xl"><SectorPhoto sector={p.sector} src={src} alt={a.title} sizes="160px" className="aspect-square transition hover:scale-105" /></Link></li>
                ))}
              </ul>
              <div className="mt-3"><DemoMap points={acts.map((a) => ({ id: a.id, lat: a.lat, lng: a.lng, label: a.title, tone: a.status === "terverifikasi" ? "ok" : a.status === "perlu-perbaikan" ? "bad" : "warn" }))} className="h-44" initialZoom={13} radius={{ lat: p.lat, lng: p.lng, meters: 500 }} /></div>
            </>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Laporan verifikator" icon={ShieldCheck} />
          {reports.length === 0 ? <div className="mt-4"><EmptyState compact icon={ShieldCheck} title="Belum ada kunjungan" text="Verifikator dijadwalkan setelah laporan pertama masuk." /></div> : (
            <ul className="mt-4 grid gap-3">
              {reports.map((a) => (
                <li key={a.id} className="rounded-2xl border border-edge p-4">
                  <div className="flex items-center justify-between gap-2"><p className="font-semibold text-deep">{a.verifier}</p><StatusBadge status={a.status} /></div>
                  <p className="mt-1 text-sm text-deep-2">{a.title}</p>
                  {a.note && <p className="mt-1 text-sm text-bad">{a.note}</p>}
                  <p className="mt-2 flex items-center gap-1 text-xs text-mute"><BadgeCheck className="size-3.5 text-leaf" aria-hidden /> {a.verifiedAt && dateTime(a.verifiedAt)} · <Link className="font-semibold text-leaf-dark hover:underline" href={`/perusahaan/kegiatan/${a.id}`}>Lihat jejak audit</Link></p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card as="section" className="flex flex-col p-5 sm:p-6">
          <CardHead title="Diskusi" hint="Perusahaan, komunitas, dan verifikator" icon={MessageSquare} />
          <ol className="mt-4 grid flex-1 content-start gap-3" aria-live="polite">
            <AnimatePresence initial={false}>
              {msgs.map((m) => (
                <motion.li key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`max-w-[85%] rounded-2xl p-3 ${m.mine ? "ml-auto rounded-tr-sm bg-mint" : "rounded-tl-sm bg-tint"}`}>
                  <p className="text-xs font-semibold text-deep">{m.who} <span className="font-normal text-mute">· {m.role}</span></p>
                  <p className="mt-1 text-sm text-deep">{m.text}</p>
                  <p className="mt-1 text-right text-[11px] text-mute">{m.mine ? "baru saja" : relTime(m.at)}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              // Pembaruan optimistis. TODO(backend): simpan ke DealMessage / thread program.
              setMsgs((xs) => [...xs, { id: Date.now(), who: "Dewi Lestari", role: "Tim CSR", text: draft.trim(), at: "", mine: true }]);
              setDraft("");
              toast({ title: "Pesan terkirim", body: `${p.leader} akan menerima notifikasi WhatsApp.` });
            }}
          >
            <label htmlFor="pesan" className="sr-only">Tulis pesan</label>
            <input id="pesan" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tulis pesan untuk komunitas…" className="h-12 flex-1 rounded-full border border-edge px-4 text-sm outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/15" />
            <Button type="submit" aria-label="Kirim pesan" disabled={!draft.trim()} className="!px-4"><Send className="size-5" aria-hidden /></Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
