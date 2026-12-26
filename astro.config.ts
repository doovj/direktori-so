import { existsSync } from "node:fs";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

if (existsSync(".env")) process.loadEnvFile(".env");

// Memakai || (bukan ??) karena GitHub Pages mengirim string kosong
// untuk situs yang berada di root domain.
const site = process.env.SITE_URL || "http://localhost:4321";
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  site,
  base,
  output: "static",
  integrations: [mdx(), sitemap()],
});
