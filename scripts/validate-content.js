#!/usr/bin/env node
/**
 * Validates the content data in src/assets/data.
 *
 * For now this only checks that every JSON file there parses. The data files
 * and their full rules (schema, releases, team, --strict placeholders) arrive
 * with the content model.
 *
 * Run automatically as part of `npm run build` (see build.sh) before routes,
 * the sitemap and the Angular build, so invalid data never reaches a page.
 * Run on demand with `npm run validate-content`.
 */

const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = path.resolve(__dirname, "../src/assets/data");

function main() {
  const files = fs.existsSync(DATA_DIR)
    ? fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"))
    : [];
  for (const file of files) {
    try {
      JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf8"));
    } catch (err) {
      throw new Error(`src/assets/data/${file}: ${err.message}`);
    }
  }
  console.log(`✓ content data: ${files.length} file(s) parse`);
}

try {
  main();
} catch (err) {
  console.error(`✘ ${err.message}`);
  process.exit(1);
}
