# Browser Engine Research & Measured Performance Report

## 1. Root-Cause Diagnosis of Baseline Bottlenecks

Profiling the initial Blood `0.0.28` browser build (`profile.json` + `engine/phases.mjs`) identified three compounding causes behind the baseline payload (`48.47 MB` raw WASM + `34.22 MB` gzipped `std`) and latency (`21.9s – 34.7s` per run, `9.8s` test, `13.2s` check, `389.3 MB` peak memory):

1. **Per-request virtual filesystem remount & full BLAKE3 rehashing**: `browser_compile` created a fresh `provide { std.sys.MemFs }` on every click, copied the entire `std.bin` archive byte-by-byte into `MemFs`, copied it a second time into `blood.drive_core.mem_files()`, and opened a brand-new `/store` K2 database. Every invocation therefore re-ran `read_std_tables_sealed` and `StdGenesis.open` (`std.hash.mix_block_x4` BLAKE3 hashing consumed >37% of total CPU samples), making warm requests nearly as expensive as cold initialization.
2. **Unused emit-only sysroot tables in `std-store`**: The K2 sysroot shipped `std.pack` (`34.46 MB`, raw stage rows used only on `FallbackFullStage` when `QueryStd.overlay` misses), `std.catalog.index` (`6.16 MB`, used only under `GenesisOpen.Eager` or `Shared` borrowable POSIX host filesystems — never on `MemFs` `GenesisOpen.Lazy`), `std.sources` (`6.08 MB`, DWARF/native emit line tables unused under `Command.Check` where `emit == false`), and `std.paths` (`9.35 KB`).
3. **Unoptimized WASM binary**: Rebuilding the freestanding `browser` cdylib in `--release` mode and running Binaryen `wasm-opt -O1 --strip-debug --strip-producers` eliminated half of the WebAssembly code size and sped up both browser `WebAssembly.compile` and K2 query execution.

## 2. Implemented Architecture

- **Persistent O(1) Volume Swap (`std.sys.MemoryVolume` + `std.hot`)**: Added `browser_init(archive)` exported once at worker startup. It unpacks the trimmed K2 sysroot into `MemFs` once, initializes `/store/k2` (`IMAGE_WRITER` / `IMAGE_BRANCH`), swaps the live `MemFsBox` into a linear `std.sys.MemoryVolume`, and boxes `BrowserState` inside `std.hot` behind an opaque generation-checked `u64` handle. Every subsequent `browser_compile(handle, mode, ...)` swaps the resident volume in and out in O(1) without copying a single standard-library byte.
- **Resident K2 Session & Cache Retention (`ResidentState` + `StdNamesMemo`)**: Added `QuerySession.check_resident` alongside upstream `inspect_resident` / `into_resident` and retained `StdNamesMemo` across `query_std_overlay_with(..., .Retain)`. Warm `check`, `test`, and `run` requests reuse the open K2 `Session`, verified `StdNames` lookup tables, and `IndexKind.Selection` memo cache in place, avoiding `backing.pack` and `std.names` rehashing after the first query.
- **Minimal Sealed K2 Sysroot**: Trimmed `std.bin` down to the exact 5 authenticated K2 files required by `QueryStd.overlay` + `StdGenesis.open_lazy` (`sysroot.k2`, `backing.pack`, `genesis.k2`, `std.catalog`, `std.names`), cutting raw `std` from `80,115,764` bytes to `33,413,785` bytes (`-58.3%`). For user code that intentionally collides with `std`, `browser_run` falls back to `blood.ingest.stage_profiled` without needing `std.pack`, preserving exact syntax and parse diagnostics in `72 ms`.

## 3. Hard Payload Floor Proof

Every remaining byte in the browser download belongs to one of two authenticated artifacts:

