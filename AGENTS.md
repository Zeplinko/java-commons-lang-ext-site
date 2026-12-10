# AGENTS.md

This file provides shared project guidance for coding agents working in this repository. `CLAUDE.md` is a relative symlink to this file.

## Project Overview

The website of **Zeplinko Commons Lang Ext** (`org.zeplinko:commons-lang-ext`, source in [Zeplinko/java-commons-lang-ext](https://github.com/Zeplinko/java-commons-lang-ext)), served at commons-lang-ext.zeplinko.org.

- **Stack:** Angular 22, Tailwind CSS 3 and Angular Material, hosted on Cloudflare Pages.
- **Static Site Generation (SSG):** every route in `routes.txt` (generated at build time from `routes.base.txt` plus generated routes) is pre-rendered into a real `index.html` under `dist/java-commons-lang-ext-site/browser/<route>/`, for SEO, then hydrated in the browser.
- **SSR:** the codebase also includes Express SSR support (`server.ts`). Production serves the static pre-rendered output; the SSR server is used to preview a build locally.

**Origin:** this repo was started from [Zeplinko/zeplinko-site](https://github.com/Zeplinko/zeplinko-site) at commit `43c129d`, and keeps its conventions: build, CI, hooks, SEO, fonts, tokens and headers. The phased plan lives outside the repo, in `commons-lang-ext-site-plan.md`.

## Commands

- `npm start` — Dev server at localhost:4200
- `npm run build` — Full build: registers git hooks, runs the prettier check, validates content, copies the Java samples in, generates `routes.txt` and `src/sitemap.xml`, then `ng build`
- `npm test` — Run tests headless (Karma + Jasmine, ChromeHeadless, no watch); generates the samples first
- `npm run test:scripts` — Run the `node:test` specs for `scripts/`
- `cd samples && ./mvnw verify` — Compile and run the Java samples (needs a JDK 8)
- `npm run fetch-javadoc && npm run build-api` — Download the Javadoc jars and rebuild the API data
- `npm run build-docs` — Rebuild the guide data from `docs/*.md` (after the API data)
- `npm run test-browser` — Run tests in interactive Chrome
- `npx ng test --include='**/not-found/*.spec.ts'` — Run a single component's tests
- `npm run prettier` — Auto-format all files
- `npm run serve:ssr:java-commons-lang-ext-site` — Serve the built `dist/` output at localhost:4000

## Architecture

**Module structure:** Root `AppModule` declares only `AppComponent`. All page components are **standalone components**.

**Routing:** Defined in `app-routing.module.ts`: `/` (Home), the API reference (one route with the `apiMatcher` URL matcher, see below) and the `**` Page not found route. **All routes are lazy-loaded** via `loadComponent`, so each page is its own JS chunk. Static routes carry `data: { title, description }` for SEO.

**SSG / Pre-rendering:** `angular.json` configures `prerender: { routesFile: "routes.txt" }`. Both `routes.txt` and `src/sitemap.xml` are **generated at build time** from committed base files:

- `scripts/build-routes.js` → `routes.txt` from `routes.base.txt`, plus every guide (`scripts/lib/docs-pages.js`) and every API page of every release (`scripts/lib/api-pages.js`)
- `scripts/build-sitemap.js` → `src/sitemap.xml` from `sitemap.base.xml`, plus every guide and the latest release's API pages (older releases are `noindex`)

Both outputs are gitignored. The build log says `Prerendered N static routes`. **When adding a new static route, add it to `app-routing.module.ts`, `routes.base.txt` and `sitemap.base.xml`.** Otherwise the route works at runtime but isn't pre-rendered or indexed, which hurts SEO.

**SSR (local preview only):** `server.ts` runs an Express server using Angular's `CommonEngine`. The SSR module is `app.module.server.ts`. Production hosting on Cloudflare uses the pre-rendered static output, not this server.

**Styling:** Global styles in `src/styles.scss` combine Angular Material theming with Tailwind CSS. Components use Tailwind utility classes.

- **Tokens** live in `tailwind.config.js`:
  - the Zeplinko colours `ink`, `paper`, `rule`, `cobalt`, `status-*` and `night`
  - **the project accent** `accent`, `accent-dark` and `accent-soft`. These are CSS variables (`--color-accent*` in `:root` in `styles.scss`), so another project site changes three values. Links, focus rings, the primary button and the eyebrow use the accent, not cobalt.
  - `chip`, `code-*` (the dark code panel and its tabs) and `callout-*`
  - fonts `serif` (Newsreader), `sans` (Inter) and `mono` (JetBrains Mono)
  - `max-w-site` (1200px, Home) and `max-w-docs` (1280px, docs and API pages)
- **Fonts are self-hosted** in `src/assets/fonts`: Latin subset, variable weight, SIL OFL 1.1 with their license files. Inter and Newsreader are preloaded in `index.html`. Never add a third-party font or icon link.
- **Shared classes** live in `@layer components` in `styles.scss`. Use them instead of repeating styles, so component styles stay under the 2 kB budget:
  - **Type:** `.z-container`, `.z-eyebrow`, `.z-display` (page H1), `.z-section-title` (H2), `.z-card-title`, `.z-item-title` (H3), `.z-lead`
  - **Buttons and links:** `.z-btn-primary`, `.z-btn-outline`, `.z-link-arrow`
  - **Chips and badges:** `.z-chip`, and `.z-badge` with `-preview`, `-since` or `-deprecated`
  - **Callouts:** `.z-callout-note` and `.z-callout-warning`
  - **Code:** `.z-code` with `.z-code-dark` or `.z-code-light`. These colour Prism's token classes, which are added at build time.
- **Icons** are SVG strings in `src/app/shared/icons.ts`, registered at start-up with `MatIconRegistry.addSvgIconLiteral` and used as `<mat-icon svgIcon="name" />`.

**Site chrome,** in `AppComponent`, around every page:

- **`ZeplinkoBarComponent`:** the dark "A Zeplinko project" strip linking to zeplinko.org. On phones it shows only "All projects".
- **`ProjectHeaderComponent`:** the wordmark, then Docs, API reference, Releases (`/#releases`), Community (`/#community`) and Source.
  - Below `md` it collapses into a menu button and a panel under the header.
  - The panel closes on navigation and on Escape, which also returns focus to the button.
- **`ProjectFooterComponent`:** whose project this is, and the four links every Zeplinko project site carries: License, Security, Code of Conduct, Privacy.
- **Width:** routes with `data.layout: 'docs'` switch all three to the 1280px width.
- **Zeplinko URLs:** they live in `src/app/shared/links.ts`.

**Shared components** in `src/app/shared/components/`:

- `StatusBadgeComponent` (`status` input) and `ApiBadgesComponent`. The badges come from `ApiBadges`, which is worked out from the Javadoc, never typed by hand.
- **`TabsComponent`:** WAI-ARIA tabs with manual activation. The arrow keys, Home and End move focus; Enter, Space or a click selects. The panel is the projected content, and an element with the `tabs-actions` attribute sits at the end of the tab row.
- **`CodeBlockComponent`:** shows build-time highlighted HTML through `[innerHTML]`. The sanitizer keeps Prism's spans and classes, so no bypass is needed.
- **`CopyButtonComponent`:** uses the Clipboard API and announces "Copied" in a polite live region. If the clipboard refuses, it selects the code instead.
- **`InstallCardComponent`:** the dependency snippet for Maven, Gradle Kotlin DSL and Gradle Groovy DSL, built from the coordinates and the latest version, with Copy.
  - The chosen tool lives in `BuildToolService`, so every install card on the site follows it during a visit.
  - It is not stored in cookies or local storage.

**API reference (`src/app/api/`):** pages for every release, built only from the API data (see "API data" below).

- **URLs:**
  - `/api`, `/api/<package>` and `/api/<package>/<Type>` for the latest release
  - the same under `/api/<version>/` for older ones
  - `apiMatcher` and `apiPath` in `src/app/shared/utils/api-routes.ts`. A version starts with a digit; a package never does.
- **`ApiPageComponent`:**
  - Shows the index, a package or a type: summary tables per section, inherited members, and member details with the Javadoc's own anchors.
  - Unknown packages, types or versions show the 404 with `noindex`.
- **Version switcher:** keeps the type (and its anchor) when the chosen release has it, otherwise goes to that release's index (`switchTarget`).
- **Older releases:** a banner and `noindex`.
- **Generated HTML:**
  - It is shown through `TrustedHtmlPipe` (`bypassSecurityTrustHtml`). That is safe only because `build-api.js` stripped it; never use the pipe for anything a visitor or third party wrote.
  - `RouterLinksDirective` (`appRouterLinks`) sends clicks on internal links in it through the router.
  - `.z-links` underlines links in generated text.
  - `.z-prose` styles Javadoc descriptions.
- **Docs layout (`src/app/docs/`):** `DocsLayoutComponent` is shared by the API pages and the guides.
  - At `xl`: sidebar, main column (up to 760px) and "On this page".
  - Below `xl`: "On this page" folds into a disclosure at the top.
  - Below `lg`: the sidebar folds into a disclosure too. A link chosen in a disclosure closes it.
  - Routes set `data.layout: 'docs'` for the 1280px chrome.
- **Late anchors:** guide and API pages fetch their content after navigation ends, too late for the router's `anchorScrolling`. `LateAnchorService` waits up to five seconds for a missing `#fragment` to appear, then scrolls to it with the router's offset.
- **Search (`DocsSearchComponent`):**
  - It is in the header on docs and API pages: inline from `xl`, and below that a search button opens a row under the header.
  - It searches `search-index.json`, which `build-docs.js` writes: each guide, each guide's H2 sections, and every type and member of the latest release. Snippets are plain text: the guide description, the section's opening text, or the Javadoc first sentence.
  - The index loads the first time the box gets focus. Ranking is in `shared/utils/search.ts`: every word must match. `Type#member` or `Type.member` goes straight to members.
  - It is a WAI-ARIA combobox: arrow keys, Enter, Escape, `aria-activedescendant`, and a polite live region with the result count. `/` focuses it unless the reader is typing in another field.

**Guides (`docs/*.md` → `src/app/docs/`):** Markdown in this repo, turned into page data at build time by `scripts/build-docs.js`. They are shown by `GuidePageComponent` on the docs layout at `/docs` (the Introduction) and `/docs/<slug>`.

- **Front matter:** `title`, `description`, `section` (Getting started | Core types | Utilities | Reference), `order`, and optionally `api` (`package/Type`, the type the guide is about). Unknown fields fail the build.
- **Guides never restate the API.** API facts arrive only through references the build resolves against the latest release's Javadoc data. A wrong name fails the build:
  - `{@api Type}`, `{@api Type#member}`, or `{@api Type#member(Param, Types)}` for overloads. Inherited members resolve to their owner.
  - `<!-- api-table: Type#a Type#b -->` makes a table of members with their badges and Javadoc first sentence. A bare name lists every overload.
- **Java code comes only from `samples/`:** `<!-- sample: id -->`. A ```java block is an error. Other fences (xml, kotlin, groovy, bash, text) are highlighted at build time.
- **Also available:** `<!-- install-card -->`, `:::note` / `:::warning` callouts, and `{{version}}`, `{{groupId}}` and `{{artifactId}}`.
- **Generated reference pages:**
  - `<!-- api-changelog -->` writes every release: headline, date, and the types and methods it added or deprecated (the diff build-api.js works out between consecutive jars).
  - `<!-- api-deprecations -->` writes a table of the latest release's deprecated methods, the release that deprecated each, and the Javadoc's note on what to use instead.
  - The Changelog and Upgrading guides use them, so only each release's headline is written by hand.
- **Output:** the git-ignored `src/assets/docs/` (`manifest.json`, `pages/<slug>.json` and `search-index.json`). Each guide becomes blocks: prose HTML, a sample (with Copy), or the install card.
- **Adding a guide:** add one Markdown file. It joins the sidebar, prev/next, `routes.txt` and the sitemap on its own.
- **"Edit this page on GitHub"** opens `docs/<slug>.md` on `staging`.

**Home (`src/app/home/`):** hero (chips, H1, lead, buttons, install card), the dark example panel (hidden on phones), the plain-Java vs Try comparison, "What's inside", Releases (`#releases`), Project facts and Community (`#community`).

- **From the data:** the chips, versions, coordinates, team and links.
- **From `samples/`:** every code example.
- **What's inside** is listed in `home/whats-inside.ts`. Each entry names its API type (`package/Type`); its Preview badge comes from the latest release's API data.
- **First mention:** the lead names the project by its `fullName` ("Zeplinko Commons Lang Ext"), as the Foundation's project-site checklist asks.
- **JSON-LD:** Home sets a `SoftwareSourceCode` block.
- `ZeplinkoMarkComponent`: the Zeplinko mark.

**Responsive design:** All pages must work on both desktop and mobile. Use Tailwind responsive breakpoints (`sm:`, `md:`, `lg:`, `xl:`), and never build desktop-only layouts.

## Commit Message Format

Enforced by git hook (`.githooks/commit-msg`):

```
<type>: #<issue-id> | <description>
```

Types: `feature`, `fix`, `build`, `refactor`, `performance`, `docs`, `test`, `style`, `setup`

Example: `feature: #14 | Initial project setup`

## Branches and CI

- **Branch flow:** work branches open PRs into `staging`; `staging` is released to `production` through a PR. Both branches accept only merge commits.
- **CI:** GitHub Actions (`.github/workflows/build_pr.yml`) runs `npm ci` → `npm test` → `npm run build`. It runs on PRs to `staging` and `production`, and to `phase-*` branches so stacked PRs are checked too. Node 24.19.0, read from `.nvmrc`.
- **SHA-256 object IDs:** the repository uses them (`git rev-parse --show-object-format` prints `sha256`). `actions/checkout` supports that only from v6.0.3, so the workflow uses `actions/checkout@v7`. Older versions fail at checkout with `couldn't find remote ref <64-hex id>`.
- **Cloudflare Pages:** project `java-commons-lang-ext-site`, production branch `production`. There is no staging domain: `staging` and other branches are checked on their branch URLs, such as `staging.java-commons-lang-ext-site.pages.dev`.

## Key Details

- **Dependencies:** Use exact versions for direct dependencies and dev dependencies. Keep `package.json` and `package-lock.json` in sync when updating them; `.npmrc` saves exact versions for npm installs.
- **Change detection:** All components use `OnPush`. Keep template-visible async state in signals or explicitly mark the component for checking, and replace object or array inputs when their values change.
- **Dependency injection:** Use constructor injection for class dependencies in components and services. Use `@Inject(...)` for tokens such as `DOCUMENT` and `PLATFORM_ID`. Tests use `TestBed.inject(...)` to retrieve dependencies from the test injector.
- **Subscriptions:** components clean up RxJS subscriptions with `takeUntilDestroyed()`.
- **Content data** lives in `src/assets/data`, typed by `src/app/data/interfaces.ts`:
  - **`project.json`:** one `ProjectInfo` object: `id`, `name`, `fullName` (`Zeplinko Commons Lang Ext`, used on first mention), `tagline`, `status`, `javaBaseline`, `license`, `maven` coordinates, and the repo, issues and Discussions Q&A URLs.
  - **`releases.json`:** stable releases, **newest first**, each with `version`, `date` and `headline`.
    - `date` is the day the release reached Maven Central: the POM's `Last-Modified` there.
    - `headline` is one user-facing line.
    - `javadocSha256` is the SHA-256 of the release's `-javadoc.jar` on Central; it pins the jar the API pages are built from.
    - The latest release is `releases[0]` and is never stored a second time.
  - **`team.json`:** `TeamMember`s, with GitHub `github` handle (no `@`), optional `name`, and `role` (`Maintainer` | `Contributor`).
- **DataService** (`src/app/shared/services/data.service.ts`) exposes `project$`, `releases$` and `team$`. Each file is fetched once and cached via `shareReplay({ bufferSize: 1, refCount: false })`. Helpers in `src/app/shared/utils/releases.ts`: `latestRelease`, `recentReleases` and `installSnippet` (Maven, Gradle Kotlin, Gradle Groovy).
- **Test fixtures** (`PROJECT_FIXTURE`, `RELEASE_FIXTURES`, `TEAM_FIXTURES`) and a `STUB_DATA_SERVICE` are in `src/app/data/test-fixtures.ts`.
- **Validation:** `scripts/validate-content.js` runs before routes, the sitemap and `ng build`. These errors fail the build:
  - invalid JSON, or missing, mistyped or unknown fields
  - a non-kebab id, an unknown status, a non-https URL
  - a version that isn't `x.y.z`, a non-ISO date, or a SHA-256 that isn't 64 hex characters
  - duplicate versions, or releases not newest first
  - bad team roles or handles
  - `--strict` also fails on placeholder text like `[RELEASE HEADLINE]` in `src/**/*.{json,html,md,ts}` (specs excluded). CI runs it only on PRs into `production`.
- **Java samples:** every Java example on the site is real code in `samples/`, a Java 8 Maven project (`samples/pom.xml`, Maven wrapper copied from the library repo).
  - **Tests:** each example is a JUnit test that runs the code and asserts what the page says it does.
  - **Compiler settings:** `-Xlint:deprecation,unchecked -Werror`, so a sample can't use a deprecated API.
  - **The library version:** `samples/pom.xml`'s `commons-lang-ext.version` must equal the latest release in `releases.json`; `validate-content` checks it.
  - **CI:** the `samples` job runs `./mvnw -B verify` on Corretto 8.
  - **Running them locally:** `cd samples && JAVA_HOME=<a JDK 8> ./mvnw verify`.
- **Sample regions:** the code between `// region <id>` and `// endregion` in a sample file is the sample `<id>`.
  - Ids are lower-case words joined by `-` or `/`, such as `home/try`.
  - An id used twice in one file (a method, then a call to it) is joined into one sample with a blank line between the parts.
  - `scripts/build-samples.js` (run by `build.sh` and before `npm test`) extracts them, removes the shared indentation, highlights them with Prism at build time, and writes the git-ignored `src/app/generated/samples.ts`. Import `SAMPLES` from there; a `SampleId` type makes an unknown id a compile error.
  - Keep stubs (fake loaders, clients, loggers) outside the regions, so the site shows only what a reader would write.
- **API data: the Javadoc is the single source of truth.** API facts never get typed into the site. Signatures, descriptions, parameters, Preview, Deprecated and Since all come from the `-javadoc.jar` of each release on Maven Central.
  - **`scripts/fetch-javadoc.js`:** downloads every release's jar into the git-ignored `.cache/javadoc/`. Each jar must match the `javadocSha256` in `releases.json`; a mismatch stops the build. A cached jar with the right hash is reused, so rebuilds work offline. `NODE_USE_ENV_PROXY=1` lets it use `HTTPS_PROXY` where one is set.
  - **`scripts/build-api.js`:**
    - checks each jar was made by **JDK 8 javadoc**, which every release so far was, and stops otherwise
    - parses the type and package-summary pages with `linkedom`
    - strips the HTML to content markup (no scripts, styles or `on*` attributes)
    - rewrites links to the site's routes: `/api/<package>/<Type>/#<anchor>` for the latest release, `/api/<version>/…` for older ones. `<package>` drops the base package `org.zeplinko.commons.lang.ext`, and anchors keep the Javadoc's own names.
    - works out the badges: Since (the first release whose jar has the item; none for the first release), Preview (`@Preview` in the signature) and Deprecated
    - lists each release's new types, new members and newly deprecated members
  - **Output:** the git-ignored `src/assets/api/` (`versions.json`, `<version>/index.json`, and `<version>/<package>/<Type>.json`).
  - **When it runs:** both scripts run in `build.sh` and before `npm test`.
- **Script tests:** the scripts in `scripts/` have their own `node:test` specs in `scripts/test/`, run with `npm run test:scripts` (also in CI).
- **Adding a release:** add it at the top of `releases.json`, and set the same version in `samples/pom.xml`. The date and SHA-256 come from Central: the POM's `Last-Modified`, and `commons-lang-ext-<v>-javadoc.jar.sha256`.
- **HTTP transfer cache** (auto-enabled via `provideClientHydration()`) embeds the SSG-time fetch responses into pre-rendered HTML, so client hydration needs no second fetch.
- **`src/.well-known/security.txt`** (RFC 9116) is copied to `/.well-known/`. It points to the Zeplinko security policy. Its `Expires` must stay less than a year ahead: renew it before 2027-11-30, together with zeplinko-site's.
- **Response headers:** `src/_headers` (copied into the build output) sets Cloudflare Pages headers.
  - On every path: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and a same-origin `Content-Security-Policy`.
  - `noindex` for the production `java-commons-lang-ext-site.pages.dev` host. Branch previews are `noindex` by default.
  - The CSP keeps `'unsafe-inline'` for scripts, because Angular's `security.autoCsp` can't be combined with SSR/prerendering.
  - Anything that loads from another origin (analytics, fonts, embeds) needs a CSP change first.
  - The local Express server doesn't apply `_headers`.
- **The Zeplinko mark** has two drawings, both copied unchanged from Zeplinko/zeplinko-site, which is the single source of the logo (its AGENTS.md has the usage rules):
  - `src/assets/brand/logo.svg` for 24 px and up (the OG card and the home-screen icon)
  - `src/assets/brand/logo-small.svg` for under 24 px (the favicons, and `ZeplinkoMarkComponent` at 18 and 20 px). `validate-content` fails the build if the component's shapes drift from this file.
  - TODO: take both files from zeplinko-site instead of keeping copies, once zeplinko.org serves them. Pin the URL and SHA-256 the way `releases.json` pins the javadoc jars, and fetch and check them in `build-brand`, so a logo change arrives here as a reviewed PR.
- **Brand files:** `npm run build-brand` (`scripts/build-brand.js`) makes them from the two drawings: `favicon.svg` (the small mark, ink or white to match the browser's theme), `apple-touch-icon.png` (the large mark in white on ink), `src/favicon.ico` (the small mark on an ink tile) and the OG card `src/assets/og-image.png`.
  - The card's name, tagline and coordinates come from `project.json` and `HOME_TAGLINE` in `seo.service.ts`. Run the script again after changing any of them, or the mark.
  - It needs Chrome (`CHROME_BIN`, or the default macOS path) and macOS's `sips`. It is not part of `npm run build`; the outputs are committed.

## SEO

- **Per-route metadata:** each static route in `app-routing.module.ts` carries `data: { title, description }`. `AppComponent` listens for `NavigationEnd` and feeds `SeoService` (`src/app/shared/services/seo.service.ts`).
- **Titles:** Home is `Commons Lang Ext · Explicit success, failure and absence for Java 8+`; every other page is `<title> · Commons Lang Ext`.
- **Dynamic routes** set their metadata in their own component on `ngOnInit` using `SeoService.setMeta(...)`.
- **Canonical URLs** always end in a slash, matching Cloudflare Pages' trailing-slash redirect and the sitemap. The origin is `https://commons-lang-ext.zeplinko.org`.
- **JSON-LD structured data:** a single `<script id="json-ld" type="application/ld+json">` element in `src/index.html` is populated via `SeoService.setStructuredData(...)`. Routes other than `/` clear it.
- **Default OG image:** `/assets/og-image.png` (1200×630 PNG, made by `build-brand.js`), wired into `index.html` (with its size and alt text) and the SeoService default.
