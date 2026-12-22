"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Role } from "@prisma/client";
import { ClimateCategory, VerificationTier } from "@prisma/client";
import { area as turfArea } from "@turf/turf";
import type { Polygon } from "geojson";
import {
  saveMandate, saveOperationalSite, saveProposal, publishProposal, openDealRoom,
  requestDisbursement, reviewDisbursement, uploadFieldUpdate, uploadVerificationDocument,
  verifyFieldUpdate, updateProposalDraft, removeProposal, deleteOperationalSite,
  setMandateStatus, type ActionResult,
} from "@/actions/platform";
import { calculateImpact } from "@/lib/carbon-calculator";
import { polishProposalText, scoreProposalText } from "@/lib/ai-polisher";

type RabRow = { category: string; itemName: string; quantity: number; unit: string; unitPrice: number };
type MilestoneCard = { id: string; title: string; status: string; amount: string; percentage: number; deliverables: string };
type ProposalCard = {
  id: string; title: string; summary: string; category: string; climateCategory: string; sdgTargets: string[];
  status: string; budget: string; fundedAmount: string; co2: number; treeOrUnitCount: number;
  durationMonths: number; areaHectares: number; polygonGeoJson: string; rabItems: RabRow[];
  milestones: MilestoneCard[];
  matches: { score: number; reason: string; proposalTitle: string; proposalId: string; organization: string; mandateId: string }[];
};
type MandateCard = {
  id: string; title: string; category: ClimateCategory; status: string; sdgTargets: string[];
  minBudget: string; maxBudget: string; targetCo2Ton: number; minCommunityTier: VerificationTier;
  matches: { proposalId: string; title: string; community: string; score: number; reason: string }[];
};
type SiteCard = { id: string; name: string; siteType: string; latitude: number; longitude: number; ring1RadiusKm: number; ring2RadiusKm: number };
type DisbursementCard = { id: string; proposal: string; milestone: string; amount: string; status: string };
type FieldUpdateCard = { id: string; proposalId: string; proposal: string; caption: string; mediaUrl: string; capturedAt: string; distance: number; status: string };
type DealCard = { id: string; status: string; proposal: string; counterpart: string; amount: string };
type Props = { role: Role; documentCount: number; deals: DealCard[]; fieldUpdates: FieldUpdateCard[]; proposals: ProposalCard[]; mandates: MandateCard[]; sites: SiteCard[]; disbursements: DisbursementCard[] };

const inputClass = "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-neon";
const labelClass = "grid gap-1.5 text-xs font-bold text-ink-2";
const idr = (value: string | number) => `Rp ${Number(value).toLocaleString("id-ID")}`;

const POLYGON_PRESETS: Record<string, { label: string; polygon: Polygon }> = {
  banyuasin: { label: "Pesisir Banyuasin, Sumsel", polygon: { type: "Polygon", coordinates: [[[104.7825, -2.4372], [104.7875, -2.4372], [104.7875, -2.4328], [104.7825, -2.4328], [104.7825, -2.4372]]] } },
  palembang: { label: "Palembang, Sumsel", polygon: { type: "Polygon", coordinates: [[[104.7325, -2.4672], [104.7375, -2.4672], [104.7375, -2.4628], [104.7325, -2.4628], [104.7325, -2.4672]]] } },
  gresik: { label: "Pesisir Gresik, Jatim", polygon: { type: "Polygon", coordinates: [[[112.6226, -7.1772], [112.6274, -7.1772], [112.6274, -7.1728], [112.6226, -7.1728], [112.6226, -7.1772]]] } },
};

