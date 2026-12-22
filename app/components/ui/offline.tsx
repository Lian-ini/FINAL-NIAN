"use client";

import { uploadFieldUpdate, verifyFieldUpdate } from "@/actions/platform";
import { attachReceipt } from "@/actions/workspace";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CloudOff, CloudUpload, Check, RefreshCw } from "lucide-react";

/**
 * Antrean offline sederhana (localStorage). Data disimpan di perangkat,
 * lalu dikirim ke server saat ada sinyal. Yang gagal tetap di antrean.
 */
export type QueueItem = { id: string; kind: "laporan" | "verifikasi" | "kwitansi"; title: string; createdAt: string; payload: unknown };
const SEND = { laporan: uploadFieldUpdate, verifikasi: verifyFieldUpdate, kwitansi: attachReceipt };

const KEY = "eg_offline_queue";
const listeners = new Set<() => void>();
let cache: QueueItem[] | null = null;

function read(): QueueItem[] {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as QueueItem[]; } catch { cache = []; }
  return cache;
}
function write(items: QueueItem[]) {
  cache = items;
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* penyimpanan penuh */ }
  listeners.forEach((l) => l());
}
const EMPTY: QueueItem[] = [];
const subscribeQueue = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export function enqueue(item: Omit<QueueItem, "id" | "createdAt">) {
  write([...read(), { ...item, id: `q-${Date.now()}`, createdAt: new Date().toISOString() }]);
}

function subscribeOnline(l: () => void) {
  window.addEventListener("online", l);
  window.addEventListener("offline", l);
  return () => { window.removeEventListener("online", l); window.removeEventListener("offline", l); };
}

export function useOnline() {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}

/** Status antrean + pengiriman otomatis saat kembali online. */
export function useSyncQueue() {
  const online = useOnline();
  const queue = useSyncExternalStore(subscribeQueue, read, () => EMPTY);
  const [syncing, setSyncing] = useState(false);
  const [justSynced, setJustSynced] = useState(0);

  const flush = useCallback(async () => {
    if (!navigator.onLine || read().length === 0) return;
    setSyncing(true);
    let n = 0;
    for (const item of read()) {
      try {
        if (!(await SEND[item.kind](item.payload)).success) continue;
      } catch { continue; }
      write(read().filter((x) => x.id !== item.id));
      n++;
    }
    setSyncing(false);
    setJustSynced(n);
    setTimeout(() => setJustSynced(0), 3500);
  }, []);

  useEffect(() => {
    if (!online || queue.length === 0) return;
    const t = setTimeout(flush, 600);
    return () => clearTimeout(t);
  }, [online, queue.length, flush]);

  return { online, queue, syncing, justSynced, flush };
}

/** Bar status sinkronisasi: muncul hanya saat offline, ada antrean, atau baru terkirim. */
export function SyncBar() {
  const { online, queue, syncing, justSynced, flush } = useSyncQueue();
  const show = !online || queue.length > 0 || justSynced > 0;
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className={`mb-4 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${!online ? "border-warn/40 bg-warn-soft text-warn-ink" : justSynced && !queue.length ? "border-leaf/30 bg-mint text-leaf-dark" : "border-info/30 bg-info-soft text-info-ink"}`}
        >
          {!online ? <CloudOff className="size-5 shrink-0" aria-hidden /> : syncing ? <RefreshCw className="size-5 shrink-0 animate-spin" aria-hidden /> : justSynced && !queue.length ? <Check className="size-5 shrink-0" aria-hidden /> : <CloudUpload className="size-5 shrink-0" aria-hidden />}
          <span className="min-w-0 flex-1 font-medium">
            {!online
              ? queue.length ? `Tidak ada sinyal. ${queue.length} laporan akan terkirim saat ada sinyal.` : "Tidak ada sinyal. Anda tetap bisa melapor, nanti terkirim otomatis."
              : syncing ? `Mengirim ${queue.length} laporan…`
              : queue.length ? `${queue.length} laporan menunggu dikirim`
              : `${justSynced} laporan berhasil terkirim`}
          </span>
          {online && queue.length > 0 && !syncing && <button type="button" onClick={flush} className="min-h-9 shrink-0 rounded-full bg-white px-3 font-semibold">Kirim sekarang</button>}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
