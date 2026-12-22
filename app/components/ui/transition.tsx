"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

// Muatan pertama (HTML dari server) TIDAK dianimasikan: konten langsung terlihat walau JS lambat
// dimuat di sinyal lemah. Hanya navigasi sisi-klien berikutnya yang memakai transisi.
let firstLoad = true;

/** Transisi halaman: fade + naik 8px, 220ms ease-out. Dipakai oleh template.tsx tiap area. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const [animateIn] = useState(() => !firstLoad);
  useEffect(() => { firstLoad = false; }, []);
  return (
    <motion.div initial={animateIn ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}

/** Cross-fade antar isi tab. `id` harus berubah saat tab berganti. */
export function CrossFade({ id, children, className }: { id: string | number; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={id} className={className} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** Stagger fade-up untuk daftar kartu. */
export function Stagger({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-10% 0px" }} variants={{ show: { transition: { staggerChildren: 0.06 } } }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } } }}>
      {children}
    </motion.div>
  );
}
