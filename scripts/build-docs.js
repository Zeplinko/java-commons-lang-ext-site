#!/usr/bin/env node
/**
 * Turns the guides in docs/*.md into the data the guide pages show.
 *
 * Guides explain; they don't restate the API. API facts reach a guide only
 * through references the build resolves against the latest release's
 * Javadoc data (src/assets/api, from scripts/build-api.js), so a guide can't
 * name a method that doesn't exist:
 *
 *   {@api Try}                          a type
 *   {@api Try#to}                       a member (fails if overloaded)
 *   {@api Try#recover(Class, Function)} one overload, by parameter types
 *       → a code-formatted link to the API page, with Preview and Deprecated
 *
 *   <!-- api-table: Try#to Try#run -->  a table of members: each linked, with
 *                                       its badges and Javadoc first sentence
 *                                       (a bare name lists every overload)
 *
 * Java code reaches a guide only from the compiled samples (samples/):
 *   <!-- sample: quick-start/try -->    the region, highlighted, with Copy
 * A ```java block in a guide is an error. Other languages (xml, kotlin,
 * groovy, bash) are highlighted at build time.
 *
 * Also:
 *   <!-- install-card -->               the Maven/Gradle install card
 *   <!-- api-changelog -->              every release: headline, date, and the
 *                                       types and methods it added or deprecated,
 *                                       worked out by build-api.js from the jars
 *   <!-- api-deprecations -->           every deprecated method of the latest
 *                                       release, when it was deprecated, and the
 *                                       Javadoc's note on what to use instead
 *   :::note / :::warning … :::          callouts
 *   {{version}} {{groupId}} {{artifactId}}  from the data
 *
 * Each guide starts with front matter:
 *   ---
 *   title: Try
 *   description: One sentence for search engines and the guide list.
 *   section: Getting started | Core types | Utilities | Reference
 *   order: 2
 *   api: core/Try            (optional: the API type this guide is about)
 *   ---
 *
 * Output (git-ignored, rewritten on every run):
 *   src/assets/docs/manifest.json     sections and guides, in order
 *   src/assets/docs/search-index.json guides, their sections, and the latest
 *                                     release's types and members, for search
 *   src/assets/docs/pages/<slug>.json one guide: blocks, headings, prev/next
 *
 * Run automatically by `npm run build` (see build.sh) and before `npm test`,
 * after build-api. Run on demand with `npm run build-docs`.
 */

const fs = require("node:fs");
const path = require("node:path");
const { Marked } = require("marked");
const Prism = require("prismjs");
require("prismjs/components/prism-java");
require("prismjs/components/prism-kotlin");
require("prismjs/components/prism-groovy");
require("prismjs/components/prism-bash");
const {
  collectSamples,
  highlight: highlightJava,
} = require("./build-samples.js");

const ROOT = path.resolve(__dirname, "..");
const DOCS_DIR = path.join(ROOT, "docs");
const API_DIR = path.join(ROOT, "src/assets/api");
const DATA_DIR = path.join(ROOT, "src/assets/data");
const SAMPLES_DIR = path.join(ROOT, "samples/src/test/java");
const OUT_DIR = path.join(ROOT, "src/assets/docs");
const EDIT_BASE =
  "https://github.com/Zeplinko/java-commons-lang-ext-site/edit/staging/docs";

const SECTIONS = ["Getting started", "Core types", "Utilities", "Reference"];
const FRONT_MATTER_FIELDS = {
  title: true,
  description: true,
  section: true,
  order: true,
  api: false,
};
// The guide at /docs itself.
const INDEX_SLUG = "introduction";
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LANGUAGES = {
  xml: "markup",
  html: "markup",
  kotlin: "kotlin",
  kts: "kotlin",
  groovy: "groovy",
  bash: "bash",
  shell: "bash",
  text: null,
};

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

class DocsError extends Error {}

// ---------------------------------------------------------------------------
// Front matter