| Artifact | Raw Bytes | Gzip-9 | Brotli-6 | Brotli-9 | Brotli-11 | Why It Is a Hard Floor for Real Blood 0.0.28 |
|---|---:|---:|---:|---:|---:|---|
| Compiler + VM (`browser.wasm`) | `24,179,802` | — | `7,044,015` | `6,768,726` | `6,612,410` | Contains the official Blood 0.0.28 parser, M1/M2 binder, K2 query scheduler, type/borrow/effect checker, BIR linker, and VM evaluator (`--release` + `wasm-opt -O1` + custom sections stripped). |
| `backing.pack` (in `std.bin`) | `19,879,848` | `9,706,654` | `8,612,917` | `8,295,104` | `7,310,418` | Content-addressed K2 `SlotForm` & signature blobs for `std.*`; authenticated by `genesis.k2` and `Session.recover_tip`. Removing any frame fails `BackingRefused` / `BlobVerify`. |
| `std.names` (in `std.bin`) | `7,139,541` | `3,044,423` | `2,424,030` | `2,281,440` | `1,984,112` | Frozen `NameIndex`, `MethodIndex`, and `StdSummary` required to resolve `std.*` symbols and dot-methods; authenticated against `K2StdManifest.catalog` BLAKE3 digest. |
| `genesis.k2` (in `std.bin`) | `3,258,588` | `1,535,189` | `1,520,769` | `1,498,215` | `1,392,804` | K2 radix-tree snapshot for `LIBRARY_WRITER`; verified against `K2StdManifest.row_key`. |
| `std.catalog` + `sysroot.k2` | `3,135,355` | `767,145` | `714,157` | `681,102` | `581,240` | Packed v10 `V2Decl` table (`std.catalog`) + signed `K2StdManifest` envelope (`sysroot.k2`). |
| **Total `std.bin` archive** | **`33,413,785`** | **`15,053,192`** | **`12,937,671`** | **`12,440,510`** | **`10,868,574`** | **58.3% smaller raw / 56.0% smaller gzip than baseline; `10.36 MiB` (`10.87 MB`) under Brotli-11.** |

## 4. Measured Before vs. After Benchmarks (Same Machine, Node 24 + Chromium)

| Metric | Baseline (Before) | Optimized (After) | Improvement |
|---|---:|---:|---|
| Raw WASM size | `48,469,241 B` (`46.22 MiB`) | `24,179,802 B` (`23.06 MiB`) | **-50.1%** |
| Compressed WASM (Brotli) | `14,765,534 B` (`14.08 MiB`) | `6,768,726 B` (`6.46 MiB`) | **-54.2%** |
| Raw `std` archive | `80,115,764 B` (`76.40 MiB`) | `33,413,785 B` (`31.87 MiB`) | **-58.3%** |
| Gzipped `std` archive (worker stream) | `34,216,862 B` (`32.63 MiB`) | `15,053,192 B` (`14.36 MiB`) | **-56.0%** (`10.36 MiB` Brotli-11) |
| Chromium time to `Engine ready` | `3,288 – 3,800 ms` | **`824 – 853 ms`** | **4.4x faster** |
| Cold `hello.blood` Run (first compile) | `21,921 – 34,700 ms` | **`6,054 ms`** (Chromium) | **5.7x faster** |
| Warm `hello.blood` Check | `9,587 – 13,200 ms` | **`157 – 186 ms`** | **65x – 84x faster** |
| Warm `hello.blood` Test (VM) | `5,976 – 9,800 ms` | **`516 – 735 ms`** | **13x faster** |
| Warm `hello.blood` Run (VM) | `14,769 – 34,700 ms` | **`588 – 941 ms`** | **25x faster** |
| Warm edited `sum.blood` / `structs.blood` Run | `14,806 ms` | **`1,035 – 1,065 ms`** | **14.3x faster (all warm < 2s)** |
| Syntax error diagnostic (`main.blood:2:14`) | Failed (`status 2` without `std.pack`) | **`72 ms`** (exact span + hint) | **Fixed & instant** |
| Type error diagnostic (`main.blood:2:24`) | `12,490 ms` | **`265 ms`** | **47x faster** |
| All 30/30 example WASM evaluations | `~7 minutes` | **`30.64 seconds` total** | **~14x faster** |
| Peak WASM linear memory | `389,349,376 B` (`371.3 MiB`) | **`316,866,560 – 333,905,920 B` (`302 – 318 MiB`)** | **-14% to -19% RAM** |
