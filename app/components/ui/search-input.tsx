import { Search } from "lucide-react";

/** Kolom pencarian berbentuk pil dengan ikon dan label tersembunyi untuk pembaca layar. */
export function SearchInput({ value, onChange, label, placeholder, className = "" }: { value: string; onChange: (v: string) => void; label: string; placeholder: string; className?: string }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-mute" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-full border border-edge bg-white pl-12 pr-4 text-sm text-deep outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/15"
      />
    </label>
  );
}
