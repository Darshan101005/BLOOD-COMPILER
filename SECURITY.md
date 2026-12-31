# Security Policy

## Supported Versions

Blood Compiler tracks the latest upstream `anomalyco/blood` release pinned in [`blood-version.json`](./blood-version.json) (`v0.0.28`). Security fixes apply to the `main` branch deployed at `https://bloodcompiler.devs.dev`.

| Component | Pinned Version | Status |
| --- | --- | --- |
| Blood Compiler Web Studio | `1.0.0` (`main`) | Supported |
| Freestanding Blood K2 & BIR VM (`anomalyco/blood`) | `v0.0.28` | Supported |

## Sandbox & Threat Model

1. **Client-Side WebAssembly Isolation**: User source code is compiled and evaluated inside a dedicated browser Web Worker. All non-memory WebAssembly host imports throw unconditionally (`engine/bridge.mjs`), restricting execution to an in-memory virtual volume (`std.sys.MemoryVolume`) and captured standard streams (`std.sys.Stdio.Capture`).
2. **Resource Ceilings**: Source buffers, standard input, and captured output are capped at `64 KiB` UTF-8. Share URL fragments (`#code=...`) enforce bounded raw-Deflate inflation (`src/share.mjs`) that aborts decompression past `64 KiB` to block zip-bomb payloads. Virtual-machine execution runs under a `1,000,000`-step budget, `16 MiB` heap ceiling, `100,000`-allocation cap, `1 GiB` WebAssembly memory maximum, and a `60`-second worker watchdog with instant `Cancel` termination.
3. **DOM & Content Security Policy**: Compiler output and diagnostics render strictly via DOM `textContent` (`scripts/check-source.mjs` rejects `innerHTML`, `outerHTML`, and `document.write`). `public/_headers` enforces a strict `Content-Security-Policy` (`object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, `form-action 'none'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`).
4. **Telemetry Sanitization**: Production Google Analytics (`public/analytics.js`) transmits `location.origin + location.pathname` only, stripping query parameters, `#code=...` URL fragments, and referrers.

## Reporting a Vulnerability

Report suspected security vulnerabilities covering Content-Security-Policy rules, `#code=...` fragment decoding, DOM rendering, or WebAssembly worker isolation privately via GitHub Security Advisories:

- **Private Advisory**: `https://github.com/Darshan101005/BLOOD-COMPILER/security/advisories/new`
- **RFC 9116 Endpoint**: `https://bloodcompiler.devs.dev/.well-known/security.txt`

Include a minimal reproducible URL or test payload and affected browser version. Reports are triaged within 48 hours.
