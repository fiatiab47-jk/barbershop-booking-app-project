// eslint.config.mjs: tells ESLint how to check our code
import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,             // the standard set of error-catching rules
  {
    files: ["js/**/*.js", "js/**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",           // we use import and export
      globals: { ...globals.browser } // allows document, window, localStorage, fetch...
    }
  }
];