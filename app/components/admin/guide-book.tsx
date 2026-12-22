"use client";

import { useState } from "react";
import { Copy, Lightbulb } from "lucide-react";
import type { Area } from "@/lib/areas";
import { SHELL } from "../shell/nav-config";
import { GUIDES } from "../shell/guides";
import { Tabs } from "../ui/tabs";
import { CrossFade } from "../ui/transition";
import { useToast } from "../ui/toast";

/** Buku panduan: semua menu tiap peran + langkah pakainya, siap disalin ke WhatsApp. */
export function GuideBook() {
  const toast = useToast();
  const [area, setArea] = useState<Area>("komunitas");
  const cfg = SHELL[area];

  const copy = async () => {
    const text = [`Panduan Jaga Lestari untuk ${cfg.roleLabel}`, cfg.roleHint, ""].concat(
      cfg.groups.flatMap((g) => g.items.map((it) => {
        const gd = GUIDES[it.href];
        return `*${it.label}*: ${it.desc}\n${gd ? gd.steps.map((s, i) => `${i + 1}. ${s}`).join("\n") : ""}\n`;
      })),
    ).join("\n");
    try { await navigator.clipboard.writeText(text); toast({ title: "Panduan disalin", body: "Tempel di WhatsApp untuk dikirim ke pengguna." }); }
    catch { toast({ tone: "info", title: "Tidak bisa menyalin otomatis", body: "Pilih teks di halaman lalu salin manual." }); }
  };

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Tabs label="Peran" value={area} onChange={setArea} variant="pill" tabs={(Object.keys(SHELL) as Area[]).map((a) => ({ value: a, label: SHELL[a].roleLabel }))} />
        <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-edge bg-white px-4 text-sm font-semibold text-deep hover:border-leaf"><Copy className="size-4 text-leaf" aria-hidden /> Salin untuk WhatsApp</button>
      </div>
      <CrossFade id={area} className="mt-5">
        <p className="mb-5 rounded-2xl bg-mint/60 p-4 text-deep"><strong>{cfg.roleLabel}:</strong> {cfg.roleHint}</p>
        <div className="grid gap-6">
          {cfg.groups.map((g) => (
            <section key={g.title}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-mute">{g.title}</h2>
              <div className="grid gap-3 lg:grid-cols-2">
                {g.items.map((it) => {
                  const gd = GUIDES[it.href];
                  const Icon = it.icon;
                  return (
                    <article key={it.href} className="rounded-[20px] border border-edge bg-white p-5">
                      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-deep"><span className="grid size-9 place-items-center rounded-xl bg-mint text-leaf"><Icon className="size-5" aria-hidden /></span>{it.label}</h3>
                      <p className="mt-2 text-sm text-deep-2">{gd?.what ?? it.desc}</p>
                      {gd && (
                        <ol className="mt-3 grid gap-1.5">
                          {gd.steps.map((s, i) => <li key={s} className="flex gap-2 text-sm text-deep"><span className="num grid size-5 shrink-0 place-items-center rounded-full bg-tint text-[11px] font-bold text-leaf-dark">{i + 1}</span>{s}</li>)}
                        </ol>
                      )}
                      {gd?.tip && <p className="mt-3 flex gap-2 text-xs text-deep-2"><Lightbulb className="size-4 shrink-0 text-warn" aria-hidden />{gd.tip}</p>}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </CrossFade>
    </>
  );
}
