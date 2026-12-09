const test = require("node:test");
const assert = require("node:assert/strict");
const {
  parseFrontMatter,
  anchorParams,
  resolveRef,
  replaceApiRefs,
  apiTable,
  renderGuide,
  slugify,
} = require("../build-docs.js");

// A tiny API in the shape scripts/build-api.js writes.
const badges = (o = {}) => ({ preview: false, deprecated: false, ...o });
const member = (name, anchor, o = {}) => ({
  name,
  anchor,
  firstSentence: `${name} does a thing.`,
  badges: badges(o),
});
const outcome = {
  name: "AbstractOutcome",
  fullName: "AbstractOutcome<D,E>",
  package: "org.example.lib.core",
  shortPackage: "core",
  badges: badges(),
  sections: [{ id: "methods", members: [member("orElse", "orElse-D-")] }],
  inherited: [],
};
const tryType = {
  name: "Try",
  fullName: "Try<T>",
  package: "org.example.lib.core",
  shortPackage: "core",
  badges: badges({ since: "1.2.0" }),
  sections: [
    {
      id: "static-methods",
      members: [
        member("to", "to-java.util.concurrent.Callable-"),
        member("run", "run-org.example.lib.ThrowingRunnable-", {
          preview: true,
          since: "1.3.2",
        }),
      ],
    },
    {
      id: "methods",
      members: [
        member("recover", "recover-java.util.function.Function-"),
        member(
          "recover",
          "recover-java.lang.Class-java.util.function.Function-",
          { since: "1.3.1" },
        ),
        member("old", "old--", { deprecated: true }),
      ],
    },
  ],
  inherited: [
    {
      fromHtml: "",
      members: [
        { name: "orElse", href: "/api/core/AbstractOutcome/#orElse-D-" },
      ],
    },
  ],
};
const API = {
  latest: "2.0.0",
  types: new Map([
    ["core/AbstractOutcome", outcome],
    ["core/Try", tryType],
  ]),
};
const SAMPLES = new Map([["demo/try", 'Try<String> t = Try.to(() -> "x");']]);
const VARS = { version: "2.0.0", groupId: "org.example", artifactId: "lib" };
const render = (body) =>
  renderGuide(body, {
    file: "docs/x.md",
    api: API,
    samples: SAMPLES,
    vars: VARS,
  });

test("reads front matter and refuses what it doesn't know", () => {
  const { meta, body } = parseFrontMatter(
    "---\ntitle: Try\ndescription: About Try.\nsection: Core types\norder: 2\napi: core/Try\n---\nHello",
    "docs/try.md",
  );
  assert.deepEqual(meta, {
    title: "Try",
    description: "About Try.",
    section: "Core types",
    order: 2,
    api: "core/Try",
  });
  assert.equal(body, "Hello");
  assert.throws(
    () => parseFrontMatter("Hello", "docs/a.md"),
    /missing front matter/,
  );
  assert.throws(
    () =>
      parseFrontMatter(
        "---\ntitle: A\ndescription: B\nsection: Core types\norder: 1\nsince: 1.0\n---\n",
        "docs/a.md",
      ),
    /unknown front matter field "since"/,
  );
  assert.throws(
    () =>
      parseFrontMatter(
        "---\ntitle: A\ndescription: B\nsection: Misc\norder: 1\n---\n",
        "docs/a.md",
      ),
    /unknown section "Misc"/,
  );
  assert.throws(
    () =>
      parseFrontMatter(
        "---\ntitle: A\ndescription: B\nsection: Core types\n---\n",
        "docs/a.md",
      ),
    /needs "order"/,
  );
});

test("reads simple parameter types from Javadoc anchors", () => {
  assert.deepEqual(
    anchorParams(
      "recover-java.lang.Class-java.util.function.Function-",
      "recover",
    ),
    ["Class", "Function"],
  );
  assert.deepEqual(
    anchorParams(
      "recover-java.util.function.Function-java.lang.Class...-",
      "recover",
    ),
    ["Function", "Class..."],
  );
  assert.deepEqual(anchorParams("isFailure--", "isFailure"), []);
});