function parseFrontMatter(source, file) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) throw new DocsError(`${file}: missing front matter (--- … ---)`);
  const meta = {};
  match[1].split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const kv = line.match(/^([a-zA-Z]+):\s*(.*)$/);
    if (!kv)
      throw new DocsError(
        `${file}:${i + 2}: front matter lines are "key: value"`,
      );
    if (!(kv[1] in FRONT_MATTER_FIELDS))
      throw new DocsError(`${file}: unknown front matter field "${kv[1]}"`);
    meta[kv[1]] = kv[2].trim();
  });
  for (const [field, required] of Object.entries(FRONT_MATTER_FIELDS)) {
    if (required && !meta[field])
      throw new DocsError(`${file}: front matter needs "${field}"`);
  }
  if (!SECTIONS.includes(meta.section)) {
    throw new DocsError(
      `${file}: unknown section "${meta.section}" (expected ${SECTIONS.join(", ")})`,
    );
  }
  if (!/^\d+$/.test(meta.order))
    throw new DocsError(`${file}: order must be a whole number`);
  meta.order = Number(meta.order);
  const bodyLine = source.slice(0, match[0].length).split("\n").length;
  return { meta, body: source.slice(match[0].length), bodyLine };
}

// ---------------------------------------------------------------------------
// The API, for {@api} references

/** The latest release's types, with everything a reference needs. */
function loadApi(apiDir = API_DIR) {
  const { latest } = JSON.parse(
    fs.readFileSync(path.join(apiDir, "versions.json"), "utf8"),
  );
  const index = JSON.parse(
    fs.readFileSync(path.join(apiDir, latest, "index.json"), "utf8"),
  );
  const types = new Map();
  for (const pkg of index.packages) {
    for (const summary of pkg.types) {
      const type = JSON.parse(
        fs.readFileSync(
          path.join(apiDir, latest, pkg.name, `${summary.name}.json`),
          "utf8",
        ),
      );
      types.set(`${pkg.name}/${summary.name}`, type);
    }
  }
  return { latest, types };
}

/** Simple parameter type names from a Javadoc anchor: "recover-java.lang.Class-java.util.function.Function-". */
function anchorParams(anchor, name) {
  const inner = anchor.slice(name.length + 1).replace(/-$/, "");
  if (!inner) return [];
  return inner.split("-").map((t) => {
    const simple = t
      .replace(/:A/g, "[]")
      .split(".")
      .filter(Boolean)
      .slice(-1)[0];
    return t.endsWith("...") ? `${simple}...` : simple;
  });
}

/**
 * "(Class, Function)" for a method or constructor; nothing for a field or an
 * enum constant, whose Javadoc anchor is just its name.
 */
function paramList(anchor, memberName) {
  return anchor === memberName
    ? ""
    : `(${anchorParams(anchor, memberName).join(", ")})`;
}

/** "Try.recover(Class, Function)", or "new Container(T)" for a constructor. */
function memberLabel(typeName, memberName, anchor) {
  const simpleType = typeName.split(".").pop();
  if (memberName === simpleType)
    return `new ${typeName}${paramList(anchor, memberName)}`;
  return `${typeName}.${memberName}${paramList(anchor, memberName)}`;
}

const typeRoute = (type) => `/api/${type.shortPackage}/${type.name}/`;

/** Finds a type by its simple name ("Try", "Retryable.Outcome"). */
function findType(api, name, where) {
  const found = [...api.types.values()].filter((t) => t.name === name);
  if (found.length === 0)
    throw new DocsError(`${where}: no type "${name}" in the ${api.latest} API`);
  if (found.length > 1) {
    throw new DocsError(
      `${where}: "${name}" is ambiguous (${found.map((t) => t.package).join(", ")})`,
    );
  }
  return found[0];
}

