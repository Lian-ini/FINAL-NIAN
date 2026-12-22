// Rule-based proposal polisher for the prototype.
// No external AI provider is required (works offline / on Vercel free tier);
// the transformation mirrors what an LLM prompt would do: normalize formal
// Bahasa Indonesia, fix sentence casing, and structure the narrative into
// Masalah -> Intervensi -> Dampak -> Keberlanjutan paragraphs.

const REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bnggak\b/gi, "tidak"],
  [/\bgak\b/gi, "tidak"],
  [/\bbanget\b/gi, "sangat"],
  [/\bkalo\b/gi, "apabila"],
  [/\bbiar\b/gi, "agar"],
  [/\bnanam\b/gi, "menanam"],
];

const IMPACT_KEYWORDS = [
  "ton CO2e", "CO2e", "hektar", "bibit", "pohon", "warga", "rumah tangga",
  "kg sampah", "ton sampah", "KK", "jiwa", "nelayan", "petani",
];

function cleanSentence(text: string): string {
  let out = text;
  for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement);
  out = out.replace(/\s+/g, " ").replace(/\s+([,.!?;:])/g, "$1").trim();
  out = out.replace(/\bi\b/g, "kami");
  if (out) out = out.charAt(0).toUpperCase() + out.slice(1);
  if (out && !/[.!?]$/.test(out)) out += ".";
  return out;
}

export function polishProposalText(raw: string): string {
  const sentences = raw
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => cleanSentence(part))
    .filter(Boolean);

  const hasImpactFigure = sentences.some((sentence) =>
    IMPACT_KEYWORDS.some((keyword) => sentence.toLowerCase().includes(keyword.toLowerCase())),
  );

  const problemSentences = sentences.filter((sentence) =>
    /(banjir|abrasi|rob|polusi|sampah|longsor|kekeringan|degradasi|rusak|terancam|menurun)/i.test(sentence),
  );
  const impactSentences = sentences.filter((sentence) =>
    IMPACT_KEYWORDS.some((keyword) => sentence.toLowerCase().includes(keyword.toLowerCase())),
  );
  const rest = sentences.filter(
    (sentence) => !problemSentences.includes(sentence) && !impactSentences.includes(sentence),
  );

  const sections: string[] = [];

  if (problemSentences.length) {
    sections.push(`Latar belakang masalah: ${problemSentences.join(" ")}`);
  }
  if (rest.length) {
    sections.push(`Intervensi komunitas: ${rest.join(" ")}`);
  }
  if (impactSentences.length) {
    sections.push(`Proyeksi dampak terukur: ${impactSentences.join(" ")}`);
  }
  if (!hasImpactFigure) {
    sections.push(
      "Dampak akan diukur melalui indikator terstruktur (luas area, jumlah unit/bibit, dan estimasi serapan CO2e) yang terverifikasi di platform Jaga Lestari.",
    );
  }
  sections.push(
    "Keberlanjutan dijaga melalui pemeliharaan berkala, pelibatan warga lokal, dan pelaporan berbasis bukti lapangan tergeotag pada setiap termin pencairan.",
  );

  return sections.join("\n\n");
}

export function scoreProposalText(raw: string): { score: number; missing: string[] } {
  const checks: Array<{ label: string; test: RegExp }> = [
    { label: "masalah lingkungan disebut spesifik", test: /(banjir|abrasi|rob|polusi|sampah|longsor|degradasi)/i },
    { label: "target dampak terukur (angka + satuan)", test: /\d+\s*(ton|kg|ha|hektar|bibit|pohon|KK|jiwa)/i },
    { label: "kelompok penerima manfaat jelas", test: /(warga|masyarakat|nelayan|petani|pemuda|KK)/i },
    { label: "rencana keberlanjutan/pemeliharaan", test: /(pemeliharaan|pelihara|monitor|rawat|berkelanjutan|pemantauan)/i },
  ];
  const missing = checks.filter((check) => !check.test.test(raw)).map((check) => check.label);
  return { score: Math.round(((checks.length - missing.length) / checks.length) * 100), missing };
}
