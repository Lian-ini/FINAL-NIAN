"use client";

import { useRouter } from "next/navigation";
import { assignVerifier } from "@/actions/workspace";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Clock, MapPin, Send, Sparkles } from "lucide-react";
import { PRIORITY } from "@/lib/domain/labels";
import { rankVerifiers } from "@/lib/domain/rules";
import type { Assignment, OpenCheckView, Verifier } from "@/lib/domain/types";
import { dateTime, relTime } from "@/lib/format";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { EmptyState } from "../ui/states";
import { useToast } from "../ui/toast";

type Props = { openChecks: OpenCheckView[]; assignments: Assignment[]; verifiers: Verifier[] };

export function Assignments({ openChecks, assignments, verifiers }: Props) {
  const toast = useToast();
  const [open, setOpen] = useState(openChecks);
  const [done, setDone] = useState(assignments);
  const [pick, setPick] = useState<Record<string, string>>({});

  const router = useRouter();

  const assign = async (a: OpenCheckView) => {
    const chosen = pick[a.id] ?? rankVerifiers(a, verifiers)[0]?.v.id;
    const v = verifiers.find((x) => x.id === chosen)!;
    if (!v) return;
    const res = await assignVerifier({ reportId: a.id, verifierId: v.id });
    if (!res.success) { toast({ tone: "info", title: "Gagal menugaskan", body: res.error }); return; }
    setOpen((xs) => xs.filter((x) => x.id !== a.id));
    setDone((xs) => [{ id: a.id, title: a.title, program: a.program, verifier: v.name }, ...xs]);
    router.refresh();
    const undo = async () => {
      if (!(await assignVerifier({ reportId: a.id, verifierId: null })).success) return;
      setOpen((xs) => [a, ...xs]); setDone((xs) => xs.filter((x) => x.id !== a.id)); router.refresh();
    };
    toast({ title: `Ditugaskan ke ${v.name}`, body: "Tugas muncul di dashboard verifikator.", action: { label: "Urungkan", onClick: () => void undo() } });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section aria-labelledby="belum">
        <h2 id="belum" className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-deep">Belum ditugaskan <Badge tone="warn" icon={false}>{open.length}</Badge></h2>
        {open.length === 0 ? <EmptyState icon={CheckCircle2} title="Semua laporan sudah punya verifikator" text="Laporan baru yang perlu diperiksa akan muncul di sini." /> : (
          <ul className="grid gap-3">
            <AnimatePresence initial={false}>
              {open.map((a) => {
                const p = a.program;
                const ranked = rankVerifiers(a, verifiers);
                const sel = pick[a.id] ?? ranked[0]?.v.id;
                return (
                  <motion.li key={a.id} layout exit={{ opacity: 0, x: 40 }} className="rounded-[20px] border border-edge bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2"><Badge tone={PRIORITY[a.priority].tone} icon={false}>{PRIORITY[a.priority].label}</Badge><span className="text-xs text-mute">dilaporkan {relTime(a.reported)}</span></div>
                    <p className="mt-2 font-semibold text-deep">{a.title}</p>
                    <p className="flex items-center gap-1.5 text-sm text-deep-2"><MapPin className="size-4 text-leaf" aria-hidden /> {p.community} · {p.regency}</p>
                    <fieldset className="mt-4">
                      <legend className="mb-2 text-sm font-semibold text-deep">Pilih verifikator</legend>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {ranked.map(({ v, km, fit }, i) => (
                          <label key={v.id} className={`flex cursor-pointer flex-col gap-0.5 rounded-2xl border-2 p-3 text-sm transition ${sel === v.id ? "border-leaf bg-mint/50" : "border-edge hover:border-leaf/40"}`}>
                            <input type="radio" name={`v-${a.id}`} value={v.id} checked={sel === v.id} onChange={() => setPick((x) => ({ ...x, [a.id]: v.id }))} className="sr-only" />
                            <span className="font-semibold text-deep">{v.name}</span>
                            <span className="num text-xs text-deep-2">{Math.round(km).toLocaleString("id-ID")} km · {v.load} tugas aktif</span>
                            <span className="text-xs text-mute">{fit ? `Ahli ${a.skill}` : "Keahlian lain"}</span>
                            {i === 0 && <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full bg-leaf px-2 py-0.5 text-[11px] font-semibold text-white"><Sparkles className="size-3" aria-hidden /> Disarankan</span>}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="mt-4 flex justify-end"><Button disabled={!ranked.length} onClick={() => void assign(a)}><Send className="size-4" aria-hidden /> Tugaskan</Button></div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <section aria-labelledby="sudah">
        <h2 id="sudah" className="mb-3 font-display text-lg font-bold text-deep">Sudah ditugaskan</h2>
        <Card className="divide-y divide-edge">
          {done.map((t) => {
            const p = t.program;
            return (
              <div key={t.id} className="p-4">
                <p className="text-sm font-semibold text-deep">{t.title}</p>
                <p className="text-xs text-deep-2">{p.community} · {p.regency}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-mute"><CheckCircle2 className="size-3.5 text-leaf" aria-hidden /> {t.verifier}{t.deadline && <><Clock className="ml-1 size-3.5" aria-hidden /> tenggat {dateTime(t.deadline)}</>}</p>
              </div>
            );
          })}
        </Card>
      </section>
    </div>
  );
}