/** Every member a type offers, its own and inherited, with where it lives. */
function membersOf(api, type) {
  const own = type.sections.flatMap((s) =>
    s.members.map((m) => ({ owner: type, member: m })),
  );
  const inherited = [];
  for (const group of type.inherited) {
    for (const ref of group.members) {
      const m = ref.href && ref.href.match(/^\/api\/([^/]+)\/([^/]+)\/#(.+)$/);
      if (!m) continue;
      const owner = api.types.get(`${m[1]}/${m[2]}`);
      const member =
        owner &&
        owner.sections.flatMap((s) => s.members).find((x) => x.anchor === m[3]);
      if (member && !own.some((o) => o.member.anchor === member.anchor))
        inherited.push({ owner, member });
    }
  }
  return [...own, ...inherited];
}

/**
 * Resolves "Type", "Type#member" or "Type#member(A, B)".
 * Returns { type, owner?, member? }, or throws with what went wrong.
 */
function resolveRef(api, ref, where) {
  const match = ref
    .trim()
    .match(/^([A-Za-z_][\w.]*)(?:#([A-Za-z_]\w*)(?:\(([^)]*)\))?)?$/);
  if (!match)
    throw new DocsError(
      `${where}: "{@api ${ref}}" is not Type, Type#member or Type#member(Params)`,
    );
  const [, typeName, memberName, params] = match;
  const type = findType(api, typeName, where);
  if (!memberName) return { type };
  const candidates = membersOf(api, type).filter(
    (c) => c.member.name === memberName,
  );
  if (candidates.length === 0) {
    throw new DocsError(
      `${where}: ${typeName} has no member "${memberName}" in the ${api.latest} API`,
    );
  }
  if (params === undefined) {
    if (candidates.length > 1) {
      const options = candidates.map(
        (c) =>
          `${memberName}(${anchorParams(c.member.anchor, c.member.name).join(", ")})`,
      );
      throw new DocsError(
        `${where}: ${typeName}#${memberName} is overloaded; name one of: ${options.join(" | ")}`,
      );
    }
    return { type, ...candidates[0] };
  }
  const wanted = params
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const exact = candidates.filter(
    (c) =>
      anchorParams(c.member.anchor, c.member.name).join(",") ===
      wanted.join(","),
  );
  if (exact.length !== 1) {
    const options = candidates.map(
      (c) =>
        `${memberName}(${anchorParams(c.member.anchor, c.member.name).join(", ")})`,
    );
    throw new DocsError(
      `${where}: no ${typeName}#${memberName}(${wanted.join(", ")}); there is ${options.join(" | ")}`,
    );
  }
  return { type, ...exact[0] };
}

function badgesHtml(badges, { since = false } = {}) {
  const out = [];
  if (badges.preview)
    out.push('<span class="z-badge z-badge-preview">Preview</span>');
  if (badges.deprecated)
    out.push('<span class="z-badge z-badge-deprecated">Deprecated</span>');
  if (since && badges.since)
    out.push(
      `<span class="z-badge z-badge-since">Since ${escapeHtml(badges.since)}</span>`,
    );
  return out.length ? ` ${out.join(" ")}` : "";
}

function refHtml(resolved, label) {
  const { type, owner, member } = resolved;
  if (!member) {
    return `<a class="api-ref" href="${typeRoute(type)}"><code>${escapeHtml(label)}</code></a>${badgesHtml(type.badges)}`;
  }
  return `<a class="api-ref" href="${typeRoute(owner)}#${escapeHtml(member.anchor)}"><code>${escapeHtml(label)}</code></a>${badgesHtml(member.badges)}`;
}

/** {@api …} inline references → links. */
function replaceApiRefs(text, api, where) {
  return text.replace(/\{@api\s+([^}]+)\}/g, (_, ref) => {
    const resolved = resolveRef(api, ref, where);
    return refHtml(resolved, ref.trim().replace("#", "."));
  });
}

/** <!-- api-table: Try#to Try#run … --> → a table of those members. */
function apiTable(spec, api, where) {
  const rows = [];
  for (const token of spec.trim().split(/\s+/)) {
    const match = token.match(
      /^([A-Za-z_][\w.]*)#([A-Za-z_]\w*)(?:\(([^)]*)\))?$/,
    );
    if (!match)
      throw new DocsError(
        `${where}: api-table entries are Type#member, got "${token}"`,
      );
    const [, typeName, memberName, params] = match;
    const type = findType(api, typeName, where);
    const found =
      params === undefined
        ? membersOf(api, type).filter((c) => c.member.name === memberName)
        : [resolveRef(api, token, where)];
    if (found.length === 0)
      throw new DocsError(
        `${where}: ${typeName} has no member "${memberName}" in the ${api.latest} API`,
      );
    for (const { owner, member } of found) {
      const label = `${memberName}${paramList(member.anchor, member.name)}`;
      rows.push(
        `<tr><td><a class="api-ref" href="${typeRoute(owner)}#${escapeHtml(member.anchor)}"><code>${escapeHtml(label)}</code></a>${badgesHtml(member.badges, { since: true })}</td>` +
          `<td>${member.firstSentence || ""}</td></tr>`,
      );
    }
  }
  // Each scrollable table is a region; name it after its methods so the
  // labels on a page stay unique.
  const names = [
    ...new Set(
      spec
        .trim()
        .split(/\s+/)
        .map((t) => t.split("#")[1].replace(/\(.*$/, "")),
    ),
  ];
  return (
    `<div class="z-table-wrap" tabindex="0" role="region" aria-label="Methods: ${escapeHtml(names.join(", "))}"><table class="api-table">` +
    '<thead><tr><th scope="col">Method</th><th scope="col">What it does</th></tr></thead>' +
    `<tbody>${rows.join("")}</tbody></table></div>`
  );
}

// ---------------------------------------------------------------------------
// Release history, for the Changelog and Upgrading pages

/** Every release, newest first, with its changes (from build-api.js). */
function loadHistory(apiDir = API_DIR, dataDir = DATA_DIR) {
  const { latest, base, versions } = JSON.parse(
    fs.readFileSync(path.join(apiDir, "versions.json"), "utf8"),
  );
  const releases = JSON.parse(
    fs.readFileSync(path.join(dataDir, "releases.json"), "utf8"),
  );
  return {
    latest,
    base,
    releases: versions.map((version) => ({
      ...releases.find((r) => r.version === version),
      changes: JSON.parse(
        fs.readFileSync(path.join(apiDir, version, "index.json"), "utf8"),
      ).changes,
    })),
  };
}

const shortPkg = (pkg, base) =>
  base && pkg.startsWith(`${base}.`) ? pkg.slice(base.length + 1) : pkg;

function changeLink(ref, version, history) {
  const root = version === history.latest ? "/api" : `/api/${version}`;
  const href = `${root}/${shortPkg(ref.package, history.base)}/${ref.type}/${ref.anchor ? `#${ref.anchor}` : ""}`;
  const label = ref.member
    ? memberLabel(ref.type, ref.member, ref.anchor)
    : ref.type;
  return `<a class="api-ref" href="${escapeHtml(href)}"><code>${escapeHtml(label)}</code></a>`;
}

function longDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** <!-- api-changelog --> → Markdown: one H2 per release. */
function changelogMarkdown(history) {
  return history.releases
    .map(({ version, date, headline, changes }) => {
      const api = version === history.latest ? "/api" : `/api/${version}`;
      const out = [
        `## ${version}`,
        "",
        `${longDate(date)} · ${headline} · [API reference for ${version}](${api})`,
        "",
      ];
      if (!changes) {
        out.push("The first stable release.", "");
        return out.join("\n");
      }
      const list = (title, refs) => {
        if (!refs.length) return;
        out.push(
          `**${title}**`,
          "",
          ...refs.map((r) => `- ${changeLink(r, version, history)}`),
          "",
        );
      };
      list("New types", changes.newTypes);
      list("New methods", changes.newMembers);
      list("Deprecated", changes.deprecated);
      if (
        !changes.newTypes.length &&
        !changes.newMembers.length &&
        !changes.deprecated.length
      ) {
        out.push(`No API changes since ${changes.since}.`, "");
      }
      return out.join("\n");
    })
    .join("\n");
}

/** <!-- api-deprecations --> → a table of the latest release's deprecated members. */
function deprecationsTable(history, api) {
  const deprecatedIn = new Map();
  for (const { version, changes } of [...history.releases].reverse()) {
    for (const ref of changes?.deprecated ?? []) {
      const key = `${shortPkg(ref.package, history.base)}/${ref.type}#${ref.anchor}`;
      if (!deprecatedIn.has(key)) deprecatedIn.set(key, version);
    }
  }
  const rows = [];
  for (const [key, type] of api.types) {
    for (const member of type.sections.flatMap((sec) => sec.members)) {
      if (!member.badges.deprecated) continue;
      const label = memberLabel(type.name, member.name, member.anchor);
      rows.push(
        `<tr><td><a class="api-ref" href="${typeRoute(type)}#${escapeHtml(member.anchor)}"><code>${escapeHtml(label)}</code></a></td>` +
          `<td>${deprecatedIn.get(`${key}#${member.anchor}`) ?? ""}</td>` +
          `<td>${member.deprecatedHtml ?? ""}</td></tr>`,
      );
    }
  }
  return (
    '<div class="z-table-wrap" tabindex="0" role="region" aria-label="Deprecated methods"><table class="api-table">' +
    '<thead><tr><th scope="col">Deprecated</th><th scope="col">In</th><th scope="col">Use instead (from the Javadoc)</th></tr></thead>' +
    `<tbody>${rows.join("")}</tbody></table></div>`
  );
}

// ---------------------------------------------------------------------------
// Search index

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  nbsp: " ",
  "#160": " ",
};

function plainText(html) {
  return String(html || "")
    .replace(/<span class="z-badge[^"]*">[^<]*<\/span>/g, "")
    .replace(/<\/?(?:a|code|em|strong|span|b|i|sup|sub)\b[^>]*>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|nbsp|#160);/g, (_, e) => ENTITIES[e])
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:!?])(?=\s|$)/g, "$1")
    .trim();
}

