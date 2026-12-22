import Image from "next/image";
import Link from "next/link";
import { type LucideIcon } from "lucide-react";
import { SproutMark } from "../ui/sprout";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1 text-xs font-semibold uppercase tracking-[.14em] text-leaf-dark">
      <span className="size-1.5 rounded-full bg-leaf" />
      {children}
    </p>
  );
}

export function SectionHead({
  eyebrow, title, text, center = false, id,
}: { eyebrow?: string; title: string; text?: string; center?: boolean; id?: string }) {
  return (
    <div data-reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className="font-display text-balance text-[34px] font-bold leading-[1.04] tracking-[-.035em] text-deep sm:text-5xl lg:text-[56px]">
        {title}
      </h2>
      {text && <p className={`mt-5 max-w-2xl text-pretty text-base leading-7 text-deep-2 sm:text-lg ${center ? "mx-auto" : ""}`}>{text}</p>}
    </div>
  );
}

/** Penanda wajib untuk semua angka contoh. */
export function Illustrative({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border border-edge bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-mute ${className}`}>
      ilustrasi
    </span>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Jaga Lestari, beranda">
      <SproutMark size={36} play={false} />
      <span className="font-display text-lg font-bold tracking-[-.03em] text-deep">
        Jaga <span className="text-leaf">Lestari</span>
      </span>
    </Link>
  );
}

/**
 * Foto berlapis: bingkai foto penuh + "potongan subjek" yang keluar dari bingkai.
 * Catatan: potongan di sini dibuat dari crop foto yang sama (placeholder).
 * Ganti `cutoutSrc` dengan PNG subjek transparan untuk efek cut-out yang sebenarnya.
 */
export function LayeredPhoto({
  src, alt, cutoutSrc, cutoutPosition = "50% 40%", sizes, preload = false, className = "", frameClassName = "aspect-[4/5]",
}: {
  src: string; alt: string; cutoutSrc?: string; cutoutPosition?: string; sizes: string; preload?: boolean; className?: string; frameClassName?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <div className={`relative overflow-hidden rounded-[24px] bg-tint ${frameClassName}`}>
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
      </div>
      <div aria-hidden className="absolute -bottom-6 -left-4 w-[36%] overflow-hidden rounded-t-full rounded-b-[22px] border-[6px] border-white shadow-float sm:-left-8">
        <div className="relative aspect-[3/4]">
          <Image src={cutoutSrc ?? src} alt="" fill sizes="240px" className="scale-[1.6] object-cover" style={{ objectPosition: cutoutPosition }} />
        </div>
      </div>
    </div>
  );
}

/** Placeholder untuk lanskap yang belum punya foto lapangan. */
export function PhotoPlaceholder({ icon: Icon, label, className = "" }: { icon: LucideIcon; label: string; className?: string }) {
  return (
    <div role="img" aria-label={`Placeholder foto: ${label}`} className={`relative grid place-items-center overflow-hidden rounded-[24px] bg-gradient-to-br from-mint via-tint to-white ${className}`}>
      <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(circle_at_1px_1px,rgb(22_163_74/.18)_1px,transparent_0)] [background-size:18px_18px]" />
      <div className="relative flex flex-col items-center gap-3 px-6 text-center">
        <span className="grid size-16 place-items-center rounded-2xl bg-white text-leaf shadow-card"><Icon className="size-7" aria-hidden /></span>
        <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-deep-2">Placeholder foto · {label}</span>
      </div>
    </div>
  );
}

/** Kartu UI putih yang mengambang di atas foto / ilustrasi. */
export function FloatCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-edge bg-white/95 p-3.5 shadow-float backdrop-blur ${className}`}>{children}</div>;
}

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3.5 text-[15px] font-semibold text-white shadow-cta transition hover:-translate-y-0.5 hover:bg-leaf-dark";
export const btnOutline =
  "inline-flex items-center justify-center gap-2 rounded-full border border-leaf/40 bg-white px-6 py-3.5 text-[15px] font-semibold text-deep transition hover:-translate-y-0.5 hover:border-leaf hover:text-leaf-dark";
