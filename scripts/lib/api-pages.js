/**
 * The API reference pages, read from the data scripts/build-api.js writes.
 * Used by build-routes.js (every page is prerendered) and build-sitemap.js
 * (only the latest release's pages are listed; older ones are noindex).
 */

const fs = require("node:fs");
const path = require("node:path");

const API_DIR = path.resolve(__dirname, "../../src/assets/api");

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** [{ path, version, latest }] with paths like "/api/core/Try" or "/api/1.2.0/core/Try". */
function apiPages() {
  const versionsFile = path.join(API_DIR, "versions.json");
  if (!fs.existsSync(versionsFile)) {
    throw new Error(
      "src/assets/api/versions.json is missing: run scripts/build-api.js first",
    );
  }
  const { latest, versions } = readJson(versionsFile);
  const pages = [];
  for (const version of versions) {
    const root = version === latest ? "/api" : `/api/${version}`;
    const index = readJson(path.join(API_DIR, version, "index.json"));
    const add = (p) =>
      pages.push({ path: p, version, latest: version === latest });
    add(root);
    for (const pkg of index.packages) {
      add(`${root}/${pkg.name}`);
      for (const type of pkg.types) add(`${root}/${pkg.name}/${type.name}`);
    }
  }
  return pages;
}

module.exports = { apiPages };
