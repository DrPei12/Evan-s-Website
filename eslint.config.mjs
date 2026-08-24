import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next (globbed so nested worktrees match too):
    "**/.next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "**/node_modules/**",
    "output/**",
    "skills/**",
    "spikes/atlas-renderer-decision/.asset-tools/**",
    "spikes/atlas-renderer-decision/.spark-build/**",
    "spikes/atlas-renderer-decision/dist/**",
    // Exact third-party benchmark sources are hash-pinned evidence, not Atlas code.
    "spikes/atlas-renderer-decision/assets/source/vendor/**",
    // Claude Code worktrees / session build artifacts living under the repo root:
    ".claude/**",
  ]),
  {
    rules: {
      "@next/next/no-img-element": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
