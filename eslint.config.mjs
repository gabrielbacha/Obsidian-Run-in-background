import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  // The .mjs scripts in tests/ drive a live Obsidian; they are not part of the unit tests and have no type information.
  { ignores: ["main.js", "node_modules", "eslint.config.mjs", "esbuild.config.mjs", "tests/**/*.mjs"] },
  {
    files: ["src/**/*.ts", "tests/**/*.ts"],
    languageOptions: {
      globals: { window: "readonly", process: "readonly", FileReader: "readonly" },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
    },
  },
);
