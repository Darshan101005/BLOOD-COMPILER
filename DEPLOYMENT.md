# Deployment, Custom Domain (`devs.dev`) & Operations Guide

> **Safety Gate**: Per repository policy, automated Cloudflare deployment is **disabled by default** (`CLOUDFLARE_DEPLOY_ENABLED` unset) until Darshan reviews the final build and enables deployment / DNS cutover.

---

## 1. Prerequisites & Pre-Launch Verification

All production domain, analytics, and verification settings are pre-configured in `site.json`:

- **Canonical Origin**: `https://bloodcompiler.devs.dev`
- **GitHub Repository**: `https://github.com/Darshan101005/blood-compiler`
- **Google Analytics 4 (production-only, pathname-only)**: `G-R1WZ927L7L`
- **Google Search Console meta token**: `gscVerification` (currently `""` — ready for token drop-in)

Verify locally before deploying:

```bash
npm ci
npm audit --audit-level=moderate
npm test
npm run build
node engine/examples.mjs
```

Confirm chunk sizes satisfy Cloudflare Pages' `25 MiB` per-file limit:
- Every file under `dist/engine/*.wasm` and `dist/engine/*.bin` is chunked at `<= 20 MiB` (`20,971,520` bytes max).

---

## 2. Create Cloudflare Pages Project (When Ready to Deploy)

### Option A — GitHub Actions Direct Upload (Recommended, Pre-Wired in `.github/workflows/deploy.yml`)

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) -> **Workers & Pages** -> **Create** -> **Pages** -> **Use direct upload** (or `wrangler pages project create blood-compiler --production-branch=main`).
2. Name the project **`blood-compiler`** (gives `<project>.pages.dev`, i.e., `blood-compiler.pages.dev`).
3. Create a scoped Cloudflare API Token (**My Profile** -> **API Tokens** -> **Create Custom Token**):
   - Permissions: **Account** -> **Cloudflare Pages** -> **Edit**
   - Account Resources: Include your Cloudflare account.
4. In GitHub (`Darshan101005/blood-compiler` -> **Settings** -> **Secrets and variables** -> **Actions**):
   - Add Repository Secret `CLOUDFLARE_API_TOKEN` = `<your_token>`
   - Add Repository Secret `CLOUDFLARE_ACCOUNT_ID` = `<your_account_id>`
   - Add Repository Variable `CLOUDFLARE_PROJECT_NAME` = `blood-compiler`
   - When ready to go live, add Repository Variable `CLOUDFLARE_DEPLOY_ENABLED` = `true`
5. Trigger **Actions** -> **Cloudflare Pages Deployment** -> **Run workflow** (or push to `main`).
   - Pushes to `main` deploy to production (`bloodcompiler.devs.dev`).
   - Pull requests automatically deploy isolated branch builds (`<branch>.blood-compiler.pages.dev`) after passing all unit, WASM, and Playwright security gates.

### Option B — Cloudflare Git Integration

1. In Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**, select `Darshan101005/blood-compiler`.
2. Configure build settings:
   - **Production branch**: `main`
   - **Framework preset**: `Astro`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variable**: `NODE_VERSION` = `24`

---

## 3. Attach Custom Domain `bloodcompiler.devs.dev` (CNAME Setup)

1. In Cloudflare Dashboard -> **Workers & Pages** -> **`blood-compiler`** -> **Custom domains** -> **Set up a custom domain**:
   - Enter `bloodcompiler.devs.dev` and click **Continue**.
2. Add the DNS CNAME record on `devs.dev` (in the `devs.dev` DNS zone / registrar):
   - **Type**: `CNAME`
   - **Name / Host**: `bloodcompiler`
   - **Target / Value**: `blood-compiler.pages.dev`
   - **TTL**: `Auto` (or `300`)
   - **Proxy status** (if `devs.dev` is on Cloudflare DNS): **Proxied** (orange cloud) for automatic edge Brotli compression and HTTP/3.
3. Wait 1–3 minutes for SSL certificate issuance (`Active`), then verify headers:

```bash
curl -sSI https://bloodcompiler.devs.dev/
curl -sSI https://bloodcompiler.devs.dev/sitemap.xml
curl -sSI https://bloodcompiler.devs.dev/robots.txt
```

Verify response headers match `public/_headers`:
- HTML routes return `Cache-Control: public, max-age=0, must-revalidate`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: no-referrer`.
- `/engine/*.wasm` returns `Content-Type: application/wasm` and `Cache-Control: public, max-age=31536000, immutable`.
- `/engine/*.bin` and `/_astro/*` return `Cache-Control: public, max-age=31536000, immutable`.

---

## 4. Google Search Console (`site.json`) & Sitemap Submission

1. Open [Google Search Console](https://search.google.com/search-console) -> **Add property** -> **URL prefix**: `https://bloodcompiler.devs.dev/`.
2. Choose the **HTML tag** verification method and copy only the `content` token string.
3. Set `"gscVerification": "<YOUR_TOKEN>"` in `site.json`, commit, and push to `main`.
4. Click **Verify** in Google Search Console, then submit `https://bloodcompiler.devs.dev/sitemap.xml` under **Sitemaps**.

---

## 5. Automated Daily Upstream Blood Updates & Rollback

### Daily Upstream Release Pipeline (`.github/workflows/update.yml`)
- Runs daily at `03:20 UTC` (and manually via **Run workflow**).
- Queries `anomalyco/blood/releases/latest`. When a new `0.x.y` release appears:
  1. Verifies the compiler tarball against upstream `SHA256SUMS.txt`.
  2. Clones the matching tag, builds `browser.wasm` in `--release` mode, optimizes with `wasm-opt -O1`, and packs the trimmed K2 `std-store`.
  3. Runs native + WASM 30/30 example verification, unit/security/content WASM tests, Playwright Chromium E2E tests, and Lighthouse gates.
  4. **Fail-safe guarantee**: If any checksum, compiler hook, unit test, Playwright assertion, or Lighthouse score fails, the workflow aborts before committing or deploying — keeping the previous working version live.

### Instant Rollback Procedure
- **Via GitHub Actions**: Go to **Actions** -> **Cloudflare Pages Deployment** -> **Run workflow**, enter the last known-good Git commit SHA or tag into **`rollback_ref`**, and click **Run workflow**.
- **Via Cloudflare Dashboard**: Open **Workers & Pages** -> **`blood-compiler`** -> **Deployments**, click the `...` menu beside any previous green production deployment, and select **Rollback to this deployment** (instant atomic cutover).
