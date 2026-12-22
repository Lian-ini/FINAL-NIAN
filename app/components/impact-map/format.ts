export const formatRupiah = (value: number): string => `Rp ${value.toLocaleString("id-ID", { maximumFractionDigits: 0 })}`;

export const formatCategory = (category: string): string =>
  category
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export const formatDate = (iso: string): string => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