function snippet(text, max = 160) {
  return text.length <= max
    ? text
    : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

function flags(badges) {
  return (
    (badges.preview ? "p" : "") + (badges.deprecated ? "d" : "") || undefined
  );
}

/**
 * Search entries: { k: kind, t: title, u: in-app URL, s: snippet,
 * p?: parent (guide or type), n?: member name, b?: "p" Preview / "d"
 * Deprecated }. Kinds: guide, section (a guide's H2), type, member.
 */
function searchEntries(guides, api) {
  const entries = [];
  for (const g of guides) {
    const link = guideLink(g.slug);
    entries.push({
      k: "guide",
      t: g.meta.title,
      u: link,
      s: snippet(g.meta.description),
    });
    const html = g.blocks
      .map((b) =>
        b.type === "html" ? b.html : b.type === "sample" ? b.code : "",
      )
      .join("\n");
    const parts = html.split(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/);
    for (let i = 1; i < parts.length; i += 3) {
      entries.push({
        k: "section",
        t: plainText(parts[i + 1]),
        p: g.meta.title,
        u: `${link}#${parts[i]}`,
        s: snippet(plainText(parts[i + 2])),
      });
    }
  }
  for (const type of api.types.values()) {
    const route = typeRoute(type).replace(/\/$/, "");
    entries.push({
      k: "type",
      t: type.name,
      u: route,
      s: snippet(plainText(type.firstSentence)),
      b: flags(type.badges),
    });
    for (const member of type.sections.flatMap((sec) => sec.members)) {
      entries.push({
        k: "member",
        t: memberLabel(type.name, member.name, member.anchor),
        n: member.name,
        p: type.name,
        u: `${route}#${member.anchor}`,
        s: snippet(plainText(member.deprecatedHtml || member.firstSentence)),
        b: flags(member.badges),
      });
    }
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Markdown

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeMarked(state) {
  const marked = new Marked();
  marked.use({
    renderer: {
      heading(token) {
        const inner = this.parser.parseInline(token.tokens);
        if (token.depth === 1)
          throw new DocsError(
            `${state.file}: use the front matter title, not a # heading`,
          );
        const id = slugify(inner);
        if (state.ids.has(id))
          throw new DocsError(
            `${state.file}: two headings make the id "${id}"`,
          );
        state.ids.add(id);
        if (token.depth === 2)
          state.headings.push({ id, label: inner.replace(/<[^>]+>/g, "") });
        return `<h${token.depth} id="${id}">${inner}</h${token.depth}>\n`;
      },
      code(token) {
        const lang = (token.lang || "").trim().toLowerCase();
        if (lang === "java") {
          throw new DocsError(
            `${state.file}: Java code comes from the compiled samples; use <!-- sample: id -->`,
          );
        }
        if (!(lang in LANGUAGES)) {
          throw new DocsError(
            `${state.file}: unsupported code language "${lang || "(none)"}" (use ${Object.keys(LANGUAGES).join(", ")})`,
          );
        }
        const grammar = LANGUAGES[lang];
        const html = grammar
          ? Prism.highlight(token.text, Prism.languages[grammar], grammar)
          : escapeHtml(token.text);
        return `<pre class="z-code z-code-light z-code-block" tabindex="0"><code>${html}</code></pre>\n`;
      },
      table(token) {
        const header = token.header
          .map(
            (c) => `<th scope="col">${this.parser.parseInline(c.tokens)}</th>`,
          )
          .join("");
        const body = token.rows
          .map(
            (row) =>
              `<tr>${row.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`,
          )
          .join("");
        state.tables += 1;
        return `<div class="z-table-wrap" tabindex="0" role="region" aria-label="Table ${state.tables}"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>\n`;
      },
      link(token) {
        const text = this.parser.parseInline(token.tokens);
        const external = /^https?:\/\//.test(token.href);
        const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";
        return external
          ? `<a href="${escapeHtml(token.href)}"${title}>${text}<span aria-hidden="true"> ↗</span><span class="sr-only"> (external)</span></a>`
          : `<a href="${escapeHtml(token.href)}"${title}>${text}</a>`;
      },
    },
  });
  return marked;
}

/** Markdown with callouts, rendered to HTML. */
function renderMarkdown(source, marked) {
  const parts = source.split(
    /^:::(note|warning)[ \t]*\r?\n([\s\S]*?)^:::[ \t]*$/m,
  );
  let html = "";
  for (let i = 0; i < parts.length; i += 3) {
    html += marked.parse(parts[i]);
    if (parts[i + 1]) {
      const kind = parts[i + 1];
      html +=
        `<div class="z-callout-${kind}" role="note"><span class="sr-only">${kind === "note" ? "Note" : "Warning"}: </span>` +
        `<div class="min-w-0">${marked.parse(parts[i + 2])}</div></div>\n`;
    }
  }
  return html;
}

const BLOCK_DIRECTIVE =
  /^<!--\s*(sample|install-card)(?::\s*([^\s>]+))?\s*-->\s*$/m;

/**
 * One guide's body → blocks: { type: 'html', html } | { type: 'sample', id,
 * code, html } | { type: 'install-card' }.
 */
function renderGuide(body, { file, api, samples, vars, history }) {
  const state = { file, ids: new Set(), headings: [], tables: 0 };
  const marked = makeMarked(state);
  let text = body.replace(
    /\{\{(version|groupId|artifactId)\}\}/g,
    (_, k) => vars[k],
  );
  const unknownVar = text.match(/\{\{\s*([^}]+?)\s*\}\}/);
  if (unknownVar)
    throw new DocsError(`${file}: unknown variable {{${unknownVar[1]}}}`);
  text = text.replace(/^<!--\s*api-changelog\s*-->\s*$/m, () => {
    if (!history)
      throw new DocsError(`${file}: api-changelog needs the release history`);
    return changelogMarkdown(history);
  });
  text = text.replace(/^<!--\s*api-deprecations\s*-->\s*$/m, () => {
    if (!history)
      throw new DocsError(
        `${file}: api-deprecations needs the release history`,
      );
    return `\n${deprecationsTable(history, api)}\n`;
  });
  text = text.replace(
    /<!--\s*api-table:([^>]*?)-->/g,
    (_, spec) => `\n${apiTable(spec, api, file)}\n`,
  );
  text = replaceApiRefs(text, api, file);

  const blocks = [];
  const pushHtml = (md) => {
    const html = renderMarkdown(md, marked).trim();
    if (html) blocks.push({ type: "html", html });
  };
  let rest = text;
  for (
    let m = rest.match(BLOCK_DIRECTIVE);
    m;
    m = rest.match(BLOCK_DIRECTIVE)
  ) {
    pushHtml(rest.slice(0, m.index));
    if (m[1] === "sample") {
      const code = samples.get(m[2]);
      if (code === undefined)
        throw new DocsError(`${file}: no sample region "${m[2]}" in samples/`);
      blocks.push({
        type: "sample",
        id: m[2],
        code,
        html: highlightJava(code),
      });
    } else {
      blocks.push({ type: "install-card" });
    }
    rest = rest.slice(m.index + m[0].length);
  }
  pushHtml(rest);
  const leftover = rest.match(
    /<!--\s*(sample|install-card|api-table|api-changelog|api-deprecations)\b[^>]*-->/,
  );
  if (leftover)
    throw new DocsError(`${file}: "${leftover[0]}" must stand on its own line`);
  return { blocks, headings: state.headings };
}

// ---------------------------------------------------------------------------

function readSamples() {
  const files = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name.endsWith(".java"))
        files.push({
          label: path.relative(ROOT, f),
          source: fs.readFileSync(f, "utf8"),
        });
    }
  })(SAMPLES_DIR);
  return collectSamples(files);
}

