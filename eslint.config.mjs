import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Same rules as the old .eslintrc.json ("next/core-web-vitals"), in eslint-config-next 16's native flat format.
export default defineConfig([
  ...nextVitals,
  {
    // New React Compiler rules in eslint-plugin-react-hooks 7 (via eslint-config-next 16).
    // They flag existing, working patterns; kept visible as warnings until refactored.
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
    },
  },
  globalIgnores(["node_modules/**", ".next/**", "out/**", "build/**", "dist/**", "next-env.d.ts"]),
]);
