const test = require("node:test");
const assert = require("node:assert/strict");
const {
  extractRegions,
  collectSamples,
  dedent,
} = require("../build-samples.js");

const file = (label, ...lines) => ({ label, source: lines.join("\n") });

test("extracts a region and strips its shared indentation", () => {
  const regions = extractRegions(
    [
      "class A {",
      "    void run() {",
      "        // region demo/one",
      "        int a = 1;",
      "            int b = 2;",
      "        // endregion",
      "    }",
      "}",
    ].join("\n"),
    "A.java",
  );
  assert.deepEqual(regions, [
    { id: "demo/one", line: 3, code: "int a = 1;\n    int b = 2;" },
  ]);
});

test("leaves nested markers out of the outer region", () => {
  const regions = extractRegions(
    [
      "// region outer",
      "a();",
      "// region inner",
      "b();",
      "// endregion",
      "c();",
      "// endregion",
    ].join("\n"),
    "A.java",
  );
  const byId = Object.fromEntries(regions.map((r) => [r.id, r.code]));
  assert.equal(byId.outer, "a();\nb();\nc();");
  assert.equal(byId.inner, "b();");
});

test("rejects a region without endregion, and an endregion without region", () => {
  assert.throws(
    () => extractRegions("// region open\nx();", "A.java"),
    /A\.java:1: region "open" has no endregion/,
  );
  assert.throws(
    () => extractRegions("x();\n// endregion", "A.java"),
    /A\.java:2: endregion without a region/,
  );
});

test("rejects a malformed id", () => {
  assert.throws(
    () => extractRegions("// region Home_Try\nx();\n// endregion", "A.java"),
    /region id "Home_Try"/,
  );
});

test("joins the parts of an id used twice in one file, in order", () => {
  const samples = collectSamples([
    file(
      "A.java",
      "// region demo",
      "int f() { return 1; }",
      "// endregion",
      "void g() {",
      "    // region demo",
      "    f();",
      "    // endregion",
      "}",
    ),
  ]);
  assert.equal(samples.get("demo"), "int f() { return 1; }\n\nf();");
});

test("rejects an id defined in two files, and an empty region", () => {
  assert.throws(
    () =>
      collectSamples([
        file("A.java", "// region demo", "a();", "// endregion"),
        file("B.java", "// region demo", "b();", "// endregion"),
      ]),
    /B\.java:1: region "demo" is also defined in A\.java/,
  );
  assert.throws(
    () =>
      collectSamples([file("A.java", "// region demo", "", "// endregion")]),
    /region "demo" is empty/,
  );
});

test("dedent keeps blank lines and trims trailing spaces", () => {
  assert.deepEqual(dedent(["    a();  ", "", "      b();"]), [
    "a();",
    "",
    "  b();",
  ]);
});
