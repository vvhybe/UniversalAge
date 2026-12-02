/** @type {import("prettier").Config} */
const config = {
  printWidth: 120,
  plugins: ["prettier-plugin-tailwindcss"],
  // class lists are sorted against the app's own theme, and inside cx() calls too
  tailwindStylesheet: "./src/styles.css",
  tailwindFunctions: ["cx"],
};

export default config;
