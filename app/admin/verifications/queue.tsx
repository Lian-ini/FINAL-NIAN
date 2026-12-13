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
  return <div className="mt-6 grid gap-4">{notice&&<p className="rounded-xl bg-[#eaf2e2] p-3 text-sm">{notice}</p>}{initialDocuments.map((doc)=><article key={doc.id} className="rounded-2xl border border-[#123d32]/10 bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-bold text-[#123d32]">{doc.organization}</p><p className="mt-1 text-xs text-[#718077]">{doc.type}</p></div><a href={doc.url} target="_blank" rel="noreferrer" className="text-sm font-bold text-[#21845a]">Buka dokumen ↗</a></div><label className="mt-4 grid gap-2 text-xs font-bold">Catatan reviewer<textarea value={notes[doc.id]??""} onChange={(event)=>setNotes({...notes,[doc.id]:event.target.value})} rows={2} className="rounded-xl border border-[#123d32]/15 p-3 font-normal" /></label><div className="mt-4 flex flex-wrap gap-2"><select id={`tier-${doc.id}`} defaultValue={doc.type==="SURAT_TUGAS_PIC"?"CORP_VERIFIED":"TIER_1_GRASSROOTS"} className="rounded-lg border border-[#123d32]/15 px-3 py-2 text-xs">{Object.values(VerificationTier).map((tier)=><option key={tier}>{tier}</option>)}</select><button onClick={()=>void review(doc,true)} className="rounded-lg bg-[#21845a] px-4 py-2 text-xs font-bold text-white">Setujui</button><button onClick={()=>void review(doc,false)} className="rounded-lg bg-red-50 px-4 py-2 text-xs font-bold text-red-800">Tolak</button></div></article>)}{!initialDocuments.length&&<p className="rounded-2xl bg-white p-8 text-center text-sm text-[#718077]">Antrean verifikasi kosong.</p>}</div>;
}
