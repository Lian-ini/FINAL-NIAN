"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { reviewVerification } from "@/actions/platform";
import { VerificationTier } from "@prisma/client";

type DocumentItem = { id: string; organization: string; type: string; url: string; organizationId: string };
export function VerificationQueue({ initialDocuments }: { initialDocuments: DocumentItem[]; reviewerId: string }) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  async function review(doc: DocumentItem, approved: boolean): Promise<void> {
    const tier = (document.getElementById(`tier-${doc.id}`) as HTMLSelectElement | null)?.value;
    const response = await reviewVerification({ documentId: doc.id, status: approved ? "APPROVED" : "REJECTED", reviewerNotes: notes[doc.id] ?? "", verificationTier: approved ? tier : undefined });
    setNotice(response.success ? "Keputusan verifikasi tersimpan." : response.error);
    if (response.success) router.refresh();
  }
  return <div className="mt-6 grid gap-4">{notice&&<p className="rounded-xl bg-neon/10 p-3 text-sm">{notice}</p>}{initialDocuments.map((doc)=><article key={doc.id} className="rounded-2xl border border-line bg-surface p-5"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-bold text-ink">{doc.organization}</p><p className="mt-1 text-xs text-muted">{doc.type}</p></div><a href={doc.url} target="_blank" rel="noreferrer" className="text-sm font-bold text-neon">Buka dokumen ↗</a></div><label className="mt-4 grid gap-2 text-xs font-bold">Catatan reviewer<textarea value={notes[doc.id]??""} onChange={(event)=>setNotes({...notes,[doc.id]:event.target.value})} rows={2} className="rounded-xl border border-line p-3 font-normal" /></label><div className="mt-4 flex flex-wrap gap-2"><select id={`tier-${doc.id}`} defaultValue={doc.type==="SURAT_TUGAS_PIC"?"CORP_VERIFIED":"TIER_1_GRASSROOTS"} className="rounded-lg border border-line px-3 py-2 text-xs">{Object.values(VerificationTier).map((tier)=><option key={tier}>{tier}</option>)}</select><button onClick={()=>void review(doc,true)} className="rounded-lg bg-neon px-4 py-2 text-xs font-bold text-on-accent">Setujui</button><button onClick={()=>void review(doc,false)} className="rounded-lg bg-red-500/10 px-4 py-2 text-xs font-bold text-red-700">Tolak</button></div></article>)}{!initialDocuments.length&&<p className="rounded-2xl bg-surface p-8 text-center text-sm text-muted">Antrean verifikasi kosong.</p>}</div>;
}
