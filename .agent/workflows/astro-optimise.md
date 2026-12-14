You are doing a careful optimisation, cleanup, and bug-fix pass on this Astro project (SPA-style: may use View Transitions, client islands, React/Vue/Svelte components, Tailwind or plain CSS, animation libraries like GSAP/Lenis/Framer Motion/Three.js). Goal: smaller, faster, smoother, bug-free codebase with ZERO intentional visual or behavioural change, except fixing things that are clearly broken.

## Ground rules
- Work on a new git branch (`chore/cleanup`). Commit after each phase, and separate bug fixes from cleanup commits so each is revertable.
- Never delete anything you can't prove is unused. If uncertain, list it under "Needs my review".
- Do not change design, copy, routes, URLs, or public behaviour, except to fix a verified bug. For each bug fix, state what was broken, the root cause, and how you verified the fix.
- Do not upgrade major versions or swap frameworks/libraries unless I ask.
- Ask before touching: env files, deployment config, CMS/content schemas, analytics/tracking snippets.
- Measure before and after. No "optimisation" without a number or a clear reproducible symptom.

## Phase 0: Baseline
1. Detect package manager, Astro version, integrations, and output mode from package.json and astro.config.*.
2. Run install, `astro check`, and `astro build`. Record build time, dist size, JS/CSS/image size per page, and all warnings.
3. Map the project: pages, layouts, components, islands (with `client:*` directives), content collections, public assets, global scripts, animation/scroll libraries.
4. Run the dev server and production preview. Capture a baseline for each key page: console errors/warnings, failed network requests, Lighthouse (performance, CLS, LCP, TBT/INP), and a Chrome DevTools Performance trace (FPS, long tasks, layout/paint time) during scrolling and key interactions. Use Playwright/Puppeteer or Lighthouse CLI where possible.

## Phase 1: Dead code detection (report first, then remove)
- Run `npx knip` (or ts-prune/depcheck) and manually trace imports to find:
  - Unused components, layouts, utils, hooks, stores, types, constants, exports
  - Unused npm dependencies (verify not used in config files, scripts, or integrations first)
  - Unused CSS: classes, @keyframes, CSS variables, Tailwind safelist entries, duplicate rules
  - Unused files in `public/` and `src/assets/` (grep every reference, including dynamic paths)
  - Commented-out code, stale TODOs, leftover console.logs, debug code, empty files, unreachable branches
  - Unused frontmatter imports/variables in .astro files
  - Duplicate or near-identical components that can be merged
- Output a table: item | type | evidence | confidence (high/med/low). Remove only high-confidence items.