export function Workspace({ role, documentCount, deals, fieldUpdates, proposals, mandates, sites, disbursements }: Props) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [editingMandate, setEditingMandate] = useState<MandateCard | null>(null);
  const [editingSite, setEditingSite] = useState<SiteCard | null>(null);
  const [editingProposal, setEditingProposal] = useState<ProposalCard | null>(null);
  const company = role === "COMPANY_PIC";
  const community = role === "COMMUNITY_ADMIN";

  async function run<T>(action: Promise<ActionResult<T>>): Promise<boolean> {
    setPending(true);
    const response = await action;
    setPending(false);
    setNotice(response.success ? "Perubahan berhasil disimpan." : response.error);
    if (response.success) router.refresh();
    return response.success;
  }

  return (
    <>
      {notice && <p role="status" className="mt-6 rounded-xl bg-neon/10 p-3 text-sm text-ink-2">{notice}</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {company && (
          <MandateForm
            key={editingMandate?.id ?? "mandate-new"}
            mandate={editingMandate}
            pending={pending}
            onCancel={() => setEditingMandate(null)}
            run={async (promise) => { const ok = await run(promise); if (ok) setEditingMandate(null); return ok; }}
          />
        )}

        {company && (
          <SiteForm
            key={editingSite?.id ?? "site-new"}
            site={editingSite}
            pending={pending}
            onCancel={() => setEditingSite(null)}
            run={async (promise) => { const ok = await run(promise); if (ok) setEditingSite(null); return ok; }}
          />
        )}

        {company && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel lg:col-span-2">
            <h2 className="text-lg font-bold text-ink">Mandat ESG & situs operasional saya</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {mandates.map((mandate) => (
                <article key={mandate.id} className="rounded-xl border border-line p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold">{mandate.title}</p>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-extrabold ${mandate.status === "ACTIVE" ? "bg-neon/10 text-ink-2" : "bg-surface-2 text-amber-700"}`}>{mandate.status}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-muted">
                    {mandate.category.replaceAll("_", " ")} · {mandate.sdgTargets.join(", ")}<br />
                    Ticket {idr(mandate.minBudget)} – {idr(mandate.maxBudget)} · target {mandate.targetCo2Ton} ton CO₂e · tier min. {mandate.minCommunityTier.replaceAll("_", " ")}
                  </p>
                  <p className="mt-2 text-[11px] font-bold text-neon">{mandate.matches.length} proposal termatch</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => setEditingMandate(mandate)} className="rounded-lg border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-3 py-1.5 text-xs font-bold text-neon">Edit mandat</button>
                    {mandate.status === "ACTIVE" ? (
                      <button disabled={pending} onClick={() => void run(setMandateStatus({ id: mandate.id, status: "PAUSED" }))} className="rounded-lg bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-700 disabled:opacity-60">Arsipkan / pause</button>
                    ) : (
                      <button disabled={pending} onClick={() => void run(setMandateStatus({ id: mandate.id, status: "ACTIVE" }))} className="rounded-lg bg-neon px-3 py-1.5 text-xs font-bold text-on-accent disabled:opacity-60">Aktifkan kembali</button>
                    )}
                  </div>
                </article>
              ))}
              {!mandates.length && <p className="text-sm text-muted">Belum ada mandat. Buat mandat ESG pertama Anda di form sebelah.</p>}
            </div>
            {!!sites.length && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Situs operasional (Ring 1 / Ring 2)</p>
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {sites.map((site) => (
                    <div key={site.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
                      <p className="text-xs"><strong>{site.name}</strong> · {site.siteType}<br /><span className="text-muted">{site.latitude}, {site.longitude} · Ring 1 {site.ring1RadiusKm} km · Ring 2 {site.ring2RadiusKm} km</span></p>
                      <span className="flex shrink-0 gap-1.5">
                        <button onClick={() => setEditingSite(site)} className="rounded-lg bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink shadow-sm">Edit</button>
                        <button disabled={pending} onClick={() => { if (window.confirm(`Hapus situs "${site.name}"? Skor matching akan dihitung ulang.`)) void run(deleteOperationalSite(site.id)); }} className="rounded-lg bg-red-500/10 px-2.5 py-1.5 text-[11px] font-bold text-red-700 disabled:opacity-60">Hapus</button>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {(community || company) && <DocumentUploader documentCount={documentCount} run={run} />}

        {community && (
          <ProposalBuilder
            key={editingProposal?.id ?? "proposal-new"}
            editProposal={editingProposal}
            pending={pending}
            run={async (promise) => { const ok = await run(promise); if (ok) setEditingProposal(null); return ok; }}
          />
        )}

        {community && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
            <h2 className="text-lg font-bold text-ink">Ajukan termin pencairan</h2>
            <form className="mt-5 grid gap-3" action={(form) => void run(requestDisbursement({ milestoneId: form.get("milestone"), actualExpense: form.get("amount"), receiptUrls: String(form.get("receipts")).split("\n").filter(Boolean), fieldUpdateIds: form.getAll("fieldUpdates") }))}>
              <label className={labelClass}>Termin siap klaim
                <select name="milestone" required className={inputClass}>
                  {proposals.flatMap((proposal) => proposal.milestones.filter((m) => m.status === "READY_FOR_CLAIM").map((m) => <option key={m.id} value={m.id}>{proposal.title} · {m.title} · maks. {idr(m.amount)}</option>))}
                </select>
              </label>
              <label className={labelClass}>Nominal pengeluaran<input name="amount" type="number" min="1" required className={inputClass} /></label>
              <label className={labelClass}>URL kuitansi (satu URL per baris)<textarea name="receipts" required rows={3} className={inputClass} /></label>
              <label className={labelClass}>Bukti lapangan terverifikasi
                <select name="fieldUpdates" multiple required className={`${inputClass} min-h-24`}>
                  {fieldUpdates.map((update) => <option key={update.id} value={update.id}>{update.proposal} · {update.caption} · {new Date(update.capturedAt).toLocaleDateString("id-ID")}</option>)}
                </select>
                <span className="font-normal text-muted">Pilih satu atau lebih bukti GPS yang sudah diverifikasi petugas.</span>
              </label>
              <button className="rounded-xl bg-neon px-4 py-3 text-sm font-bold text-on-accent">Ajukan review</button>
            </form>
          </section>
        )}

        {community && <FieldUploader proposals={proposals} run={run} />}

        {(role === "FIELD_VERIFIER" || company) && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
            <h2 className="text-lg font-bold text-ink">Review pencairan</h2>
            <div className="mt-4 grid gap-3">
              {disbursements.filter((x) => x.status === "PENDING_REVIEW").map((x) => (
                <article key={x.id} className="rounded-xl border border-line p-4">
                  <p className="text-sm font-bold">{x.proposal} · {x.milestone}</p>
                  <p className="mt-1 text-xs text-muted">{idr(x.amount)}</p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => void run(reviewDisbursement({ id: x.id, status: "APPROVED", verifierNotes: "Bukti dan deliverable disetujui." }))} className="rounded-lg bg-neon px-3 py-2 text-xs font-bold text-on-accent">Setujui</button>
                    <button onClick={() => void run(reviewDisbursement({ id: x.id, status: "REJECTED_REVISION", verifierNotes: "Mohon lengkapi bukti pendukung." }))} className="rounded-lg bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-700">Minta revisi</button>
                  </div>
                </article>
              ))}
              {!disbursements.some((x) => x.status === "PENDING_REVIEW") && <p className="text-sm text-muted">Tidak ada pengajuan menunggu review.</p>}
            </div>
          </section>
        )}

        {role === "FIELD_VERIFIER" && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
            <h2 className="text-lg font-bold text-ink">Verifikasi bukti lapangan</h2>
            <div className="mt-4 grid gap-3">
              {fieldUpdates.map((update) => (
                <article key={update.id} className="rounded-xl border border-line p-4">
                  <a href={update.mediaUrl} target="_blank" rel="noreferrer" className="font-bold text-neon">{update.proposal} · Lihat foto ↗</a>
                  <p className="mt-2 text-sm">{update.caption}</p>
                  <p className="mt-1 text-xs text-muted">{new Date(update.capturedAt).toLocaleString("id-ID")} · GPS {update.distance.toFixed(0)} m dari poligon</p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => void run(verifyFieldUpdate({ id: update.id, status: "VERIFIED" }))} className="rounded-lg bg-neon px-3 py-2 text-xs font-bold text-on-accent">Validasi bukti</button>
                    <button onClick={() => void run(verifyFieldUpdate({ id: update.id, status: "REJECTED" }))} className="rounded-lg bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-700">Tolak</button>
                  </div>
                </article>
              ))}
              {!fieldUpdates.length && <p className="text-sm text-muted">Tidak ada bukti GPS yang menunggu verifikasi.</p>}
            </div>
          </section>
        )}

        {community && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel lg:col-span-2">
            <h2 className="text-lg font-bold text-ink">Proposal & progres pendanaan</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {proposals.map((proposal) => {
                const fundedPct = proposal.budget ? Math.min(100, Math.round((Number(proposal.fundedAmount) / Number(proposal.budget)) * 100)) : 0;
                return (
                  <article key={proposal.id} className="rounded-xl border border-line p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold">{proposal.title}</p>
                        <p className="mt-1 text-xs text-muted">{proposal.status} · {idr(proposal.budget)} · {proposal.co2} ton CO₂e</p>
                      </div>
                      <span className="flex shrink-0 gap-1.5">
                        {proposal.status === "DRAFT" && <button onClick={() => setEditingProposal(proposal)} className="rounded-lg border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-3 py-1.5 text-xs font-bold text-neon">Edit draft</button>}
                        {proposal.status === "DRAFT" && <button disabled={pending} onClick={() => void run(publishProposal(proposal.id))} className="rounded-lg bg-neon px-3 py-1.5 text-xs font-bold text-on-accent disabled:opacity-60">Terbitkan</button>}
                        {(proposal.status === "DRAFT" || proposal.status === "PUBLISHED") && (
                          <button disabled={pending} onClick={() => { if (window.confirm(proposal.status === "DRAFT" ? "Hapus draft proposal ini?" : "Tarik proposal dari publikasi? Proposal tanpa komitmen dana saja yang dapat ditarik.")) void run(removeProposal(proposal.id)); }} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-700 disabled:opacity-60">
                            {proposal.status === "DRAFT" ? "Hapus" : "Tarik"}
                          </button>
                        )}
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-[10px] font-bold text-muted"><span>Terkomitmen {idr(proposal.fundedAmount)}</span><span>{fundedPct}%</span></div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-neon transition-all" style={{ width: `${fundedPct}%` }} /></div>
                    </div>
                    {proposal.matches.map((match, i) => <p key={i} className="mt-3 rounded-lg bg-surface-2 p-3 text-xs"><strong>{match.score}% cocok</strong> · {match.reason}</p>)}
                  </article>
                );
              })}
              {!proposals.length && <p className="text-sm text-muted">Belum ada proposal. Gunakan builder di sebelah.</p>}
            </div>
          </section>
        )}

        {(company || community) && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
            <h2 className="text-lg font-bold text-ink">Deal Room</h2>
            <div className="mt-4 grid gap-3">
              {deals.map((deal) => (
                <Link key={deal.id} href={`/deals/${deal.id}`} className="rounded-xl border border-line p-4 transition hover:border-neon/40">
                  <div className="flex items-center justify-between gap-2"><p className="font-bold">{deal.proposal}</p><span className="rounded-full bg-neon/10 px-2 py-1 text-[10px] font-bold">{deal.status}</span></div>
                  <p className="mt-1 text-xs text-muted">{deal.counterpart}{deal.status === "COMMITTED" ? ` · Komitmen ${idr(deal.amount)}` : ""}</p>
                  <p className="mt-3 text-xs font-bold text-neon">Buka ruang diskusi →</p>
                </Link>
              ))}
              {!deals.length && <p className="text-sm text-muted">Belum ada Deal Room.</p>}
            </div>
          </section>
        )}

        {company && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
            <h2 className="text-lg font-bold text-ink">Rekomendasi proposal (Top Match)</h2>
            <div className="mt-4 grid gap-4">
              {mandates.map((mandate) => (
                <div key={mandate.id}>
                  <p className="font-bold">{mandate.title} <span className="text-xs font-semibold text-muted">· {mandate.status}</span></p>
                  {mandate.matches.map((match) => (
                    <article key={match.proposalId} className="mt-2 rounded-xl bg-surface-2 p-4">
                      <div className="flex items-center justify-between"><p className="text-sm font-bold">{match.title}</p><span className="rounded-full bg-neon/10 px-2 py-1 text-xs font-bold text-neon">{match.score}%</span></div>
                      <p className="mt-1 text-xs text-muted">{match.community} · {match.reason}</p>
                      <form className="mt-3 flex gap-2" action={(form) => void run(openDealRoom({ mandateId: mandate.id, proposalId: match.proposalId, message: form.get("message") }))}>
                        <input name="message" defaultValue="Kami tertarik membahas proposal ini." className={`${inputClass} flex-1`} />
                        <button className="shrink-0 rounded-lg border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-3 py-2 text-xs font-bold text-neon">Request Pitch / Buka Deal Room</button>
                      </form>
                    </article>
                  ))}
                  {!mandate.matches.length && <p className="mt-2 text-xs text-muted">Belum ada proposal cocok untuk mandat ini.</p>}
                </div>
              ))}
              {!mandates.length && <p className="text-sm text-muted">Buat mandat ESG untuk menerima rekomendasi.</p>}
            </div>
            <Link href="/corporate/reports" className="mt-5 inline-block rounded-xl border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-4 py-2.5 text-xs font-bold text-neon">Buka Laporan ESG & Widget →</Link>
          </section>
        )}
      </div>
    </>
  );
}

type RunFn = <T>(action: Promise<ActionResult<T>>) => Promise<boolean>;

function MandateForm({ mandate, pending, onCancel, run }: { mandate: MandateCard | null; pending: boolean; onCancel: () => void; run: RunFn }) {
  const [title, setTitle] = useState(mandate?.title ?? "");
  const [category, setCategory] = useState<string>(mandate?.category ?? ClimateCategory.MANGROVE_BLUE_CARBON);
  const [tier, setTier] = useState<string>(mandate?.minCommunityTier ?? VerificationTier.TIER_1_GRASSROOTS);
  const [sdgs, setSdgs] = useState(mandate?.sdgTargets.join(", ") ?? "SDG 13, SDG 14");
  const [minBudget, setMinBudget] = useState(mandate?.minBudget ?? "100000000");
  const [maxBudget, setMaxBudget] = useState(mandate?.maxBudget ?? "1000000000");
  const [co2, setCo2] = useState(String(mandate?.targetCo2Ton ?? 500));
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
      <h2 className="text-lg font-bold text-ink">{mandate ? "Edit mandat ESG" : "Mandat ESG baru"}</h2>
      <form
        className="mt-5 grid gap-3"
        action={() => void run(saveMandate({
          ...(mandate ? { id: mandate.id } : {}),
          title, climateCategory: category,
          sdgTargets: sdgs.split(",").map((x) => x.trim()).filter(Boolean),
          minBudget, maxBudget, targetCo2Ton: co2, minCommunityTier: tier,
        }))}
      >
        <label className={labelClass}>Nama mandat<input required minLength={4} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="Restorasi pesisir dan mangrove" /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>Kategori<select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>{Object.values(ClimateCategory).map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className={labelClass}>Tier komunitas minimum<select value={tier} onChange={(e) => setTier(e.target.value)} className={inputClass}>{Object.values(VerificationTier).map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        <label className={labelClass}>Target SDG, pisahkan koma<input required value={sdgs} onChange={(e) => setSdgs(e.target.value)} className={inputClass} /></label>
        <div className="grid grid-cols-3 gap-2">
          <label className={labelClass}>Budget min (Rp)<input type="number" required min="1" value={minBudget} onChange={(e) => setMinBudget(e.target.value)} className={inputClass} /></label>
          <label className={labelClass}>Budget max (Rp)<input type="number" required min="1" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} className={inputClass} /></label>
          <label className={labelClass}>Target CO₂ (ton)<input type="number" required min="1" value={co2} onChange={(e) => setCo2(e.target.value)} className={inputClass} /></label>
        </div>
        <div className="flex gap-2">
          <button disabled={pending} className="flex-1 rounded-xl bg-neon px-4 py-3 text-sm font-bold text-on-accent disabled:opacity-60">{mandate ? "Perbarui mandat" : "Simpan mandat"}</button>
          {mandate && <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-3 text-sm font-bold">Batal edit</button>}
        </div>
        <p className="text-[11px] text-muted">Menyimpan mandat otomatis menghitung ulang skor matching ke semua proposal terbit.</p>
      </form>
    </section>
  );
}

function SiteForm({ site, pending, onCancel, run }: { site: SiteCard | null; pending: boolean; onCancel: () => void; run: RunFn }) {
  const [name, setName] = useState(site?.name ?? "");
  const [type, setType] = useState(site?.siteType ?? "FACTORY");
  const [lat, setLat] = useState(site ? String(site.latitude) : "");
  const [lng, setLng] = useState(site ? String(site.longitude) : "");
  const [ring1, setRing1] = useState(String(site?.ring1RadiusKm ?? 10));
  const [ring2, setRing2] = useState(String(site?.ring2RadiusKm ?? 50));
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
      <h2 className="text-lg font-bold text-ink">{site ? "Edit lokasi operasional" : "Lokasi operasional"}</h2>
      <form
        className="mt-5 grid gap-3"
        action={() => void run(saveOperationalSite({ ...(site ? { id: site.id } : {}), name, siteType: type, latitude: lat, longitude: lng, ring1RadiusKm: ring1, ring2RadiusKm: ring2 }))}
      >
        <label className={labelClass}>Nama lokasi<input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Pabrik Gresik" /></label>
        <label className={labelClass}>Jenis<select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>{["FACTORY", "OFFICE", "MINING_CONCESSION", "BRANCH"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>Latitude<input type="number" step="any" required value={lat} onChange={(e) => setLat(e.target.value)} className={inputClass} /></label>
          <label className={labelClass}>Longitude<input type="number" step="any" required value={lng} onChange={(e) => setLng(e.target.value)} className={inputClass} /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>Radius Ring 1 (km)<input type="number" min="1" value={ring1} onChange={(e) => setRing1(e.target.value)} className={inputClass} /></label>
          <label className={labelClass}>Radius Ring 2 (km)<input type="number" min="1" value={ring2} onChange={(e) => setRing2(e.target.value)} className={inputClass} /></label>
        </div>
        <div className="flex gap-2">
          <button disabled={pending} className="flex-1 rounded-xl border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-4 py-3 text-sm font-bold text-neon disabled:opacity-60">{site ? "Perbarui lokasi" : "Simpan lokasi"}</button>
          {site && <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-3 text-sm font-bold">Batal edit</button>}
        </div>
        <p className="text-[11px] text-muted">Titik ini menjadi pusat hitung jarak (Ring 1/2) pada skor matching. Lihat juga <Link href="/map" className="font-bold text-neon">Peta Dampak</Link>.</p>
      </form>
    </section>
  );
}

function DocumentUploader({ documentCount, run }: { documentCount: number; run: RunFn }) {
  const [data, setData] = useState("");
  const [filename, setFilename] = useState("");
  const [mime, setMime] = useState<"application/pdf" | "image/jpeg" | "image/png">("application/pdf");
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
      <h2 className="text-lg font-bold text-ink">Dokumen KYB/KYC</h2>
      <p className="mt-1 text-xs text-muted">{documentCount} dokumen terdaftar. PDF/JPG/PNG maks. 12 MB. Tier 1: KTP ketua + surat domisili. Tier 2/Corp: legalitas lengkap (SK, NPWP, NIB, surat tugas PIC).</p>
      <form className="mt-4 grid gap-3" action={(form) => void run(uploadVerificationDocument({ docType: form.get("docType"), filename, mimeType: mime, fileBase64: data }))}>
        <label className="grid gap-1.5 text-xs font-bold">Jenis dokumen<select name="docType" className={inputClass}>{["KTP_KETUA", "SURAT_DOMISILI", "AKTA_SK", "NPWP", "NIB", "SURAT_TUGAS_PIC"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="grid gap-1.5 text-xs font-bold">Pilih file<input type="file" accept="application/pdf,image/jpeg,image/png" required className={inputClass} onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; setFilename(file.name); setMime(file.type as typeof mime); const reader = new FileReader(); reader.onload = () => setData(String(reader.result)); reader.readAsDataURL(file); }} /></label>
        <button disabled={!data} className="rounded-xl border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-4 py-3 text-sm font-bold text-neon disabled:opacity-50">Unggah untuk verifikasi</button>
      </form>
    </section>
  );
}

function FieldUploader({ proposals, run }: { proposals: ProposalCard[]; run: RunFn }) {
  const [image, setImage] = useState("");
  const [mime, setMime] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
      <h2 className="text-lg font-bold text-ink">Unggah bukti lapangan geotag</h2>
      <p className="mt-2 text-xs text-muted">Foto harus menyertakan GPS EXIF dan diambil dalam jarak 500 m dari area proposal. Foto duplikat (perceptual hash sama) ditolak otomatis.</p>
      <form className="mt-5 grid gap-3" action={(form) => void run(uploadFieldUpdate({ proposalId: form.get("proposalId"), caption: form.get("caption"), imageBase64: image, mimeType: mime }))}>
        <label className="grid gap-1.5 text-xs font-bold">Proposal<select name="proposalId" required className={inputClass}>{proposals.filter((p) => p.status === "PUBLISHED" || p.status === "FUNDED").map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
        <label className="grid gap-1.5 text-xs font-bold">Keterangan<textarea name="caption" required minLength={3} rows={2} className={inputClass} /></label>
        <label className="grid gap-1.5 text-xs font-bold">Foto asli (dengan EXIF GPS)<input type="file" accept="image/jpeg,image/png,image/webp" required className={inputClass} onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; setMime(file.type as typeof mime); const reader = new FileReader(); reader.onload = () => setImage(String(reader.result)); reader.readAsDataURL(file); }} /></label>
        <button disabled={!image} className="rounded-xl bg-neon px-4 py-3 text-sm font-bold text-on-accent disabled:opacity-50">Validasi GPS dan unggah</button>
      </form>
    </section>
  );
}

const DEFAULT_RAB: RabRow[] = [
  { category: "BIBIT_MATERIAL", itemName: "Bibit lokal", quantity: 10000, unit: "bibit", unitPrice: 8000 },
  { category: "UPAH_LOKAL", itemName: "Upah penanaman dan pemeliharaan", quantity: 12, unit: "bulan", unitPrice: 12000000 },
  { category: "LOGISTIK", itemName: "Logistik lapangan", quantity: 1, unit: "paket", unitPrice: 30000000 },
  { category: "MONITORING", itemName: "Monitoring lapangan", quantity: 6, unit: "kunjungan", unitPrice: 5000000 },
];
const DEFAULT_MILESTONES = [
  { title: "Termin 1 — Persiapan & pengadaan", percentage: 40, deliverables: "Persiapan lahan, pengadaan bibit/alat, berita acara awal" },
  { title: "Termin 2 — Eksekusi lapangan", percentage: 35, deliverables: "Penanaman/instalasi + bukti foto geotag terverifikasi" },
  { title: "Termin 3 — Pemeliharaan & monitoring", percentage: 25, deliverables: "Pemeliharaan, survival rate, laporan akhir" },
];

function ProposalBuilder({ editProposal, pending, run }: { editProposal: ProposalCard | null; pending: boolean; run: RunFn }) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState(editProposal?.title ?? "");
  const [summary, setSummary] = useState(editProposal?.summary ?? "");
  const [polishHint, setPolishHint] = useState("");
  const [polygonText, setPolygonText] = useState(editProposal?.polygonGeoJson ?? JSON.stringify(POLYGON_PRESETS.banyuasin.polygon));
  const [areaHectares, setAreaHectares] = useState<number>(() => {
    if (editProposal) return editProposal.areaHectares;
    try { return Math.round((turfArea(POLYGON_PRESETS.banyuasin.polygon) / 10000) * 100) / 100; } catch { return 0; }
  });
  const [category, setCategory] = useState<string>(editProposal?.climateCategory ?? ClimateCategory.MANGROVE_BLUE_CARBON);
  const [sdgs, setSdgs] = useState(editProposal?.sdgTargets.join(", ") ?? "SDG 13, SDG 14");
  const [units, setUnits] = useState(editProposal?.treeOrUnitCount ?? 10000);
  const [months, setMonths] = useState(editProposal?.durationMonths ?? 12);
  const [rab, setRab] = useState<RabRow[]>(editProposal?.rabItems.length ? editProposal.rabItems : DEFAULT_RAB);
  const [milestones, setMilestones] = useState(editProposal?.milestones.length ? editProposal.milestones.map((m) => ({ title: m.title, percentage: m.percentage, deliverables: m.deliverables })) : DEFAULT_MILESTONES);
  const [error, setError] = useState("");

  const rabTotal = useMemo(() => rab.reduce((sum, row) => sum + (Number(row.quantity) || 0) * (Number(row.unitPrice) || 0), 0), [rab]);
  const adminTotal = useMemo(() => rab.filter((row) => row.category === "ADMIN").reduce((sum, row) => sum + (Number(row.quantity) || 0) * (Number(row.unitPrice) || 0), 0), [rab]);
  const milestoneTotal = useMemo(() => milestones.reduce((sum, m) => sum + (Number(m.percentage) || 0), 0), [milestones]);
  const carbonEstimate = useMemo(() => {
    try { return calculateImpact(category as ClimateCategory, Number(areaHectares) || 0, Number(months) || 0, Number(units) || 0); } catch { return 0; }
  }, [category, areaHectares, months, units]);

  function applyPolygon(text: string): void {
    setPolygonText(text);
    try {
      const polygon = JSON.parse(text) as Polygon;
      if (polygon.type === "Polygon") setAreaHectares(Math.round((turfArea(polygon) / 10000) * 100) / 100);
    } catch { /* keep previous area; validated on submit */ }
  }

  function updateRab(index: number, patch: Partial<RabRow>): void {
    setRab((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function handlePolish(): void {
    if (!summary.trim()) { setPolishHint("Tulis dulu ringkasan kasar komunitas Anda, lalu klik Rapikan dengan AI."); return; }
    const polished = polishProposalText(summary);
    const quality = scoreProposalText(polished);
    setSummary(polished);
    setPolishHint(quality.missing.length ? `Skor kelengkapan ESG ${quality.score}/100 — masih perlu: ${quality.missing.join(", ")}.` : `Skor kelengkapan ESG ${quality.score}/100 — struktur proposal sudah siap untuk korporasi.`);
  }

  async function submit(): Promise<void> {
    setError("");
    if (title.trim().length < 5) return setError("Judul minimal 5 karakter.");
    if (summary.trim().length < 20) return setError("Ringkasan minimal 20 karakter (aktifkan AI Polisher untuk membantu struktur).");
    if (!(Number(areaHectares) > 0)) return setError("Luas area harus lebih dari 0 ha — periksa poligon/preset.");
    let polygon: unknown;
    try { polygon = JSON.parse(polygonText); } catch { return setError("GeoJSON poligon tidak valid."); }
    if (rabTotal <= 0) return setError("Total RAB harus lebih dari Rp 0.");
    if (adminTotal > rabTotal * 0.1) return setError(`Biaya ADMIN (${idr(adminTotal)}) melebihi batas 10% dari total RAB.`);
    if (milestoneTotal !== 100) return setError(`Total persentase termin saat ini ${milestoneTotal}% — harus tepat 100%.`);
    if (milestones.length < 2 || milestones.length > 3) return setError("Gunakan 2 atau 3 termin pencairan.");
    const payload = {
      title, summary, climateCategory: category,
      sdgTargets: sdgs.split(",").map((x) => x.trim()).filter(Boolean),
      totalBudget: rabTotal, treeOrUnitCount: units, durationMonths: months,
      areaHectares: Number(areaHectares), polygonGeoJson: polygon,
      rabItems: rab.map((row) => ({ ...row, quantity: Number(row.quantity), unitPrice: Number(row.unitPrice) })),
      milestones: milestones.map((m) => ({ ...m, percentage: Number(m.percentage) })),
    };
    if (editProposal) await run(updateProposalDraft({ id: editProposal.id, ...payload }));
    else await run(saveProposal(payload));
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel lg:col-span-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink">{editProposal ? "Edit draft proposal" : "Proposal Builder (Wizard)"}</h2>
          <p className="mt-1 text-xs text-muted">Langkah {step} dari 3 · {step === 1 ? "Ringkasan & area poligon" : step === 2 ? "Kalkulator dampak otomatis" : "RAB terstruktur & skema termin"}</p>
        </div>
        <div className="flex gap-1">{[1, 2, 3].map((s) => <span key={s} className={`size-2 rounded-full ${step >= s ? "bg-neon" : "bg-white/10"}`} />)}</div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-xs font-semibold text-red-700">{error}</p>}
      <div className="mt-5 grid gap-4">
        {step === 1 && (
          <>
            <label className={labelClass}>Judul proyek<input required minLength={5} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="Pemulihan Mangrove Muara Banyuasin" /></label>
            <label className={labelClass}>
              Ringkasan kegiatan (bahasa sehari-hari juga bisa — AI akan merapikannya)
              <textarea required minLength={20} rows={5} value={summary} onChange={(e) => setSummary(e.target.value)} className={inputClass} placeholder="Ceritakan masalah di kampungmu, apa yang akan dilakukan, berapa bibit/hektar, dan siapa yang terlibat..." />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={handlePolish} className="rounded-full border border-neon/30 bg-neon/10 hover:bg-neon/20 transition px-4 py-2 text-xs font-bold text-neon">✨ Rapikan dengan AI Polisher</button>
              {polishHint && <p className="text-[11px] font-semibold text-ink-2">{polishHint}</p>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={labelClass}>Preset wilayah proyek (poligon awal)
                <select className={inputClass} defaultValue="" onChange={(e) => { const preset = POLYGON_PRESETS[e.target.value]; if (preset) applyPolygon(JSON.stringify(preset.polygon)); }}>
                  <option value="" disabled>Pilih preset lokasi…</option>
                  {Object.entries(POLYGON_PRESETS).map(([key, preset]) => <option key={key} value={key}>{preset.label}</option>)}
                </select>
              </label>
              <label className={labelClass}>Luas area (ha) — terhitung dari poligon, dapat dikoreksi
                <input type="number" step="any" min="0" required value={areaHectares || ""} onChange={(e) => setAreaHectares(Number(e.target.value))} className={inputClass} />
              </label>
            </div>
            <label className={labelClass}>GeoJSON Polygon batas lahan (dapat digambar ulang di <Link href="/map" className="font-bold text-neon">Peta Dampak</Link>)
              <textarea required rows={4} value={polygonText} onChange={(e) => applyPolygon(e.target.value)} className={`${inputClass} font-mono text-[10px]`} />
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={labelClass}>Kategori iklim<select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>{Object.values(ClimateCategory).map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className={labelClass}>Target SDG<input value={sdgs} onChange={(e) => setSdgs(e.target.value)} className={inputClass} /></label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className={labelClass}>Unit/bibit<input type="number" min="1" required value={units} onChange={(e) => setUnits(Number(e.target.value))} className={inputClass} /></label>
              <label className={labelClass}>Durasi (bulan)<input type="number" min="1" required value={months} onChange={(e) => setMonths(Number(e.target.value))} className={inputClass} /></label>
              <label className={labelClass}>Luas (ha)<input type="number" step="any" min="0" required value={areaHectares || ""} onChange={(e) => setAreaHectares(Number(e.target.value))} className={inputClass} /></label>
            </div>
            <div className="rounded-xl bg-tint p-4 text-deep">
              <p className="text-[11px] font-bold uppercase tracking-wider text-lime">Auto-Impact Calculator (live)</p>
              <p className="mt-2 text-2xl font-bold">{carbonEstimate.toLocaleString("id-ID")} <span className="text-sm font-semibold text-mute">ton CO₂e ({months} bulan)</span></p>
              <p className="mt-1 text-xs leading-5 text-mute">Dihitung dari kategori × luas × durasi dengan koefisien standar platform (mangrove 14 t/ha/thn, reforestasi 8,5, energi terbarukan 0,72, waste circular 1,8, konservasi air 0,6), dibandingkan dengan estimasi per-unit — diambil nilai terbesar.</p>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="grid gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Rencana Anggaran Biaya (RAB)</p>
              {rab.map((row, i) => (
                <div key={i} className="grid grid-cols-[1.2fr_1.6fr_.7fr_.6fr_.9fr_auto] items-end gap-2 rounded-xl border border-line p-2.5 max-lg:grid-cols-2">
                  <select aria-label="Kategori RAB" value={row.category} onChange={(e) => updateRab(i, { category: e.target.value })} className={inputClass}>
                    {(["BIBIT_MATERIAL", "UPAH_LOKAL", "LOGISTIK", "MONITORING", "ADMIN"] as const).map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <input aria-label="Nama item" value={row.itemName} onChange={(e) => updateRab(i, { itemName: e.target.value })} className={inputClass} placeholder="Nama item" />
                  <input aria-label="Volume" type="number" min="0" step="any" value={row.quantity} onChange={(e) => updateRab(i, { quantity: Number(e.target.value) })} className={inputClass} />
                  <input aria-label="Satuan" value={row.unit} onChange={(e) => updateRab(i, { unit: e.target.value })} className={inputClass} placeholder="satuan" />
                  <input aria-label="Harga satuan" type="number" min="0" value={row.unitPrice} onChange={(e) => updateRab(i, { unitPrice: Number(e.target.value) })} className={inputClass} placeholder="Harga satuan" />
                  <span className="flex items-center gap-2 pb-2.5">
                    <span className="whitespace-nowrap text-[11px] font-bold text-ink-2">{idr((Number(row.quantity) || 0) * (Number(row.unitPrice) || 0))}</span>
                    <button type="button" aria-label="Hapus baris RAB" onClick={() => setRab((rows) => rows.filter((_, j) => j !== i))} className="rounded-lg bg-red-500/10 px-2 py-1 text-xs font-bold text-red-700">✕</button>
                  </span>
                </div>
              ))}
              <button type="button" onClick={() => setRab((rows) => [...rows, { category: "BIBIT_MATERIAL", itemName: "", quantity: 1, unit: "paket", unitPrice: 0 }])} className="w-fit rounded-full border border-dashed border-neon/50 px-3.5 py-1.5 text-xs font-bold text-neon">+ Tambah baris RAB</button>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neon/10 px-4 py-3 text-xs font-bold text-ink-2">
                <span>Total anggaran: {idr(rabTotal)}</span>
                <span className={adminTotal > rabTotal * 0.1 ? "text-red-700" : ""}>ADMIN {idr(adminTotal)} ({rabTotal ? Math.round((adminTotal / rabTotal) * 100) : 0}% — maks 10%)</span>
              </div>
            </div>
            <div className="grid gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Skema termin pencairan escrow</p>
                <span className="flex gap-1.5">
                  <button type="button" onClick={() => setMilestones(DEFAULT_MILESTONES)} className="rounded-full bg-neon/10 px-3 py-1 text-[11px] font-bold text-ink-2">Preset 40/35/25</button>
                  <button type="button" onClick={() => setMilestones(DEFAULT_MILESTONES.slice(0, 2).map((m, i) => ({ ...m, percentage: i === 0 ? 60 : 40 })))} className="rounded-full bg-neon/10 px-3 py-1 text-[11px] font-bold text-ink-2">Preset 60/40</button>
                </span>
              </div>
              {milestones.map((m, i) => (
                <div key={i} className="grid gap-2 rounded-xl border border-line p-2.5 sm:grid-cols-[1.6fr_.6fr_2fr_auto] sm:items-center">
                  <input aria-label="Nama termin" value={m.title} onChange={(e) => setMilestones((rows) => rows.map((row, j) => (j === i ? { ...row, title: e.target.value } : row)))} className={inputClass} />
                  <input aria-label="Persentase" type="number" min="1" max="100" value={m.percentage} onChange={(e) => setMilestones((rows) => rows.map((row, j) => (j === i ? { ...row, percentage: Number(e.target.value) } : row)))} className={inputClass} />
                  <input aria-label="Deliverables" value={m.deliverables} onChange={(e) => setMilestones((rows) => rows.map((row, j) => (j === i ? { ...row, deliverables: e.target.value } : row)))} className={inputClass} placeholder="Deliverables termin…" />
                  <span className="flex items-center gap-2">
                    <span className="whitespace-nowrap text-[11px] font-bold text-ink-2">{idr((rabTotal * (Number(m.percentage) || 0)) / 100)}</span>
                    <button type="button" aria-label="Hapus termin" onClick={() => setMilestones((rows) => rows.filter((_, j) => j !== i))} className="rounded-lg bg-red-500/10 px-2 py-1 text-xs font-bold text-red-700">✕</button>
                  </span>
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" disabled={milestones.length >= 3} onClick={() => setMilestones((rows) => [...rows, { title: `Termin ${rows.length + 1}`, percentage: 0, deliverables: "" }])} className="rounded-full border border-dashed border-neon/50 px-3.5 py-1.5 text-xs font-bold text-neon disabled:opacity-40">+ Tambah termin (maks 3)</button>
                <span className={`text-xs font-bold ${milestoneTotal === 100 ? "text-neon" : "text-red-700"}`}>Total termin: {milestoneTotal}% (harus 100%)</span>
              </div>
            </div>
          </>
        )}

        <div className="flex gap-2">
          {step > 1 && <button type="button" onClick={() => setStep(step - 1)} className="rounded-xl border border-line px-4 py-3 text-sm font-bold">Kembali</button>}
          {step < 3 ? (
            <button type="button" onClick={() => { setError(""); setStep(step + 1); }} className="flex-1 rounded-xl bg-neon px-4 py-3 text-sm font-bold text-on-accent">Lanjut</button>
          ) : (
            <button type="button" disabled={pending} onClick={() => void submit()} className="flex-1 rounded-xl bg-neon px-4 py-3 text-sm font-bold text-on-accent disabled:opacity-60">
              {editProposal ? "Perbarui draft proposal" : "Simpan draft proposal"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
