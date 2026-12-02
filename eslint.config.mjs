import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  // tests/obsidian-harness.mjs and tests/listing-screenshots.mjs drive a live Obsidian; they are not part of the unit tests.
  { ignores: ["main.js", "node_modules", "eslint.config.mjs", "esbuild.config.mjs", "tests/obsidian-harness.mjs", "tests/listing-screenshots.mjs"] },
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
