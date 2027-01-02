<div align="center">

<img src="public/mark.svg" width="72" height="80" alt="Blood Compiler Logo" />

# Blood Compiler

**Compile, type-check, and unit-test Blood programs directly in your browser using WebAssembly.**

[Open Blood Compiler](https://bloodcompiler.devs.dev) · [10-Lesson Tutorial](https://bloodcompiler.devs.dev/learn/) · [Exercises & Quiz](https://bloodcompiler.devs.dev/exercises/) · [Language Reference](https://bloodcompiler.devs.dev/reference/)

<p>
  <a href="https://bloodcompiler.devs.dev"><img src="https://img.shields.io/badge/Website-bloodcompiler.devs.dev-be123c?style=for-the-badge" alt="Website" /></a>
  <img src="https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&logo=webassembly&logoColor=white" alt="WebAssembly" />
  <img src="https://img.shields.io/badge/Astro-BC52EE?style=for-the-badge&logo=astro&logoColor=white" alt="Astro" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/CodeMirror_6-D30707?style=for-the-badge&logo=codemirror&logoColor=white" alt="CodeMirror 6" />
  <img src="https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide Icons" />
  <img src="https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge" alt="MIT License" />
  <a href="https://buymeacoffee.com/darshan101005"><img src="https://img.shields.io/badge/Buy_Me_A_Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me A Coffee" /></a>
</p>

</div>

---

## Overview

**Blood Compiler** is an online compiler, interactive tutorial, coding exercise workbench, and documentation hub for the [Blood programming language](https://blood-lang.org).

Every compile, type-check, and unit test executes locally inside an isolated browser Web Worker powered by the official MIT-licensed Blood K2 ownership checker and BIR virtual machine compiled to WebAssembly — no sign-up or local toolchain installation required to get started.

---

## Interface

### Dark Workspace

![Blood Compiler Dark Workspace](assets/compiler-dark.png)

### Light Workspace & Overview

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/compiler-light.png" alt="Blood Compiler Light Workspace" /><br />
      <sub><b>Light Workspace</b> — Crimson framing, CodeMirror editor, and real-time output</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/home-dark.png" alt="Blood Compiler Platform Overview" /><br />
      <sub><b>Platform Overview</b> — Architecture pipeline, ownership mechanics, and CLI guides</sub>
    </td>
  </tr>
</table>

### Mobile Workspace

<div align="center">
  <img src="assets/compiler-mobile.png" width="320" alt="Blood Compiler Mobile Workspace" /><br />
  <sub><b>Mobile Layout</b> — Distraction-free editor, tabbed output, and touch-friendly toolbar</sub>
</div>

---

## Using the Compiler

### Workspace Actions

| Action | Description |
| :--- | :--- |
| **Run** | Parses `main.blood`, verifies types and ownership, and executes `pub fn main()` in the Blood virtual machine with captured stdout, stderr, and exit status. |
| **Check** | Runs the Blood K2 type, borrow, capability (`needs`), and failure-row (`fails`) verifier without executing `main`. |
| **Test** | Compiles and runs every `test "..."` block in your file and reports pass/fail verdicts and step counts. |
| **Examples** | Loads verified starter programs covering functions, loops, structs, enums, ownership, failures, collections, text processing, and unit tests. |
| **Standard Input (`stdin`)** | Expand the **Standard Input (stdin)** drawer beneath the output terminal to feed preset UTF-8 input to `std.sys.Stdio`. |
| **Share** | Encodes your current buffer into a compressed `#code=...` URL fragment and copies the shareable link directly to your clipboard. |
| **Copy / Download / Clear** | Copy source code, save as `main.blood`, or reset the buffer cleanly. Your draft is saved automatically in browser `localStorage`. |
| **Clickable Diagnostics** | Click any `main.blood:line:col` error link in the Output panel to move the editor cursor straight to the exact source location. |
| **Theme Switcher** | Toggle between crimson **Light** and **Dark** themes from the top header; your preference persists automatically. |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl / Cmd + Enter` | Run the current program |
| `Ctrl / Cmd + Shift + Enter` | Run all inline `test` blocks |
| `Ctrl / Cmd + S` | Download buffer as `main.blood` |
| `Ctrl / Cmd + K` | Open global search across docs, examples, and stdlib |
| `?` | Open the keyboard shortcuts reference |
| `Esc` | Close active modal or dropdown |

---

## Learning & Reference Pages

| Section | URL | What You Get |
| :--- | :--- | :--- |
| **Online Compiler** | `/` | Full Blood WebAssembly editor, terminal output, stdin drawer, and URL sharing |
| **Platform Home** | `/home/` | Five-stage compiler pipeline, ownership & service mechanics, benchmarks, and OS install tabs |
| **Interactive Tutorial** | `/learn/` | 10 progressive lessons from standard output and structs to ownership, failures, and tests |
| **Exercises & Quiz** | `/exercises/` | 6 hands-on Blood coding challenges with verified solutions plus a 10-question mastery quiz |
| **Runnable Examples** | `/examples/` | 10 complete Blood programs ready to inspect and open directly in the compiler |
| **Language Reference** | `/reference/` | Types, ownership rules, control flow, `needs` / `fails` rows, and standard signatures |
| **Syntax Cheatsheet** | `/cheatsheet/` | Concise one-page syntax lookup card |
| **Standard Library** | `/stdlib/` | Everyday `std.sys.Stdio`, collections, string, and error-handling APIs |
| **Install Blood CLI** | `/install/` | Native Blood toolchain setup for macOS, Linux, and Windows |
| **Rust / Go / Zig Compare** | `/compare/` | Side-by-side comparison of zero-RC ownership, error rows, and lexical services |
| **Glossary & FAQ** | `/glossary/`, `/faq/` | Terminology guide plus privacy, sharing, and runtime limit answers |

---

## Browser Sandbox Limits

To keep your browser responsive while running arbitrary code, the WebAssembly worker enforces clear execution bounds:

| Resource | Limit | Behavior |
| :--- | :--- | :--- |
| **Source Buffer** | `64 KiB` UTF-8 | Validated before dispatch |
| **Preset `stdin`** | `64 KiB` UTF-8 | Validated before dispatch |
| **Captured Output** | `64 KiB` combined | Truncates cleanly with an explicit limit notice |
| **VM Step Budget** | `1,000,000` steps | Halts infinite loops deterministically |
| **VM Memory Budget** | `16 MiB` / `100k` allocations | Stops runaway allocations inside the VM |
| **Execution Watchdog** | `60 seconds` + **Cancel** | Terminates the worker and restores a fresh instance immediately |

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Compiler Engine** | **Blood K2 & BIR VM (WebAssembly)** | Official MIT-licensed Blood compiler driver and virtual machine running inside a resident browser Web Worker |
| **Web Framework** | **Astro** | Fast static site architecture across all 25 compiler, learning, and documentation routes |
| **Language** | **TypeScript** | Strict client-side workspace controller, worker bridge, and UI interactions |
| **Code Editor** | **CodeMirror 6** | Lightweight syntax highlighting, line numbers, diagnostics jump, and mobile-friendly editing |
| **URL Sharing** | **fflate** | Client-side bounded Deflate compression for `#code=...` shareable links |
| **Iconography** | **Lucide** | Consistent crisp vector icons across toolbar, navigation, and OS guides |
| **Interactive Canvas** | **HTML5 Canvas** | Localized pixel dot-matrix edge physics and footer wordmark |

---

## Privacy & License

- **Local Execution**: Source code, standard input, and compiler output stay inside your browser Web Worker and `localStorage`; shareable `#code=` fragments are never sent to a compilation server.
- **License**: Released under the [MIT License](LICENSE). Built on the official MIT-licensed [anomalyco/blood](https://github.com/anomalyco/blood) compiler and virtual machine.

---

## Support

If you find **Blood Compiler** useful for learning, testing, or sharing Blood programs in the browser, you can support ongoing maintenance here:

<p>
  <a href="https://buymeacoffee.com/darshan101005">
    <img src="https://img.shields.io/badge/Buy_Me_A_Coffee-darshan101005-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Support on Buy Me a Coffee" />
  </a>
</p>
