import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Arsitektur data: fixture hanya boleh dibaca lewat repository (lib/data).
  {
    files: ["app/**/*.{ts,tsx}", "actions/**/*.ts", "lib/**/*.ts"],
    ignores: ["lib/data/**", "lib/demo/**"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{ group: ["@/lib/demo/*", "**/lib/demo/*", "../demo/*"], message: "Baca data lewat repository di @/lib/data/* (lihat lib/data/README.md)." }],
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored minified MapLibre worker copied from the installed package.
    "public/maplibre-gl-worker.js",
    // Worktree agen lain (salinan repo, bukan kode proyek ini).
    ".claude/**",
  ]),
]);

export default eslintConfig;
