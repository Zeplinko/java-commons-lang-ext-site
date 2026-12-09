#!/usr/bin/env node
/**
 * Generates src/sitemap.xml from sitemap.base.xml (static URLs, hand-maintained)
 * plus a <url> entry for each generated page: every guide (scripts/lib/docs-pages.js)
 * and the latest release's API reference pages (scripts/lib/api-pages.js). Older releases' pages are noindex, so they
 * stay out.
 *
 * Output:
 *   src/sitemap.xml   -- bundled into the build via angular.json assets
 *
 * Run automatically as part of `npm run build` (see build.sh).
 * Run on demand with `npm run build-sitemap`.
 */

const fs = require("node:fs");
const path = require("node:path");
const { apiPages } = require("./lib/api-pages.js");
const { docsPages } = require("./lib/docs-pages.js");

const ROOT = path.resolve(__dirname, "..");
const BASE_FILE = path.join(ROOT, "sitemap.base.xml");
const OUT_FILE = path.join(ROOT, "src/sitemap.xml");
const SITE_ORIGIN = "https://commons-lang-ext.zeplinko.org";

// Content pages to add to the sitemap, as { path, lastmod, priority }. The
// latest release's API pages are listed; older releases' pages are noindex.
function readContentEntries() {
  const releases = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src/assets/data/releases.json"), "utf8"),
  );
  const lastmod = `${releases[0].date}T00:00:00+00:00`;
  const guides = docsPages().map((p) => ({
    path: p,
    lastmod,
    priority: p === "/docs" ? "0.90" : "0.70",
  }));
  const api = apiPages()
    .filter((p) => p.latest)
    .map((p) => ({
      path: p.path,
      lastmod,
      priority: p.path === "/api" ? "0.80" : "0.60",
    }));
  return [...guides, ...api];
}

function urlBlock(entry) {
  return [
    "  <url>",
    `    <loc>${SITE_ORIGIN}${entry.path}/</loc>`,
    `    <lastmod>${entry.lastmod}</lastmod>`,
    `    <priority>${entry.priority}</priority>`,
    "  </url>",
  ].join("\n");
}

function main() {
  if (!fs.existsSync(BASE_FILE)) {
    throw new Error(`Base sitemap not found: ${BASE_FILE}`);
  }
  const base = fs.readFileSync(BASE_FILE, "utf8");
  const closeTag = "</urlset>";
  const closeIdx = base.lastIndexOf(closeTag);
  if (closeIdx === -1) {
    throw new Error(`${BASE_FILE} is missing </urlset>`);
  }

  const entries = readContentEntries();
  const blocks = entries.map(urlBlock).join("\n");

  const head = base.slice(0, closeIdx).replace(/\s*$/, "");
  const tail = base.slice(closeIdx);
  const out = blocks ? `${head}\n${blocks}\n${tail}` : `${head}\n${tail}`;

  fs.writeFileSync(OUT_FILE, out, "utf8");
  console.log(`✓ src/sitemap.xml: base + ${entries.length} content entry(ies)`);
}

try {
  main();
} catch (err) {
  console.error(`✘ ${err.message}`);
  process.exit(1);
}
