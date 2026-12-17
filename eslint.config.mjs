import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Preserve the upstream coverage engine verbatim when syncing releases.
  { files: ['src/engine/**'], rules: { '@typescript-eslint/no-unused-vars': 'off' } },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "public/adhikar-calculator/dist/**",
    "source-assets/adhikar-calculator/**",
    ".agents/**",
    ".claude/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
