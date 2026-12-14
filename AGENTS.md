> Workspace style, coding, frontend-taste, and copywriting rules live in `GEMINI.md` and apply on top of this file.

## 1. Project snapshot

- **Framework:** `astro@^7.5.0` (Vite 8 / Lightning CSS), zero UI framework islands (no React/Vue/Svelte).
- **Render mode & adapter:** Default `static` (no `output` key in `astro.config.mjs`) with `@astrojs/vercel@^12.0.1`; individual SSR endpoints opt out with `export const prerender = false`.
- **Styling & animation:** `@tailwindcss/vite@^4.3.5` (`tailwindcss@^4.3.5`), component-imported CSS, `gsap@^3.15.1`, `lenis@^1.3.30`.
- **Tooling & runtime:** `npm` (`package-lock.json`), Node `>=22.23.4` (`tsconfig.json` extends `astro/tsconfigs/strict`), `@astrojs/check@^0.9.12` + `typescript@^6.0.3`.

## 2. Commands

```bash
# Ensure Node >= 22.23.4 (e.g. ~/.nvm/versions/node/v22.23.4/bin) is on PATH
npm install
npm run dev          # Astro dev server (only run build/check on Node >=22.23.4)
npm run check        # Or: npx astro check (tsconfig strict check across .astro/.ts)
npm run build        # astro build -> prerenders static routes + bundles Vercel server adapter
npm run preview      # Preview production output locally
```

*(Note: `package.json` exposes `dev`, `build`, `preview`, `astro`; run `npx astro check && npm run build` before finishing — no lint or unit test runner is configured.)*

## 3. Architecture & system design

```
src/
├── pages/           # index.astro (static) + api/search.ts (prerender=false SSE proxy)
├── layouts/         # Layout.astro (document shell, preload sans.woff2, Lenis + dev FPS)
├── components/      # .astro UI sections & shared primitives (Hero, Enterprise, Journal, etc.)
├── lib/             # Server helpers (decbricks-context.ts builds system instruction)
├── data/            # Build-time JSON data (faqs.json, journal.json) imported directly
├── assets/          # Local images & FG Futurist .woff2 processed by Vite / astro:assets
├── scripts/         # Client ES modules imported from component <script> tags
└── styles/          # Shared CSS files imported by components / index.astro
public/              # Static passthrough files copied untouched to build output
```

- **Flow:** `pages/index.astro` composes `Layout.astro` → section `.astro` components → `src/data/*.json` (at build time) + client `src/scripts/*.js`. Server routes in `src/pages/api/` import `src/lib/` helpers.
- **Add a section:** create `src/components/<Name>.astro`, `src/styles/<name>.css`, optional `src/scripts/<name>.js`, then mount in `src/pages/index.astro`. Put local raster images in `src/assets/` and structured data in `src/data/` (or `src/content.config.ts` if adding Markdown collections).
- **Add a server endpoint:** create `src/pages/api/<route>.ts`, set `export const prerender = false;`, export `APIRoute` handlers returning `Response` (no trailing slash on extension routes).

## 4. Astro rules (verified)

- **Rendering & Vercel adapter:**
  - DO keep `output` as default `static`; opt specific routes/endpoints into SSR with `export const prerender = false`.
  - DON'T add `@astrojs/*` framework packages for small widgets; prefer native `<script>` or custom elements.
- **Islands & zero-JS default:**
  - DO ship static `.astro` HTML + CSS by default; no `client:*` directives exist in this repo.
  - DON'T add `client:load` / `client:only` without need; if framework islands are ever added, prefer `client:visible` / `client:idle` below the fold or `server:defer` for slow server data.
- **Assets & images (`astro:assets`):**
  - DO put raster images in `src/assets/` and render with `<Image />` or `<Picture />` (`alt` required; `width`/`height` inferred from local imports). Use `getImage()` only for server-side CSS backgrounds.
  - DON'T add new raster images to `public/` or omit `width`/`height` on `public/` or remote URLs (Astro skips optimization and cannot infer dimensions for `public/`).
