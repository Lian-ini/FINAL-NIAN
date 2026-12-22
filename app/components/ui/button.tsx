"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "outline" | "ghost" | "soft" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-leaf text-white shadow-cta hover:bg-leaf-dark",
  outline: "border border-leaf/40 bg-white text-deep hover:border-leaf hover:text-leaf-dark",
  ghost: "text-deep-2 hover:bg-tint hover:text-deep",
  soft: "bg-mint text-deep hover:bg-[#c9f7d8]",
  danger: "bg-bad text-white hover:bg-[#b91c1c]",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5",
  md: "h-11 px-5 text-[15px] gap-2", // 44px: target sentuh minimum
  lg: "h-14 px-6 text-base gap-2.5",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `relative inline-flex select-none items-center justify-center rounded-full font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANT[variant]} ${SIZE[size]} ${extra}`;
}

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** idle → loading (spinner di dalam tombol) → success (centang) */
  state?: "idle" | "loading" | "success";
  block?: boolean;
};

export function Button({ variant = "primary", size = "md", state = "idle", block = false, className = "", children, disabled, ...rest }: Props) {
  const busy = state !== "idle";
  return (
    <button
      {...rest}
      disabled={disabled || busy}
      aria-busy={state === "loading" || undefined}
      className={buttonClass(variant, size, `${block ? "w-full" : ""} ${busy ? "disabled:opacity-100" : ""} ${className}`)}
    >
      <span className={`inline-flex items-center gap-[inherit] transition-opacity ${busy ? "opacity-0" : ""}`}>{children}</span>
      <AnimatePresence>
        {state === "loading" && (
          <motion.span key="l" className="absolute inset-0 grid place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Loader2 className="size-5 animate-spin" aria-hidden />
            <span className="sr-only">Memproses…</span>
          </motion.span>
        )}
        {state === "success" && (
          <motion.span key="s" className="absolute inset-0 grid place-items-center" initial={{ opacity: 0, scale: 0.4, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>
            <Check className="size-5" strokeWidth={3} aria-hidden />
            <span className="sr-only">Berhasil</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export function ButtonLink({ href, variant = "primary", size = "md", className = "", children, ...rest }: { href: string; variant?: ButtonVariant; size?: ButtonSize; className?: string; children: React.ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return <Link href={href} className={buttonClass(variant, size, className)} {...rest}>{children}</Link>;
}

/** Simulasi aksi async untuk demo: idle → loading → success → idle. */
export async function fakeRequest(ms = 900) {
  await new Promise((r) => setTimeout(r, ms));
}
