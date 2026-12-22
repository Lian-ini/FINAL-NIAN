"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * Logo Jaga Lestari sebagai tunas mangrove: akar tergambar (stroke), batang tumbuh, lalu daun membuka.
 * Total ±1 detik. Dipakai di loader awal dan layar sukses onboarding.
 */
export function SproutMark({ size = 72, play = true, className = "" }: { size?: number; play?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const animate = play && !reduce;
  const draw = (delay: number, duration = 0.35) =>
    animate ? { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { delay, duration, ease: "easeOut" as const } } : {};
  const leaf = (delay: number, origin: string) =>
    animate ? { initial: { scale: 0, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { delay, type: "spring" as const, stiffness: 260, damping: 16 }, style: { transformOrigin: origin } } : {};
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} role="img" aria-label="Jaga Lestari">
      <circle cx="32" cy="32" r="31" fill="#DCFCE7" />
      {/* akar (gaya akar tunjang mangrove) */}
      <g stroke="#0F3D2E" strokeWidth="2.4" strokeLinecap="round">
        <motion.path d="M32 40 C30 44 27 47 23 50" {...draw(0)} />
        <motion.path d="M32 40 C34 44 37 47 41 50" {...draw(0.06)} />
        <motion.path d="M32 40 L32 51" {...draw(0.12)} />
      </g>
      <motion.path d="M20 50.5 H44" stroke="#16A34A" strokeWidth="2.4" strokeLinecap="round" opacity=".35" {...draw(0.1, 0.3)} />
      {/* batang */}
      <motion.path d="M32 40 C32 34 32 29 32 22" stroke="#15803D" strokeWidth="3" strokeLinecap="round" {...draw(0.35, 0.3)} />
      {/* daun */}
      <motion.path d="M32 28 C26 28 21 24 20 18 C26 17.5 31 21 32 28 Z" fill="#16A34A" {...leaf(0.62, "32px 28px")} />
      <motion.path d="M32 24 C38 24 43 20 44 14 C38 13.5 33 17 32 24 Z" fill="#22C55E" {...leaf(0.74, "32px 24px")} />
    </svg>
  );
}

const KEY = "eg_intro_seen";

/** Loader awal: hanya pada kunjungan pertama (sessionStorage), maks ±1,2 detik, lalu memudar. */
export function SproutLoader() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) || reduce) return;
      sessionStorage.setItem(KEY, "1");
    } catch { return; }
    // Ditunda satu frame: loader dipasang setelah hidrasi supaya HTML server tetap sama.
    const raf = requestAnimationFrame(() => setShow(true));
    const t = setTimeout(() => setShow(false), 1150);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [reduce]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-white"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          aria-hidden
        >
          <div className="flex flex-col items-center gap-4">
            <SproutMark size={84} />
            <motion.p className="font-display text-lg font-bold tracking-[-.02em] text-deep" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
              Jaga <span className="text-leaf">Lestari</span>
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
