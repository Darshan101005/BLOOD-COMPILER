# Contributing to Blood Compiler

Contributions improving documentation clarity, coding exercises, accessibility, browser performance, and upstream Blood `v0.0.28` compatibility are welcome.

## Local Development Setup

Requires **Node.js 24+**.

```bash
git clone https://github.com/Darshan101005/BLOOD-COMPILER.git
cd BLOOD-COMPILER
npm ci
npm test
npm run build
```

To run the full Chromium Playwright end-to-end suite and Lighthouse audit locally:

```bash
npx playwright install chromium
npm run preview -- --port 4321
```

In a second terminal:

```bash
node engine/examples.mjs
node tests/browser.mjs
node tests/compiler.mjs
node scripts/lighthouse-gate.mjs http://localhost:4321/
```

## Repository Standards & Automated Gates

Every pull request must pass `.github/workflows/test.yml`:

1. **No comment lines in owned source files**: `scripts/check-source.mjs` scans `src/`, `engine/`, `scripts/`, `tests/`, `examples/`, and `public/` and rejects `//`, `/*`, `*/`, and `<!--` comment lines. Keep code self-explanatory and place architectural prose in `.md` documents.
2. **Consistent `v0.0.28` version formatting**: Every user-visible and machine-readable Blood version reference across HTML, JSON-LD, badges, tutorial output, RSS, Open Graph images, and `llms.txt` must carry the `v` prefix (`v0.0.28`). `scripts/verify-dist.mjs` rejects bare `0.0.28` occurrences across `dist/`.
3. **Plain engineering copy & banned substrings**: Avoid hype slogans and banned substrings (`/unofficial|sample|demo|preview|not[\s-]+affiliated/i`), enforced across both source and built `dist/` files.
4. **Safe DOM rendering & vector icons**: Render dynamic text strictly via `textContent` (never `innerHTML` or `outerHTML`) and use `@lucide/astro` / `src/icons.ts` vector icons rather than Unicode symbols or CSS triangles.
5. **Real WebAssembly verification**: Every runnable example (`examples/*.blood`), tutorial lesson, reference program, stdlib module, pipeline snippet, and exercise solution must pass `check`, `run`, and `test` against the Blood `v0.0.28` WebAssembly engine during `npm test`.
6. **Commit hygiene**: Write clear, single-line commit messages starting with a capital verb (for example, `Add interactive Blood v0.0.28 exercises and mastery quiz`) without Conventional Commit prefixes.

## Rollback & Release Safety

- **Daily upstream auto-update (`.github/workflows/update.yml`)**: Polls `anomalyco/blood` releases, verifies `SHA256SUMS.txt`, compiles the release WebAssembly bundle, and runs all unit, WASM, Playwright, and Lighthouse gates before committing or deploying. Any failure aborts cleanly without touching `main` or production.
- **Instant production rollback**: See [`DEPLOYMENT.md`](./DEPLOYMENT.md#5-automated-daily-upstream-blood-updates--rollback) to redeploy any previous commit SHA via `rollback_ref` in `.github/workflows/deploy.yml` or via atomic Cloudflare Pages deployment rollback.
