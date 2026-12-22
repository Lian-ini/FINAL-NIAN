"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fundProposal } from "@/actions/platform";
import { motion } from "motion/react";
import { Bookmark, BookmarkCheck, Check, HandCoins, MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import type { Candidate } from "@/lib/domain/types";
import { idr, idrShort, parseRupiah, maskRupiah } from "@/lib/format";
import { Badge, Illustrative } from "../ui/badge";
import { Button } from "../ui/button";
import { Field, RupiahInput, Select } from "../ui/inputs";
import { Modal } from "../ui/overlay";
import { Term, TERMIN_TIP } from "../ui/tabs";
import { useToast } from "../ui/toast";
import { SectorPhoto, SectorTag } from "../domain/sector";

function ScoreRing({ score }: { score: number }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-16 shrink-0 place-items-center" role="img" aria-label={`${score}% cocok`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#DCFCE7" strokeWidth="6" />
        <motion.circle cx="32" cy="32" r={r} fill="none" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c * (1 - score / 100) }} viewport={{ once: true }} transition={{ duration: 1, ease: "easeOut" }} />
      </svg>
      <span className="num font-display text-lg font-bold text-deep">{score}<span className="text-xs">%</span></span>
    </div>
  );
}

function FundModal({ c, onClose }: { c: Candidate | null; onClose: () => void }) {
  const toast = useToast();
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const [error, setError] = useState<string | null>(null);
  const [terms, setTerms] = useState<2 | 3>(3);
  if (!c) return <Modal open={false} onClose={onClose} title="" />;
  const value = parseRupiah(amount || maskRupiah(String(c.need)));
  const err = value > c.need ? `Melebihi kebutuhan program (${idrShort(c.need)})` : value < 10_000_000 ? "Minimal Rp 10.000.000" : undefined;
  return (
    <Modal
      open={!!c}
      onClose={onClose}
      title={`Danai ${c.title}`}
      description={`${c.community} · ${c.location}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button state={state} disabled={!!err} onClick={async () => {
          if (!c) return;
          setError(null); setState("loading");
          const res = await fundProposal({ proposalId: c.id, amount: value, terms });
          if (!res.success) { setState("idle"); setError(res.error); return; }
          setState("success");
          await new Promise((r) => setTimeout(r, 400));
          onClose(); setState("idle"); setAmount("");
          router.refresh();
          toast({ title: "Komitmen pendanaan terkirim 🌱", body: `${idr(value)} untuk ${c.community}. Dana masuk escrow dan cair per termin.`, leaves: true });
        }}>Kirim komitmen</Button>
      </>}
    >
      <div className="grid gap-4">
        <Field label="Nominal pendanaan" error={err} hint={`Kebutuhan program ${idr(c.need)}`}>
          {(a) => <RupiahInput {...a} value={amount || maskRupiah(String(c.need))} onChange={setAmount} error={err} />}
        </Field>
        <Field label="Skema pencairan">{(a) => <Select {...a} value={String(terms)} onChange={(e) => setTerms(e.target.value === "2" ? 2 : 3)}><option value="2">2 termin (60/40)</option><option value="3">3 termin (40/35/25)</option></Select>}</Field>
        {error && <p role="alert" className="rounded-2xl border border-bad/30 bg-bad-soft p-3 text-sm font-semibold text-bad">{error}</p>}
        <p className="rounded-2xl bg-tint p-3 text-sm text-deep-2">Dana disimpan di escrow dan baru cair per <Term tip={TERMIN_TIP}>termin</Term> setelah verifikator memeriksa lapangan.</p>
      </div>
    </Modal>
  );
}

export function Discover({ candidates }: { candidates: Candidate[] }) {
  const toast = useToast();
  const [saved, setSaved] = useState<string[]>([]);
  const [funding, setFunding] = useState<Candidate | null>(null);

  const toggleSave = (c: Candidate) => {
    const was = saved.includes(c.id);
    setSaved((s) => (was ? s.filter((x) => x !== c.id) : [...s, c.id]));
    toast({ tone: "info", title: was ? "Dihapus dari simpanan" : "Disimpan ke daftar pantau", action: { label: "Urungkan", onClick: () => setSaved((s) => (was ? [...s, c.id] : s.filter((x) => x !== c.id))) } });
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-leaf/25 bg-mint/50 p-4 text-sm text-deep">
        <Sparkles className="size-5 text-leaf" aria-hidden />
        Dicocokkan dengan fokus CSR Anda: <strong>Mangrove & Pesisir</strong>, <strong>Reforestasi</strong>, wilayah <strong>Jawa Tengah & NTB</strong>, rentang <strong>100–500 jt</strong>.
        <Illustrative className="ml-auto" />
      </div>
      <ul className="grid gap-5 lg:grid-cols-2">
        {candidates.map((c, i) => {
          const isSaved = saved.includes(c.id);
          return (
            <motion.li key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="flex flex-col overflow-hidden rounded-[20px] border border-edge bg-white shadow-card">
              <div className="flex gap-4 p-5">
                <SectorPhoto sector={c.sector} src={c.photo} alt="" sizes="112px" className="size-28 shrink-0 rounded-2xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <SectorTag sector={c.sector} />
                      <h3 className="mt-2 font-display text-lg font-bold leading-snug text-deep">{c.title}</h3>
                    </div>
                    <ScoreRing score={c.score} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-leaf-dark">{c.score}% cocok dengan fokus CSR Anda</p>
                </div>
              </div>
              <div className="border-t border-edge px-5 py-4">
                <p className="text-sm text-deep-2">{c.summary}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[.14em] text-mute">Kenapa cocok</p>
                <ul className="mt-2 grid gap-1.5">
                  {c.reasons.map((r) => <li key={r} className="flex items-start gap-2 text-sm text-deep"><Check className="mt-0.5 size-4 shrink-0 text-leaf" strokeWidth={3} aria-hidden /> {r}</li>)}
                </ul>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-deep-2">
                  <span className="flex items-center gap-1"><MapPin className="size-4 text-leaf" aria-hidden /> {c.location}</span>
                  <span className="flex items-center gap-1"><Users className="size-4 text-leaf" aria-hidden /> {c.members} anggota · sejak {c.since}</span>
                  {c.legal ? <Badge tone="ok">Berbadan hukum</Badge> : <Badge tone="info" icon={ShieldCheck}>Lewat mitra pendamping</Badge>}
                </div>
              </div>
              <div className="mt-auto flex items-center gap-2 border-t border-edge bg-tint/50 px-5 py-3">
                <p className="num mr-auto text-sm text-mute">Butuh <strong className="font-display text-base text-deep">{idrShort(c.need)}</strong></p>
                <Button variant="outline" size="sm" onClick={() => toggleSave(c)} aria-pressed={isSaved}>
                  {isSaved ? <BookmarkCheck className="size-4 text-leaf" aria-hidden /> : <Bookmark className="size-4" aria-hidden />} {isSaved ? "Tersimpan" : "Simpan"}
                </Button>
                <Button size="sm" onClick={() => setFunding(c)}><HandCoins className="size-4" aria-hidden /> Danai</Button>
              </div>
            </motion.li>
          );
        })}
      </ul>
      <FundModal c={funding} onClose={() => setFunding(null)} />
    </>
  );
}