function guideLink(slug) {
  return slug === INDEX_SLUG ? "/docs" : `/docs/${slug}`;
}

function main() {
  const project = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "project.json"), "utf8"),
  );
  const releases = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "releases.json"), "utf8"),
  );
  const vars = {
    version: releases[0].version,
    groupId: project.maven.groupId,
    artifactId: project.maven.artifactId,
  };
  const api = loadApi();
  const history = loadHistory();
  const samples = readSamples();

  const files = fs
    .readdirSync(DOCS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();
  if (!files.includes(`${INDEX_SLUG}.md`))
    throw new DocsError(
      `docs/${INDEX_SLUG}.md is missing: it is the page at /docs`,
    );
  const guides = files.map((name) => {
    const slug = name.replace(/\.md$/, "");
    const file = `docs/${name}`;
    if (!SLUG.test(slug))
      throw new DocsError(`${file}: file names are kebab-case`);
    const { meta, body } = parseFrontMatter(
      fs.readFileSync(path.join(DOCS_DIR, name), "utf8"),
      file,
    );
    let apiType = null;
    if (meta.api) {
      const type = api.types.get(meta.api);
      if (!type)
        throw new DocsError(
          `${file}: front matter api "${meta.api}" is not a type in the ${api.latest} API`,
        );
      apiType = {
        name: type.fullName,
        qualified: `${type.package}.${type.name}`,
        link: typeRoute(type).replace(/\/$/, ""),
        badges: type.badges,
      };
    }
    return {
      slug,
      file,
      meta,
      apiType,
      ...renderGuide(body, { file, api, samples, vars, history }),
    };
  });
  guides.sort(
    (a, b) =>
      SECTIONS.indexOf(a.meta.section) - SECTIONS.indexOf(b.meta.section) ||
      a.meta.order - b.meta.order,
  );

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT_DIR, "pages"), { recursive: true });
  const manifest = {
    version: vars.version,
    sections: SECTIONS.map((title) => ({
      title,
      guides: guides
        .filter((g) => g.meta.section === title)
        .map((g) => ({
          slug: g.slug,
          title: g.meta.title,
          link: guideLink(g.slug),
        })),
    })).filter((s) => s.guides.length),
  };
  fs.writeFileSync(
    path.join(OUT_DIR, "manifest.json"),
    JSON.stringify(manifest),
  );
  const entries = searchEntries(guides, api);
  fs.writeFileSync(
    path.join(OUT_DIR, "search-index.json"),
    JSON.stringify({ version: vars.version, entries }),
  );
  guides.forEach((g, i) => {
    const near = (o) => o && { title: o.meta.title, link: guideLink(o.slug) };
    const page = {
      slug: g.slug,
      link: guideLink(g.slug),
      title: g.meta.title,
      description: g.meta.description,
      section: g.meta.section,
      api: g.apiType,
      headings: g.headings,
      blocks: g.blocks,
      prev: near(guides[i - 1]),
      next: near(guides[i + 1]),
      editUrl: `${EDIT_BASE}/${g.slug}.md`,
    };
    fs.writeFileSync(
      path.join(OUT_DIR, "pages", `${g.slug}.json`),
      JSON.stringify(page),
    );
  });
  console.log(
    `✓ src/assets/docs: ${guides.length} guide(s) in ${manifest.sections.length} section(s), ${entries.length} search entries, against the ${api.latest} API`,
  );
}

module.exports = {
  parseFrontMatter,
  anchorParams,
  resolveRef,
  replaceApiRefs,
  apiTable,
  changelogMarkdown,
  deprecationsTable,
  renderGuide,
  searchEntries,
  slugify,
  DocsError,
};

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error(`✘ ${err.message}`);
    process.exit(1);
  }
}
