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
- `npm run build` — Full build: registers git hooks, runs the prettier check, validates content, generates `routes.txt` and `src/sitemap.xml`, then `ng build`
- `npm test` — Run tests headless (Karma + Jasmine, ChromeHeadless, no watch)
- `npm run test-browser` — Run tests in interactive Chrome
- `npx ng test --include='**/not-found/*.spec.ts'` — Run a single component's tests
- `npm run prettier` — Auto-format all files
- `npm run serve:ssr:java-commons-lang-ext-site` — Serve the built `dist/` output at localhost:4000

## Architecture

**Module structure:** Root `AppModule` declares only `AppComponent`. All page components are **standalone components**.

**Routing:** Defined in `app-routing.module.ts`: `/` (Home) and the `**` Page not found route. **All routes are lazy-loaded** via `loadComponent`, so each page is its own JS chunk. Static routes carry `data: { title, description }` for SEO.

**SSG / Pre-rendering:** `angular.json` configures `prerender: { routesFile: "routes.txt" }`. Both `routes.txt` and `src/sitemap.xml` are **generated at build time** from committed base files:

- `scripts/build-routes.js` → `routes.txt` from `routes.base.txt` (+ generated routes, none yet)
- `scripts/build-sitemap.js` → `src/sitemap.xml` from `sitemap.base.xml` (+ generated entries, none yet)

Both outputs are gitignored. The build log says `Prerendered N static routes`. **When adding a new static route, add it to `app-routing.module.ts`, `routes.base.txt` and `sitemap.base.xml`.** Otherwise the route works at runtime but isn't pre-rendered or indexed, which hurts SEO.

**SSR (local preview only):** `server.ts` runs an Express server using Angular's `CommonEngine`. The SSR module is `app.module.server.ts`. Production hosting on Cloudflare uses the pre-rendered static output, not this server.

**Styling:** Global styles in `src/styles.scss` combine Angular Material theming with Tailwind CSS. Components use Tailwind utility classes.

- **Tokens** live in `tailwind.config.js`:
  - colours `ink`, `paper`, `rule`, `cobalt`, `status-*` and `night`
  - fonts `serif` (Newsreader), `sans` (Inter) and `mono` (JetBrains Mono)
  - `max-w-site` (1200px)
  - The `primary` colour is the CSS variable `--color-primary`.
- **Fonts are self-hosted** in `src/assets/fonts`: Latin subset, variable weight, SIL OFL 1.1 with their license files. Inter and Newsreader are preloaded in `index.html`. Never add a third-party font or icon link.
- **Shared classes** live in `@layer components` in `styles.scss`: `.z-container`, `.z-eyebrow`, `.z-display` (page H1), `.z-section-title` (H2), `.z-card-title`, `.z-item-title` (H3), `.z-lead`, `.z-btn-primary`, `.z-btn-outline` and `.z-link-arrow`. Use them instead of repeating type styles, so component styles stay under the 2 kB budget.
- **Icons** are SVG strings in `src/app/shared/icons.ts`, registered at start-up with `MatIconRegistry.addSvgIconLiteral` and used as `<mat-icon svgIcon="name" />`.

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
- **Validation:** `scripts/validate-content.js` runs before routes, the sitemap and `ng build`. For now it only checks that the JSON files in `src/assets/data` parse.
- **HTTP transfer cache** (auto-enabled via `provideClientHydration()`) embeds the SSG-time fetch responses into pre-rendered HTML, so client hydration needs no second fetch.
- **`src/.well-known/security.txt`** (RFC 9116) is copied to `/.well-known/`. It points to the Zeplinko security policy. Its `Expires` must stay less than a year ahead: renew it before 2027-11-30, together with zeplinko-site's.
- **Response headers:** `src/_headers` (copied into the build output) sets Cloudflare Pages headers.
  - On every path: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and a same-origin `Content-Security-Policy`.
  - `noindex` for the production `java-commons-lang-ext-site.pages.dev` host. Branch previews are `noindex` by default.
  - The CSP keeps `'unsafe-inline'` for scripts, because Angular's `security.autoCsp` can't be combined with SSR/prerendering.
  - Anything that loads from another origin (analytics, fonts, embeds) needs a CSP change first.
  - The local Express server doesn't apply `_headers`.
- **Brand files:** `favicon.ico`, `favicon.svg` and `apple-touch-icon.png` are the Zeplinko placeholder mark, copied from zeplinko-site.

## SEO

- **Per-route metadata:** each static route in `app-routing.module.ts` carries `data: { title, description }`. `AppComponent` listens for `NavigationEnd` and feeds `SeoService` (`src/app/shared/services/seo.service.ts`).
- **Titles:** Home is `Commons Lang Ext · Explicit success, failure and absence for Java 8+`; every other page is `<title> · Commons Lang Ext`.
- **Dynamic routes** set their metadata in their own component on `ngOnInit` using `SeoService.setMeta(...)`.
- **Canonical URLs** always end in a slash, matching Cloudflare Pages' trailing-slash redirect and the sitemap. The origin is `https://commons-lang-ext.zeplinko.org`.
- **JSON-LD structured data:** a single `<script id="json-ld" type="application/ld+json">` element in `src/index.html` is populated via `SeoService.setStructuredData(...)`. Routes other than `/` clear it.
- **Default OG image:** `/assets/og-image.png` (1200×630 PNG), wired into `index.html` and the SeoService default. It is added with the brand files before launch.