## Phase 2: Bug and glitch hunt
Find and fix, with reproduction steps and root cause for each:
- **Console/runtime errors**: uncaught exceptions, failed promises, hydration mismatches, 404s/CORS/failed asset requests, missing keys, deprecated API warnings.
- **Layout glitches**: layout shift (CLS) from images/fonts/embeds without dimensions, content jumping on load, FOUC/FOUT, flash of unstyled or wrong-theme content, overflow causing horizontal scroll, z-index/overlap issues, broken sticky/fixed elements, 100vh issues on mobile browsers (use dvh/svh where appropriate).
- **Responsive bugs**: check at 320, 375, 768, 1024, 1440, and 1920px widths for overlap, clipping, unreadable text, tap targets under 44px, and broken menus/sliders.
- **Interaction bugs**: hover effects stuck on touch devices, broken or janky sliders/carousels/accordions/modals, focus traps, scroll-lock not released, anchor links and smooth-scroll offsets, form validation and submission failures.
- **View Transitions / SPA navigation bugs**: scripts running twice or not at all after navigation, stale state between pages, duplicated event listeners, scroll position not restored/reset, animations not re-initialised, persisted elements misbehaving. Check `astro:page-load`, `astro:after-swap`, `transition:persist`, and `data-astro-rerun` usage.
- **Memory and lifecycle leaks**: event listeners, observers (Intersection/Resize/Mutation), timers, rAF loops, GSAP/ScrollTrigger instances, Lenis, WebGL contexts, and video/audio that are never cleaned up on navigation or unmount.
- **Logic and edge-case bugs**: null/undefined access, race conditions, off-by-one errors, incorrect async handling, missing error/empty/loading states, hardcoded values that break on other viewports or locales.
- **Accessibility bugs**: missing alt/labels, broken heading order, low contrast, keyboard navigation failures, missing `prefers-reduced-motion` handling.
- **Cross-browser issues**: flag CSS/JS features unsupported in Safari/Firefox/mobile browsers (check against the project's browserslist) and add fallbacks only where behaviour breaks.
- **SEO/meta bugs**: missing or duplicate titles, descriptions, canonical, OG tags, broken sitemap/robots, broken internal links.

## Phase 3: Runtime performance and frame drops
Profile first, then fix the biggest offenders. For each issue report: symptom, measured cause, fix, before/after numbers.
- **Frame drops/jank**: record Performance traces while scrolling each page and triggering every animation. Find long tasks (>50ms), forced synchronous layouts (layout thrashing: reads/writes interleaved), expensive paints, and dropped frames below 60fps.
- **Animation hygiene**: animate only `transform` and `opacity`; replace animations of width/height/top/left/margin/box-shadow/filter where possible. Use `will-change` sparingly and remove it when not needed. Use `contain`, `content-visibility: auto`, and `contain-intrinsic-size` for offscreen sections.
- **Scroll performance**: debounce/throttle or rAF-batch scroll/resize/mousemove handlers, use passive listeners, replace scroll listeners with IntersectionObserver where possible, make sure only one smooth-scroll/animation loop runs.
- **Heavy effects**: audit large blur/backdrop-filter, big box-shadows, mix-blend-mode, SVG filters, canvas/WebGL, parallax layers, and large fixed-position or full-viewport elements. Reduce, pause when offscreen, or lower quality on low-end devices.
- **Media**: lazy-load below-the-fold images/video/iframes, use `preload="none"` or poster for videos, pause offscreen video, compress oversized assets, avoid autoplaying multiple heavy videos.
- **Main-thread cost**: split long tasks, defer non-critical JS, move heavy work to idle time or Web Workers, remove unused or duplicated third-party scripts, check for large synchronous JSON/parse work.
- **Rendering of frameworks**: look for needless re-renders in React/Vue/Svelte islands (unstable props, missing memoisation, state too high in the tree, context churn).
- **Network/loading**: fix render-blocking CSS/JS, add preload for the LCP image and critical fonts, remove unused preloads, check caching headers/config, eliminate request waterfalls and duplicate requests.
- **Core Web Vitals targets**: LCP < 2.5s, CLS < 0.1, INP < 200ms, TBT low. Report which pages miss and why.

## Phase 4: Astro-specific optimisation
- Islands: check every `client:*` directive. Downgrade (`client:load` → `client:visible`/`client:idle`) or remove if the component is static. Convert non-interactive framework components to plain .astro.
- Images: use `astro:assets` (`<Image />`/`<Picture />`) with width/height, modern formats, proper `loading`/`decoding`/`fetchpriority`. Flag oversized source images.
- Fonts: self-host, preload only used weights/subsets, `font-display: swap`, remove unused @font-face rules and files.
- Scripts: dedupe inline `<script>` blocks, defer or remove unused third-party scripts.
- Styles: consolidate global CSS, remove redundant resets, verify Tailwind content paths so purging works.
- Prefetch/View Transitions config: confirm it's intentional.
- Flag heavy dependencies replaceable by native APIs or lighter alternatives (report size impact; don't swap without approval).
- Remove unused integrations from astro.config.

## Phase 5: Declutter and structure
- Consistent folder structure and naming; co-locate component styles/assets.
- Extract repeated markup into components and repeated values into tokens/constants only where it genuinely reduces code.
- Remove unnecessary wrapper divs, redundant attributes, inline styles duplicating classes.
- Tidy imports, fix TS/ESLint/Prettier issues without repo-wide reformatting.
- Keep semantic HTML, alt text, and meta/SEO tags intact.

## Phase 6: Verify
1. `astro check` and `astro build`: zero new errors or warnings.
2. Run the preview server; click through every route and interaction on desktop and a mobile viewport (throttle CPU 4x and network to Fast 3G for a low-end test). Check for console errors, 404s, layout shifts, and animation regressions, including after multiple SPA navigations back and forth.
3. Re-run the Phase 0 baseline measurements (bundle sizes, build time, Lighthouse, Performance traces) and compare.
4. Before/after screenshots or screen recordings for key pages to confirm no visual regressions.

## Deliverable
A final report with:
- Summary of changes per phase, with commit hashes
- Before/after metrics table (bundle size, build time, Lighthouse/CWV, FPS/long tasks)
- Bugs and glitches found: description | repro steps | root cause | fix | verified?
- Everything removed (files, deps, CSS) with justification
- "Needs my review" list of uncertain items
- Known issues you could not fix, and recommended follow-ups

Start with Phase 0, Phase 1, and the *detection only* parts of Phases 2 and 3. Report findings (bugs, jank hotspots, dead code) and wait for my go-ahead before changing anything.
