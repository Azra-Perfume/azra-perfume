const fs = require("node:fs");
const vm = require("node:vm");

const stitchSource = fs.readFileSync("stitch/desktop/index.html", "utf8");
const configScript = stitchSource.match(/<script id="tailwind-config">([\s\S]*?)<\/script>/)?.[1];
if (!configScript) throw new Error("Tailwind theme config not found in the approved Stitch source.");

const context = { globalThis: {}, module: { exports: {} } };
vm.runInNewContext(configScript, context, { timeout: 1000 });

module.exports = {
  ...context.module.exports,
  content: ["./index.html", "./products/**/*.html", "./checkout/**/*.{html,js,jsx}", "./admin/**/*.{html,js,jsx}", "./stitch/**/*.html", "./scripts/**/*.js"],
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/container-queries")],
};
