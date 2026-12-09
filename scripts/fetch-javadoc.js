#!/usr/bin/env node
/**
 * Downloads the -javadoc.jar of every release in src/assets/data/releases.json
 * from Maven Central, and checks each against the SHA-256 pinned there.
 *
 * The Javadoc is the single source of truth for the API reference: the site
 * never restates API facts by hand. Pinning the hash means a build gets the
 * same bytes every time, or stops.
 *
 * Output:
 *   .cache/javadoc/<artifactId>-<version>-javadoc.jar   -- git-ignored
 * A jar already in the cache with the right hash is reused, so local rebuilds
 * work offline after the first run.
 *
 * Run automatically by `npm run build` (see build.sh) and before `npm test`.
 * Run on demand with `npm run fetch-javadoc`.
 */

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const CACHE_DIR = path.join(ROOT, ".cache/javadoc");
const DATA_DIR = path.join(ROOT, "src/assets/data");
const CENTRAL = "https://repo1.maven.org/maven2";

const sha256 = (bytes) =>
  crypto.createHash("sha256").update(bytes).digest("hex");

function jarName(coords, version) {
  return `${coords.artifactId}-${version}-javadoc.jar`;
}

function jarUrl(coords, version) {
  const group = coords.groupId.replace(/\./g, "/");
  return `${CENTRAL}/${group}/${coords.artifactId}/${version}/${jarName(coords, version)}`;
}

function jarPath(coords, version) {
  return path.join(CACHE_DIR, jarName(coords, version));
}

async function fetchJar(coords, release) {
  const file = jarPath(coords, release.version);
  if (
    fs.existsSync(file) &&
    sha256(fs.readFileSync(file)) === release.javadocSha256
  ) {
    return { file, cached: true };
  }
  const url = jarUrl(coords, release.version);
  let response;
  try {
    response = await fetch(url);
  } catch (err) {
    const why = err.cause?.code ?? err.cause?.message ?? err.message;
    throw new Error(`${release.version}: couldn't download ${url} (${why})`);
  }
  if (!response.ok) {
    throw new Error(`${release.version}: ${url} answered ${response.status}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const actual = sha256(bytes);
  if (actual !== release.javadocSha256) {
    throw new Error(
      `${release.version}: the downloaded Javadoc jar doesn't match releases.json\n` +
        `    expected ${release.javadocSha256}\n    got      ${actual}`,
    );
  }
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const tmp = `${file}.part`;
  fs.writeFileSync(tmp, bytes);
  fs.renameSync(tmp, file);
  return { file, cached: false };
}

/** Throws when a cached jar no longer matches its pinned hash. */
function verifyCached(coords, release) {
  const file = jarPath(coords, release.version);
  const actual = sha256(fs.readFileSync(file));
  if (actual !== release.javadocSha256) {
    throw new Error(
      `${release.version}: ${path.relative(ROOT, file)} doesn't match releases.json\n` +
        `    expected ${release.javadocSha256}\n    got      ${actual}`,
    );
  }
}

async function main() {
  const project = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "project.json"), "utf8"),
  );
  const releases = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "releases.json"), "utf8"),
  );
  let downloaded = 0;
  for (const release of releases) {
    const { cached } = await fetchJar(project.maven, release);
    if (!cached) downloaded++;
  }
  console.log(
    `✓ Javadoc jars: ${releases.length} release(s), ${downloaded} downloaded, ${releases.length - downloaded} from .cache/javadoc`,
  );
}

module.exports = { jarPath, jarUrl, verifyCached, sha256 };

if (require.main === module) {
  main().catch((err) => {
    console.error(`✘ ${err.message}`);
    process.exit(1);
  });
}
