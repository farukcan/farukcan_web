import { readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwind from "@astrojs/tailwind";

/** Runs after the pages are written, so the built HTML decides what is listed. */
const isIndexed = (url) =>
  !readFileSync(
    new URL(`./dist${new URL(url).pathname}index.html`, import.meta.url),
    "utf8",
  ).includes('<meta name="robots" content="noindex"');

// Static site generated at build time from old.farukcan.dev/api.json.
export default defineConfig({
  site: "https://farukcan.dev",
  output: "static",
  // global.css already includes @tailwind base/components/utilities.
  integrations: [tailwind({ applyBaseStyles: false }), sitemap({ filter: isIndexed })],
  image: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "old.farukcan.dev",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/farukcan/**",
      },
    ],
  },
});
