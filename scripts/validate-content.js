#!/usr/bin/env node
/**
 * Validates the content data in src/assets/data against the types in
 * src/app/data/interfaces.ts.
 *
 * Errors (fail the build):
 *   - invalid JSON, a missing or mistyped field, or an unknown field
 *   - project.json: an id that isn't kebab-case, an unknown status, a URL
 *     that isn't https
 *   - releases.json: a version that isn't x.y.z, a date that isn't an ISO date
 *     (YYYY-MM-DD), a javadocSha256 that isn't 64 lower-case hex characters,
 *     a duplicate version, or releases not newest first (by version and date)
 *   - team.json: an unknown role, or a malformed or duplicated GitHub handle
 *   - samples/pom.xml: a commons-lang-ext.version other than the latest release,
 *     so the samples always compile against what the site documents
 *   - ZeplinkoMarkComponent: shapes that differ from
 *     src/assets/brand/logo-small.svg, the mark's small drawing
 *
 * With --strict, placeholder text such as "[RELEASE HEADLINE]" anywhere in the
 * data, templates, component code or Markdown under src/ (specs excluded) is
 * an error too. CI runs strict mode only on PRs into production, so
 * placeholders can sit on staging but never ship.
 *
 * Run automatically as part of `npm run build` (see build.sh) before routes,
 * the sitemap and the Angular build, so invalid data never reaches a page.
 * Run on demand with `npm run validate-content` (add `-- --strict` for strict).
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "src");
const DATA_DIR = path.join(SRC_DIR, "assets/data");
const PROJECT_JSON = path.join(DATA_DIR, "project.json");
const RELEASES_JSON = path.join(DATA_DIR, "releases.json");
const TEAM_JSON = path.join(DATA_DIR, "team.json");
const SAMPLES_POM = path.join(ROOT, "samples/pom.xml");
const LOGO_SMALL_SVG = path.join(SRC_DIR, "assets/brand/logo-small.svg");
const MARK_COMPONENT = path.join(
  SRC_DIR,
  "app/shared/components/zeplinko-mark/zeplinko-mark.component.ts",
);
// The attributes that make up the mark's shape, in document order.
const SHAPE_ATTRIBUTE =
  /\b(viewBox|d|cx|cy|r|stroke-width|stroke-linejoin|stroke-linecap|fill-rule)="([^"]*)"/g;
const SAMPLES_VERSION =
  /<commons-lang-ext\.version>([^<]+)<\/commons-lang-ext\.version>/;

const STATUSES = ["active", "incubating", "attic"];
const ROLES = ["Maintainer", "Contributor"];
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SHA256 = /^[0-9a-f]{64}$/;
const GITHUB_HANDLE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
// "[PLACEHOLDER]" or "[RELEASE HEADLINE: free text]": an upper-case label in
// square brackets, optionally followed by a colon and any text.
const PLACEHOLDER = /\[[A-Z][A-Z0-9 _-]*(?::[^\]]*)?\]/g;
const STRICT_EXTENSIONS = new Set([".json", ".html", ".md", ".ts"]);

const PROJECT_FIELDS = {
  id: "string",
  name: "string",
  fullName: "string",
  tagline: "string",
  status: "string",
  javaBaseline: "string",
  license: "object",
  maven: "object",
  repoUrl: "string",
  issuesUrl: "string",
  discussionsUrl: "string",
};
const LICENSE_FIELDS = { name: "string", spdx: "string", url: "string" };
const MAVEN_FIELDS = { groupId: "string", artifactId: "string" };
const RELEASE_FIELDS = {
  version: "string",
  date: "string",
  headline: "string",
  javadocSha256: "string",
};
const TEAM_FIELDS = { github: "string", name: "string?", role: "string" };

function isPlaceholder(value) {
  return typeof value === "string" && value.match(PLACEHOLDER)?.[0] === value;
}

function readJson(file, errors) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    errors.push(`${path.relative(ROOT, file)}: not valid JSON: ${err.message}`);
    return undefined;
  }
}

function readJsonArray(file, errors) {
  const data = readJson(file, errors);
  if (data === undefined) return [];
  if (!Array.isArray(data)) {
    errors.push(`${path.relative(ROOT, file)}: must be a JSON array`);
    return [];
  }
  return data;
}

// Checks required/optional fields, their types, and that no unknown field is
// present (a misspelt optional field would otherwise be dropped silently).
// Returns whether the known fields are present and well-typed, so callers can
// go on to check their values; an unknown field is reported but doesn't stop
// those checks.
function checkShape(value, fields, where, errors) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${where}: must be an object`);
    return false;
  }
  let ok = true;
  for (const [field, spec] of Object.entries(fields)) {
    const optional = spec.endsWith("?");
    const type = spec.replace("?", "");
    const v = value[field];
    if (v === undefined) {
      if (!optional) {
        errors.push(`${where}: missing required field "${field}"`);
        ok = false;
      }
      continue;
    }
    const valid =
      type === "object"
        ? v !== null && typeof v === "object" && !Array.isArray(v)
        : typeof v === type && (type !== "string" || v.trim() !== "");
    if (!valid) {
      errors.push(`${where}: "${field}" must be a non-empty ${type}`);
      ok = false;
    }
  }
  for (const field of Object.keys(value)) {
    if (!(field in fields)) {
      errors.push(`${where}: unknown field "${field}"`);
    }
  }
  return ok;
}

function checkHttpsUrl(value, where, errors) {
  let url;
  try {
    url = new URL(value);
  } catch {
    errors.push(`${where}: "${value}" is not a URL`);
    return;
  }
  if (url.protocol !== "https:") {
    errors.push(`${where}: "${value}" must use https`);
  }
}

function checkIsoDate(value, where, errors) {
  const parsed = new Date(`${value}T00:00:00Z`);
  const valid =
    ISO_DATE.test(value) &&
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value;
  if (!valid) {
    errors.push(`${where}: "${value}" is not an ISO date (YYYY-MM-DD)`);
  }
  return valid;
}

function compareVersions(a, b) {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) return x[i] - y[i];
  }
  return 0;
}

function validateProject(errors) {
  const p = readJson(PROJECT_JSON, errors);
  if (p === undefined) return;
  const where = "project.json";
  if (!checkShape(p, PROJECT_FIELDS, where, errors)) return;

  if (!KEBAB_CASE.test(p.id)) {
    errors.push(`${where}: id "${p.id}" must be kebab-case`);
  }
  if (!STATUSES.includes(p.status)) {
    errors.push(
      `${where}: unknown status "${p.status}" (expected ${STATUSES.join(", ")})`,
    );
  }
  if (!/^\d+$/.test(p.javaBaseline)) {
    errors.push(`${where}: javaBaseline "${p.javaBaseline}" must be a number`);
  }
  if (checkShape(p.license, LICENSE_FIELDS, `${where} license`, errors)) {
    checkHttpsUrl(p.license.url, `${where} license.url`, errors);
  }
  checkShape(p.maven, MAVEN_FIELDS, `${where} maven`, errors);
  for (const field of ["repoUrl", "issuesUrl", "discussionsUrl"]) {
    checkHttpsUrl(p[field], `${where} ${field}`, errors);
  }
}

function validateReleases(errors) {
  const releases = readJsonArray(RELEASES_JSON, errors);
  const seen = new Set();
  let previous = null;

  releases.forEach((r, i) => {
    const where = `releases.json[${i}]${r && r.version ? ` (${r.version})` : ""}`;
    if (!checkShape(r, RELEASE_FIELDS, where, errors)) {
      previous = null;
      return;
    }
    const versionOk = VERSION.test(r.version);
    if (!versionOk) {
      errors.push(`${where}: version "${r.version}" must be x.y.z`);
    }
    if (seen.has(r.version)) {
      errors.push(`${where}: duplicate version "${r.version}"`);
    }
    seen.add(r.version);
    const dateOk = checkIsoDate(r.date, `${where} date`, errors);
    if (!SHA256.test(r.javadocSha256)) {
      errors.push(
        `${where}: javadocSha256 must be 64 lower-case hex characters`,
      );
    }

    // Newest first: each release is older than the one before it.
    if (previous && versionOk && dateOk) {
      if (compareVersions(r.version, previous.version) >= 0) {
        errors.push(
          `${where}: releases must be newest first, but ${r.version} comes after ${previous.version}`,
        );
      } else if (r.date > previous.date) {
        errors.push(
          `${where}: ${r.version} is dated ${r.date}, after ${previous.version} (${previous.date})`,
        );
      }
    }
    previous = versionOk && dateOk ? r : null;
  });

  if (releases.length === 0) {
    errors.push("releases.json: needs at least one release");
  }
  return releases;
}

// The samples compile against the release the site documents: the latest.
function validateSamplesVersion(releases, errors) {
  if (!fs.existsSync(SAMPLES_POM)) {
    errors.push("samples/pom.xml: missing");
    return;
  }
  const match = fs.readFileSync(SAMPLES_POM, "utf8").match(SAMPLES_VERSION);
  if (!match) {
    errors.push("samples/pom.xml: no <commons-lang-ext.version> property");
    return;
  }
  const latest = releases[0]?.version;
  if (latest && match[1] !== latest) {
    errors.push(
      `samples/pom.xml: commons-lang-ext.version is ${match[1]}, but the latest release in releases.json is ${latest}`,
    );
  }
}

function validateTeam(errors) {
  const team = readJsonArray(TEAM_JSON, errors);
  const seen = new Set();

  team.forEach((m, i) => {
    const where = `team.json[${i}]`;
    if (!checkShape(m, TEAM_FIELDS, where, errors)) return;
    if (!ROLES.includes(m.role)) {
      errors.push(
        `${where}: unknown role "${m.role}" (expected ${ROLES.join(", ")})`,
      );
    }
    // A placeholder handle is allowed outside strict mode.
    if (isPlaceholder(m.github)) return;
    if (!GITHUB_HANDLE.test(m.github)) {
      errors.push(
        `${where}: "${m.github}" is not a GitHub handle (no @, letters, digits and hyphens only)`,
      );
    }
    const key = m.github.toLowerCase();
    if (seen.has(key)) errors.push(`${where}: duplicate handle "${m.github}"`);
    seen.add(key);
  });

  return team.length;
}

function validateBrand(errors) {
  const shape = (file) =>
    [...fs.readFileSync(file, "utf8").matchAll(SHAPE_ATTRIBUTE)]
      .map((m) => `${m[1]}=${m[2]}`)
      .join(" ");
  if (shape(MARK_COMPONENT) !== shape(LOGO_SMALL_SVG)) {
    errors.push(
      `${path.relative(ROOT, MARK_COMPONENT)}: the inline mark differs from ${path.relative(ROOT, LOGO_SMALL_SVG)}; copy its shapes across`,
    );
  }
}

function listFiles(dir, extensions) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return listFiles(full, extensions);
      if (entry.name.endsWith(".spec.ts")) return [];
      return extensions.has(path.extname(entry.name)) ? [full] : [];
    })
    .sort();
}

function findPlaceholders(errors) {
  for (const file of listFiles(SRC_DIR, STRICT_EXTENSIONS)) {
    const rel = path.relative(ROOT, file);
    fs.readFileSync(file, "utf8")
      .split(/\r?\n/)
      .forEach((line, i) => {
        for (const match of line.matchAll(PLACEHOLDER)) {
          errors.push(`${rel}:${i + 1}: placeholder ${match[0]}`);
        }
      });
  }
}

function main() {
  const strict = process.argv.includes("--strict");
  const errors = [];

  validateProject(errors);
  const releases = validateReleases(errors);
  validateSamplesVersion(releases, errors);
  const teamCount = validateTeam(errors);
  validateBrand(errors);
  if (strict) findPlaceholders(errors);

  if (errors.length > 0) {
    for (const message of errors) console.error(`✘ ${message}`);
    console.error(`✘ content: ${errors.length} error(s)`);
    process.exit(1);
  }

  console.log(
    `✓ content${strict ? " (strict)" : ""}: project, ${releases.length} release(s), ${teamCount} team member(s)`,
  );
}

main();