test("resolves types, members, overloads and inherited members", () => {
  assert.equal(resolveRef(API, "Try", "x").type.name, "Try");
  assert.equal(
    resolveRef(API, "Try#to", "x").member.anchor,
    "to-java.util.concurrent.Callable-",
  );
  assert.equal(
    resolveRef(API, "Try#recover(Class, Function)", "x").member.anchor,
    "recover-java.lang.Class-java.util.function.Function-",
  );
  const inherited = resolveRef(API, "Try#orElse", "x");
  assert.equal(inherited.owner.name, "AbstractOutcome");
  assert.equal(inherited.member.anchor, "orElse-D-");
});

test("fails on unknown or ambiguous references, naming the guide", () => {
  assert.throws(
    () => resolveRef(API, "Nope", "docs/x.md"),
    /docs\/x\.md: no type "Nope" in the 2\.0\.0 API/,
  );
  assert.throws(
    () => resolveRef(API, "Try#nope", "docs/x.md"),
    /Try has no member "nope"/,
  );
  assert.throws(
    () => resolveRef(API, "Try#recover", "docs/x.md"),
    /Try#recover is overloaded; name one of: recover\(Function\) \| recover\(Class, Function\)/,
  );
  assert.throws(
    () => resolveRef(API, "Try#recover(String)", "docs/x.md"),
    /no Try#recover\(String\)/,
  );
});

test("turns {@api} into code links with Preview and Deprecated badges", () => {
  assert.equal(
    replaceApiRefs("Use {@api Try#run}.", API, "x"),
    'Use <a class="api-ref" href="/api/core/Try/#run-org.example.lib.ThrowingRunnable-"><code>Try.run</code></a> <span class="z-badge z-badge-preview">Preview</span>.',
  );
  assert.match(
    replaceApiRefs("{@api Try#old}", API, "x"),
    /z-badge-deprecated/,
  );
  assert.match(
    replaceApiRefs("{@api Try}", API, "x"),
    /href="\/api\/core\/Try\/"/,
  );
});

test("builds method tables from the Javadoc, overloads included", () => {
  const html = apiTable("Try#to Try#recover", API, "x");
  const rows = html.match(/<tr><td>/g);
  assert.equal(rows.length, 3, "to, and both recover overloads");
  assert.match(
    html,
    /<code>recover\(Class, Function\)<\/code><\/a> <span class="z-badge z-badge-since">Since 1\.3\.1<\/span>/,
  );
  assert.match(html, /<td>to does a thing\.<\/td>/);
  assert.throws(
    () => apiTable("Try", API, "x"),
    /api-table entries are Type#member/,
  );
});

test("splits a guide into prose, sample and install-card blocks", () => {
  const { blocks, headings } = render(
    "Intro for {{version}}.\n\n## Use it\n\n<!-- sample: demo/try -->\n\nThen install:\n\n<!-- install-card -->\n",
  );
  assert.deepEqual(
    blocks.map((b) => b.type),
    ["html", "sample", "html", "install-card"],
  );
  assert.match(blocks[0].html, /Intro for 2\.0\.0\./);
  assert.equal(blocks[1].code, 'Try<String> t = Try.to(() -> "x");');
  assert.match(blocks[1].html, /token class-name/);
  assert.deepEqual(headings, [{ id: "use-it", label: "Use it" }]);
});

test("keeps Java to the compiled samples", () => {
  assert.throws(
    () => render("```java\nint x = 1;\n```\n"),
    /Java code comes from the compiled samples/,
  );
  assert.throws(
    () => render("<!-- sample: nope -->\n"),
    /no sample region "nope"/,
  );
  assert.match(render("```xml\n<a>1</a>\n```\n").blocks[0].html, /token tag/);
});

test("renders callouts, tables and external links", () => {
  const html = render(
    ":::warning\nCareful with **this**.\n:::\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n[JDK](https://docs.oracle.com/)\n",
  ).blocks[0].html;
  assert.match(
    html,
    /<div class="z-callout-warning" role="note"><span class="sr-only">Warning: <\/span>/,
  );
  assert.match(html, /<strong>this<\/strong>/);
  assert.match(html, /<div class="z-table-wrap"[^>]*><table>/);
  assert.match(
    html,
    /JDK<span aria-hidden="true"> ↗<\/span><span class="sr-only"> \(external\)<\/span>/,
  );
});

test("refuses # headings, duplicate heading ids and unknown variables", () => {
  assert.throws(() => render("# Title\n"), /use the front matter title/);
  assert.throws(
    () => render("## Same\n\n## Same\n"),
    /two headings make the id "same"/,
  );
  assert.throws(() => render("Hi {{nope}}\n"), /unknown variable \{\{nope\}\}/);
});