- **Content collections:**
  - DO define collections in `src/content.config.ts` with `defineCollection()`, `glob()`/`file()` loaders (`astro/loaders`), and `z` from `astro/zod`, querying via `getCollection()`/`getEntry()` if scaling markdown/data beyond single JSON imports.
  - DON'T use `Astro.glob()` (removed in Astro v6); use `import.meta.glob()` only for non-collection module globs.
- **Env & secrets (`astro:env` vs `import.meta.env`):**
  - DO know that in Astro v6+, `import.meta.env` values are statically inlined and never type-coerced (`"true"` stays string); migrate `src/pages/api/search.ts` secrets to `env.schema` (`astro/config` `envField`) + `astro:env/server` or `getSecret()`.
  - DON'T expose secrets in `envField` with `context: "client"`, `PUBLIC_` prefix, or client `<script>`.
- **Scripts:**
  - DO use standard `<script>` tags inside `.astro` components (bundled once per page as `type="module"` with TypeScript support); pass frontmatter values cleanly via `data-*` attributes.
  - DON'T use `<script is:inline>` or `define:vars` on `<script>` (opts out of bundling/deduping and re-runs per instance) unless required for dev-only exclusions or third-party CDN scripts. Note: without `<ClientRouter />`, `astro:page-load` is unused; scripts run once on load.
- **Styling (Tailwind v4 + Lightning CSS):**
  - DO import `global.css` (`@import "tailwindcss";`) via Vite plugin `@tailwindcss/vite`, prefer component `<style>` (scoped by default) or explicit `:global()` / `class:list`, and preserve Astro's cascading order.
  - DON'T assume Astro v7/Vite 8 Lightning CSS keeps vendor prefixes (`-webkit-backdrop-filter`) for older browsers — default `cssTarget` is `esnext`; configure `vite.build.cssTarget` if legacy browser prefixes are needed.
- **Astro v7 specifics:**
  - DON'T create `src/fetch.ts` unless intentionally configuring Astro v7 default advanced routing (or configure `fetchFile`).

## 5. Performance budget & checks

- **Default zero-JS:** Avoid adding client JS bundles or UI framework runtimes for static UI.
- **Compositor & blur hygiene:** Keep permanent `will-change` counts low, keep `.px-cursor` SVG `#px-gooey` (`mix-blend-mode: difference`) disabled when idle, and never place `backdrop-filter` over continuously redrawing WebGL2 `<canvas>` elements or animate `blur(calc(...))` on scroll.
- **Images & fonts:** Check every hero/above-the-fold `<Image />` has `width`/`height` (prevent CLS), modern `.webp`/`.avif`, and font preloads only for actively used `.woff2` files (`font-display: swap`).
- **Pre-done verification:** Run `export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"; npx astro check && npm run build` (`0 errors`), verify zero server secrets in `.vercel/output/static/`, and check desktop (`1440×900`) + mobile (`390×844`) in Playwright/preview.

## 6. Code conventions

- **Naming:** PascalCase for `.astro` components (`ServiceCards.astro`); kebab-case for CSS (`search-window.css`), JS (`section-transition.js`), and data (`faqs.json`).
- **Props & types:** Type every `.astro` component's `Astro.props` with `interface Props { ... }`; run `npx astro check` since `astro build`/`dev` skip TS type checking. Update `src/env.d.ts` for `Window` / `App.Locals` augmentations.
- **Cleanup:** Every initializer (`init*` in `src/scripts/`) must return a cleanup function removing window listeners, observers, timers, RAF loops, and WebGL contexts.
- **A11y & SEO minimums:** All `<img>`/`<Image>` require `alt` (`alt=""` for decorative images); buttons/inputs need `aria-label` when icon-only; respect `prefers-reduced-motion: reduce`; keep `<meta name="description">` and semantic landmarks in `Layout.astro`.

## 7. Known debt

