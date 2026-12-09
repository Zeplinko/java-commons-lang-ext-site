/**
 * The guide pages, read from the manifest scripts/build-docs.js writes.
 * Used by build-routes.js and build-sitemap.js.
 */

const fs = require("node:fs");
const path = require("node:path");

const MANIFEST = path.resolve(__dirname, "../../src/assets/docs/manifest.json");

/** ["/docs", "/docs/installation", …] */
function docsPages() {
  if (!fs.existsSync(MANIFEST)) {
    throw new Error(
      "src/assets/docs/manifest.json is missing: run scripts/build-docs.js first",
    );
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  return manifest.sections.flatMap((s) => s.guides.map((g) => g.link));
}

module.exports = { docsPages };
