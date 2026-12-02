import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Allow the idiomatic `const { userId: _u, ...rest } = record`
      // omission pattern and `_`-prefixed intentionally unused values.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          ignoreRestSiblings: true,
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Sibling projects with their own lint/test setups (Phase 2):
    "backend/**",
    "ai-service/**",
    // Phase 4 tooling/artifacts — not application source:
    ".pw-browsers/**",
    "test-results/**",
    "playwright-report/**",
    "tools/**",
  ]),
]);

export default eslintConfig;
