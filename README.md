# Blood Compiler

Blood Compiler (`https://bloodcompiler.devs.dev`) is a 100% client-side online compiler, type-checker, and unit-test playground for the official [Blood programming language](https://github.com/anomalyco/blood), powered by WebAssembly, Astro, TypeScript, CodeMirror 6, and Lucide icons.

- **100% Browser WebAssembly**: Runs the official MIT-licensed `anomalyco/blood` v`0.0.28` K2 query compiler, BIR linker, and virtual machine inside a dedicated browser Web Worker.
- **Zero Backend, Zero Login, Zero Telemetry Leaks**: No execution servers or databases. User source code never leaves the device, shareable links use client-side Deflate URL fragments (`#code=...`), and production GA4 (`G-R1WZ927L7L`) records pathname-only page views.
- **Sub-Second Warm Compilation**: Uses a persistent `std.sys.MemoryVolume` boxed via `std.hot` together with `blood.query.ResidentState` and `StdNamesMemo` so warm `Check`, `Test`, and `Run` actions finish in `0.16s – 1.04s`.
- **Complete Learning & Reference Suite**: Includes 10 runnable Blood examples, a 10-lesson interactive W3Schools-style tutorial (`/learn/`), OS-specific CLI installation guides (`/install/`), language reference tables (`/reference/`), compiler documentation (`/docs/`), features & benchmarks (`/features/`), FAQ (`/faq/`), changelog (`/changelog/`), about (`/about/`), and MIT licenses (`/licenses/`).

## Quick Start

Requires **Node.js 24+**.

```bash
npm ci
npm test
npm run build
```

To run the full end-to-end Chromium verification and Lighthouse audit locally:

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

## Project Configuration (`site.json`)

All site-wide branding, canonical URLs, analytics, and search verification live in `site.json`:

```json
{
  "name": "Blood Compiler",
  "url": "https://bloodcompiler.devs.dev",
  "repository": "https://github.com/Darshan101005/blood-compiler",
  "ga4": "G-R1WZ927L7L",
  "gscVerification": ""
}
```

- **Google Search Console**: When your verification token arrives, paste the token string into `"gscVerification"` in `site.json` and run `npm run build` — `<meta name="google-site-verification" content="..." />` is automatically injected into every generated HTML page and verified by `scripts/verify-dist.mjs`.

## Rebuilding the Blood WebAssembly Engine from Source

The pinned upstream compiler version is stored in `blood-version.json` (`0.0.28`).

1. Obtain a clean checkout of `anomalyco/blood` at tag `v0.0.28` (`BLOOD_SOURCE`), the matching release binary (`BLOOD`), and its `share/blood/std-store` directory (`BLOOD_STD`).
2. Ensure a `wasm32`-capable Clang (`BLOOD_CC`), `wasm-ld` (`BLOOD_WASM_LD`, receiving `--allow-undefined --max-memory=1073741824`), and Binaryen `wasm-opt` (`WASM_OPT` or in `PATH`) are available.
   - On Windows without Visual Studio/Windows SDK, compile `engine/toolchain.c` with Zig (`RUNBLOOD_ZIG`) into `clang.exe` and copy it to `wasm-ld.exe`.
3. Rebuild and verify:

```bash
node scripts/build-engine.mjs
npm test
node engine/examples.mjs
npm run build
```

## Deployment & Operations

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete Cloudflare Pages configuration, `bloodcompiler.devs.dev` CNAME setup, Google Search Console activation, automated daily upstream Blood updates, and instant rollback steps.

## License

MIT License — see [LICENSE](./LICENSE). Blood Compiler is an independent open-source community project and is not affiliated with or endorsed by Anomaly or OpenCode.
