import { defineConfig } from "eslint/config";
import eslint from "@eslint/js";
import eslintReact from "@eslint-react/eslint-plugin";
import { reactRefresh } from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

// Preview: npx @eslint/config-inspector
export default defineConfig(
  {
    // Global ignores
    ignores: ["dist/", "coverage/", "*.js"],
  },
  eslint.configs.recommended,
  // Use TS config only for TS files: https://stackoverflow.com/a/64488474
  ...tseslint.configs.recommendedTypeChecked.map((config) => ({
    ...config,
    files: ["**/*.ts", "**/*.tsx"],
  })),
  eslintReact.configs["recommended-typescript"],
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2020,
        ...globals.node,
      },
      parserOptions: {
        ecmaVersion: "latest",
        project: ["./tsconfig.json", "./tsconfig.node.json"],
        tsconfigRootDir: import.meta.dirname,
        sourceType: "module",
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: true,
    },
    plugins: {
      "react-refresh": reactRefresh.plugin,
    },
    rules: {
      "@eslint-react/set-state-in-effect": "off",
      "@typescript-eslint/strict-boolean-expressions": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  }
);