1. **Unoptimized `public/` raster images (`<img>` instead of `astro:assets`):** `src/components/Hero.astro` (9 `.hero-photo` `.webp`), `src/components/LogoLoop.astro` (`L40-47`), `src/components/Faqs.astro` (`L42-89`), `src/components/Wall.astro` (`L150-157`), `src/components/Nav.astro` (`L401-404`), `src/components/Enterprise.astro` (`L203`), and `src/styles/journal.css` (`L495,503`) — move local assets to `src/assets/` and render with `<Image />` / `getImage()`.
2. **Missing `width`/`height` on `<img>` (CLS risk):** `src/components/Hero.astro` (`L37-119`, 9 `.hero-photo`) and `src/components/LogoLoop.astro` (`L40-47`) — migrate to `src/assets/` + `<Image />` or add explicit intrinsic `width`/`height`.
3. **Untyped secret env lookup:** `src/pages/api/search.ts` (`L58-61`) falls back across `process.env` and `import.meta.env` — replace with `env.schema` (`envField.string` in `astro.config.mjs`) + `getSecret("GEMINI_API_KEY")` from `astro:env/server`.
4. **Cascade-order CSS imports & global `!important`:** `src/pages/index.astro` (`L16-18`) relies on import ordering of `hero-stitch.css` after `Hero.astro`, and `src/styles/global.css` (`L36-45`) sets `h1, h2, h4 { ... !important }` — merge overrides cleanly into component `<style>` or `hero.css` and drop `!important`.
5. **Missing `site` & canonical/OG metadata:** `astro.config.mjs` omits `site` and `src/layouts/Layout.astro` lacks `<link rel="canonical">` and OpenGraph tags — set `site` in `astro.config.mjs` and generate canonical via `new URL(Astro.url.pathname, Astro.site)`.
6. **Non-typechecking `build` script:** `package.json` (`L10`) runs `astro build` without `astro check` — change `"build": "astro check && astro build"` so TS errors block builds.
7. **Inline dev script & duplicate UI links:** `src/layouts/Layout.astro` (`L38-58`) uses `<script is:inline>` for `#dev-fps`, and AI agent links repeat across `Hero.astro` and `Footer.astro` — acceptable dev guard in `Layout.astro`, extract shared social links if editing either section.
8. **Ephemeral per-instance API rate limit:** `src/pages/api/search.ts` (`L19-36`) uses in-memory `Map` across Vercel serverless cold starts — move to Vercel KV/Upstash if abuse protection must span instances.

## 8. Agent workflow

- **Before coding:** Verify every unfamiliar Astro API against the `astro-docs` MCP (`search_astro_docs`); never guess from memory.
- **Inspect first:** Check `astro.config.mjs`, callers, CSS cascade order, and `src/scripts/` cleanup hooks before editing. Keep diffs minimal.
- **After coding:** Run `npx astro check && npm run build` (using Node `>=22.23.4`) and verify visually/functionally before reporting done. Never modify `GEMINI.md` unless asked.

## 9. Docs index

- [On-demand rendering & `prerender`](https://docs.astro.build/en/guides/on-demand-rendering/#enabling-on-demand-rendering)
- [`@astrojs/vercel` adapter](https://docs.astro.build/en/guides/integrations-guide/vercel/)
- [Islands architecture & client directives](https://docs.astro.build/en/reference/directives-reference/#client-directives)
- [Server islands (`server:defer`)](https://docs.astro.build/en/concepts/islands/#server-islands)
- [Images & `astro:assets`](https://docs.astro.build/en/guides/images/)
- [Content collections (`content.config.ts`)](https://docs.astro.build/en/guides/content-collections/)
- [Environment variables (`astro:env`)](https://docs.astro.build/en/guides/environment-variables/#type-safe-environment-variables)
- [Client-side scripts (`is:inline`, `define:vars`)](https://docs.astro.build/en/guides/client-side-scripts/#script-processing)
- [Styling & Tailwind v4 (`@tailwindcss/vite`)](https://docs.astro.build/en/guides/styling/#tailwind)
- [TypeScript & `astro check`](https://docs.astro.build/en/guides/typescript/#type-checking)
- [Routing & `getStaticPaths()`](https://docs.astro.build/en/guides/routing/#dynamic-routes)
- [Removed `Astro.glob()` (v6)](https://docs.astro.build/en/guides/upgrade-to/v6/#removed-astroglob) & [Astro v7 breaking changes](https://docs.astro.build/en/guides/upgrade-to/v7/#other-breaking-changes)
