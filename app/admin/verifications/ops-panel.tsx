"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { softDeleteOrganization, reverseLedgerEntry } from "@/actions/platform";

type OrgItem = { id: string; name: string; slug: string; type: string; tier: string; isActive: boolean };
type LedgerItem = { id: string; type: string; amount: string; referenceCode: string; notes: string; proposalTitle: string; createdAt: string };

export function AdminOpsPanel({ organizations, ledger }: { organizations: OrgItem[]; ledger: LedgerItem[] }) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reverseNotes, setReverseNotes] = useState<Record<string, string>>({});

  async function run(action: Promise<{ success: boolean; error?: string }>): Promise<void> {
    setBusy(true);
    const response = await action;
    setBusy(false);
    setNotice(response.success ? "aksi admin tersimpan." : response.error ?? "Gagal memproses aksi.");
    if (response.success) router.refresh();
  }

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
        <h2 className="text-lg font-bold text-ink">Organisasi terdaftar</h2>
        <p className="mt-1 text-xs text-muted">Nonaktifkan organisasi yang terbukti melanggar. Data historis proyeknya tetap dipertahankan untuk audit.</p>
        <div className="mt-4 grid gap-2">
          {organizations.map((org) => (
            <div key={org.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
              <p className="text-xs"><strong>{org.name}</strong> · {org.type} · {org.tier.replaceAll("_", " ")}<br /><span className="text-muted">{org.slug} · {org.isActive ? "aktif" : "nonaktif"}</span></p>
              {org.isActive && (
                <button disabled={busy} onClick={() => { if (window.confirm(`Nonaktifkan organisasi "${org.name}"?`)) void run(softDeleteOrganization(org.id)); }} className="shrink-0 rounded-lg bg-red-500/10 px-3 py-1.5 text-[11px] font-bold text-red-700 disabled:opacity-60">Nonaktifkan</button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6 shadow-panel">
        <h2 className="text-lg font-bold text-ink">Ledger escrow terbaru</h2>
        <p className="mt-1 text-xs text-muted">Ledger bersifat immutable — koreksi wajib melalui jurnal pembalik (reversal).</p>
        {notice && <p role="status" className="mt-3 rounded-xl bg-neon/10 p-3 text-xs font-semibold text-ink-2">{notice}</p>}
        <div className="mt-4 grid gap-2">
          {ledger.map((entry) => (
            <article key={entry.id} className="rounded-xl border border-line p-3">
              <div className="flex justify-between gap-2 text-xs font-bold"><span>{entry.type.replaceAll("_", " ")}</span><span>Rp {Number(entry.amount).toLocaleString("id-ID")}</span></div>
              <p className="mt-1 text-[11px] text-muted">{entry.proposalTitle} · {entry.referenceCode} · {new Date(entry.createdAt).toLocaleString("id-ID")}</p>
              <p className="mt-0.5 text-[11px] text-ink-2">{entry.notes}</p>
              {entry.type !== "REVERSAL" && (
                <div className="mt-2 flex gap-2">
                  <input aria-label="Alasan reversal" placeholder="Alasan reversal (wajib)" value={reverseNotes[entry.id] ?? ""} onChange={(e) => setReverseNotes((prev) => ({ ...prev, [entry.id]: e.target.value }))} className="min-w-0 flex-1 rounded-lg border border-line px-2.5 py-1.5 text-xs" />
                  <button disabled={busy || !(reverseNotes[entry.id] ?? "").trim()} onClick={() => void run(reverseLedgerEntry({ entryId: entry.id, notes: reverseNotes[entry.id] }))} className="shrink-0 rounded-lg bg-amber-400/15 px-3 py-1.5 text-[11px] font-bold text-amber-700 disabled:opacity-50">Buat reversal</button>
                </div>
              )}
            </article>
          ))}
          {!ledger.length && <p className="text-sm text-muted">Belum ada transaksi escrow.</p>}
        </div>
      </section>
    </div>
  );
}