test("makes heading ids from text", () => {
  assert.equal(
    slugify("Try: exceptions as <code>values</code>"),
    "try-exceptions-as-values",
  );
});

const { changelogMarkdown, deprecationsTable } = require("../build-docs.js");

const HISTORY = {
  latest: "2.0.0",
  base: "org.example.lib",
  releases: [
    {
      version: "2.0.0",
      date: "2026-03-02",
      headline: "Crates",
      changes: {
        since: "1.0.0",
        newTypes: [{ type: "Crate", package: "org.example.lib.core" }],
        newMembers: [
          {
            type: "Try",
            package: "org.example.lib.core",
            member: "run",
            anchor: "run-org.example.lib.ThrowingRunnable-",
          },
        ],
        deprecated: [
          {
            type: "Try",
            package: "org.example.lib.core",
            member: "old",
            anchor: "old--",
          },
        ],
      },
    },
    {
      version: "1.0.0",
      date: "2024-01-05",
      headline: "First stable release",
      changes: null,
    },
  ],
};

test("writes the changelog from each release's changes", () => {
  const md = changelogMarkdown(HISTORY);
  assert.match(
    md,
    /^## 2\.0\.0\n\n2 March 2026 · Crates · \[API reference for 2\.0\.0\]\(\/api\)/,
  );
  assert.match(
    md,
    /\*\*New types\*\*\n\n- <a class="api-ref" href="\/api\/core\/Crate\/"><code>Crate<\/code><\/a>/,
  );
  assert.match(md, /<code>Try\.run\(ThrowingRunnable\)<\/code>/);
  assert.match(
    md,
    /\*\*Deprecated\*\*\n\n- <a class="api-ref" href="\/api\/core\/Try\/#old--"><code>Try\.old\(\)<\/code><\/a>/,
  );
  assert.match(
    md,
    /## 1\.0\.0\n\n5 January 2024 · First stable release · \[API reference for 1\.0\.0\]\(\/api\/1\.0\.0\)\n\nThe first stable release\./,
  );
});

test("lists deprecated methods with the release that deprecated them", () => {
  const withNote = new Map(API.types);
  const tryCopy = JSON.parse(JSON.stringify(tryType));
  tryCopy.sections[1].members[2].deprecatedHtml = "Use <code>run</code>";
  withNote.set("core/Try", tryCopy);
  const html = deprecationsTable(HISTORY, { latest: "2.0.0", types: withNote });
  assert.match(
    html,
    /<tr><td><a class="api-ref" href="\/api\/core\/Try\/#old--"><code>Try\.old\(\)<\/code><\/a><\/td><td>2\.0\.0<\/td><td>Use <code>run<\/code><\/td><\/tr>/,
  );
  assert.equal((html.match(/<tr><td>/g) || []).length, 1);
});

const { searchEntries } = require("../build-docs.js");

test("indexes guides, their sections, and the API's types and members", () => {
  const guide = {
    slug: "try",
    meta: { title: "Try", description: "Keep the exception." },
    blocks: [
      {
        type: "html",
        html: '<p>Intro.</p><h2 id="recovering">Recovering &amp; more</h2><p>Use <code>recover</code> <span class=\"z-badge z-badge-preview\">Preview</span>.',
      },
      { type: "sample", code: "Try.to(() -> 1);" },
      { type: "html", html: "</p>" },
    ],
  };
  const entries = searchEntries([guide], API);
  const by = (t) => entries.find((e) => e.t === t);

  assert.deepEqual(by("Try"), {
    k: "guide",
    t: "Try",
    u: "/docs/try",
    s: "Keep the exception.",
  });
  assert.deepEqual(by("Recovering & more"), {
    k: "section",
    t: "Recovering & more",
    p: "Try",
    u: "/docs/try#recovering",
    s: "Use recover. Try.to(() -> 1);",
  });
  assert.equal(entries.filter((e) => e.k === "type").length, 2);
  assert.deepEqual(by("Try.run(ThrowingRunnable)"), {
    k: "member",
    t: "Try.run(ThrowingRunnable)",
    n: "run",
    p: "Try",
    u: "/api/core/Try#run-org.example.lib.ThrowingRunnable-",
    s: "run does a thing.",
    b: "p",
  });
  assert.equal(by("Try.old()").b, "d");
  assert.equal(by("Try.to(Callable)").b, undefined);
});
