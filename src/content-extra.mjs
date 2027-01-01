export const pageDirectory={
  docs:{
    label:'Compiler Docs',
    group:'Getting Started',
    title:'Blood Online Compiler Documentation',
    description:'How to compile, check, and run Blood programs online in your browser with stdin, clickable diagnostics, unit tests, and deterministic WebAssembly VM bounds.'
  },
  install:{
    label:'Install Blood CLI',
    group:'Getting Started',
    title:'Install Blood Compiler CLI (macOS, Linux & Windows)',
    description:'Install the official Blood programming language compiler and Clang toolchain locally on macOS, Linux, and Windows to build native binaries and WebAssembly.'
  },
  learn:{
    label:'Interactive Tutorial',
    group:'Getting Started',
    title:'Blood Programming Language Tutorial — Learn Blood Online',
    description:'Learn the Blood programming language step by step across 10 runnable online lessons covering namespaces, structs, enums, zero-RC ownership, services, and unit tests.'
  },
  exercises:{
    label:'Exercises & Quiz',
    group:'Getting Started',
    title:'Blood Programming Exercises & Interactive Quiz',
    description:'Practice Blood programming online with 6 runnable coding challenges covering ownership, pattern matching, and checked failures plus a 10-question mastery quiz.'
  },
  examples:{
    label:'Runnable Examples',
    group:'Language & Standard Library',
    title:'Blood Code Examples — Run Blood Programs Online',
    description:'Run 10 verified Blood language programs online covering functions, loops, structs, enums, move ownership, error handling, collections, strings, and unit tests.'
  },
  reference:{
    label:'Language Reference',
    group:'Language & Standard Library',
    title:'Blood Programming Language Reference',
    description:'Complete Blood language reference covering scalar types, zero-RC ownership modes, exhaustive pattern matching, needs/fails service rows, and standard signatures.'
  },
  cheatsheet:{
    label:'Syntax Cheatsheet',
    group:'Language & Standard Library',
    title:'Blood Syntax Cheatsheet — Quick Language Guide',
    description:'One-page Blood programming language cheatsheet for variables, numeric conversions, structs, enums, mut/move borrows, needs/fails rows, loops, and VM tests.'
  },
  stdlib:{
    label:'Standard Library',
    group:'Language & Standard Library',
    title:'Blood Standard Library Guide',
    description:'Explore Blood prelude and std modules: Stdio, Bytes, UTF-8 text, Vec, Map, Option, Result, and lexical service providers with verified runnable code.'
  },
  cli:{
    label:'CLI & Toolchains',
    group:'Language & Standard Library',
    title:'Blood CLI & Manifest Reference',
    description:'Complete command and flag reference for blood check, run, test, build, release optimization, wasm32 targets, package.blood manifests, and linker variables.'
  },
  compare:{
    label:'Rust / Go / Zig Compare',
    group:'Architecture & Ecosystem',
    title:'Blood vs Rust, Go & Zig — Language Comparison',
    description:'Side-by-side systems programming comparison of Blood zero-RC value ownership, checked failure rows, and lexical service layers against Rust, Go, and Zig.'
  },
  features:{
    label:'Features & Engine',
    group:'Architecture & Ecosystem',
    title:'Platform Features & Resident K2 WASM Engine',
    description:'Inside the client-side Blood WebAssembly studio: resident K2 query caching, sub-second warm checks, CodeMirror 6 editor, and Deflate fragment sharing.'
  },
  glossary:{
    label:'Glossary',
    group:'Architecture & Ecosystem',
    title:'Blood Compiler & Language Glossary',
    description:'Clear A-Z definitions of Blood concepts including BIR, K2 query tables, zero-RC value semantics, linear handles, capability rows, and layers.'
  },
  roadmap:{
    label:'Roadmap',
    group:'Architecture & Ecosystem',
    title:'Blood Compiler Platform Roadmap',
    description:'Track shipped Blood WebAssembly milestones and upcoming multi-file workspaces, BIR bytecode inspection, and IndexedDB offline caching.'
  },
  community:{
    label:'Community',
    group:'Architecture & Ecosystem',
    title:'Blood Compiler Community & Contributing',
    description:'Contribute to Blood Compiler, share deterministic #code= reproducers, follow upstream anomalyco/blood releases, and consume machine-readable feeds.'
  },
  shortcuts:{
    label:'Keyboard Shortcuts',
    group:'Studio & Governance',
    title:'Studio Keyboard Shortcuts',
    description:'Speed up your Blood workflow with keyboard bindings for Run, Test, Download, global documentation search, diagnostic jumps, and focus mode.'
  },
  accessibility:{
    label:'Accessibility',
    group:'Studio & Governance',
    title:'Accessibility & Keyboard Conformance',
    description:'WCAG 2.2 AA contrast, full keyboard operability, aria-live compiler status announcements, reduced-motion respect, and focus restoration in Blood Compiler.'
  },
  faq:{
    label:'FAQ',
    group:'Studio & Governance',
    title:'Frequently Asked Questions',
    description:'Direct answers on local browser WebAssembly execution, source code privacy, Deflate share fragments, Blood VM budgets, stdin, and native CLI usage.'
  },
  changelog:{
    label:'Changelog',
    group:'Studio & Governance',
    title:'Release Changelog',
    description:'Track latest Blood compiler updates, resident K2 WebAssembly engine optimizations, interactive exercises, and daily upstream release verification.'
  },
  about:{
    label:'About',
    group:'Studio & Governance',
    title:'About Blood Compiler',
    description:'How Blood Compiler runs the official MIT-licensed Blood compiler and virtual machine inside a browser WebAssembly worker.'
  },
  privacy:{
    label:'Privacy Policy',
    group:'Studio & Governance',
    title:'Privacy Policy',
    description:'Local browser compilation, localStorage keys, client-side #code= URL fragments, and pathname-only analytics.'
  },
  terms:{
    label:'Terms of Use',
    group:'Studio & Governance',
    title:'Terms of Use',
    description:'Open-source MIT licensing, local browser WebAssembly execution terms, resource guardrails, and warranty disclaimers for Blood Compiler.'
  },
  licenses:{
    label:'Licenses',
    group:'Studio & Governance',
    title:'Open-Source Licenses',
    description:'MIT license full text and third-party open-source notices for Blood Compiler, anomalyco/blood, Astro, CodeMirror 6, Lucide, and fflate.'
  }
}

export const pipelineStages=[
  {
    id:'stage-lex',
    step:'01',
    name:'UTF-8 Lex & AST Parse',
    timing:'12 ms',
    artifact:'/app/main.blood -> Surface AST',
    summary:'Tokenizes UTF-8 source inside the resident MemoryVolume, validates namespace headers and expression blocks, and emits exact line:col spans on syntax errors.',
    detail:`STAGE 01 · blood.syntax.parse
input   : /app/main.blood (UTF-8, <= 64 KiB)
tokens  : namespace · pub fn · needs · fails · test
output  : lossless spanned AST (0 heap leaks)`,
    code:`namespace pipeline

pub fn greet(target: str) -> str {
    "Hello from \${target}!"
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("\${greet("Blood")}\\n")?
}

test "stage 01 parse" {
    assert greet("K2") == "Hello from K2!"
}
`,
    expected:'Hello from Blood!\n'
  },
  {
    id:'stage-k2',
    step:'02',
    name:'K2 Name & Table Graph',
    timing:'34 ms',
    artifact:'StdNamesMemo + Content Digests',
    summary:'Resolves prelude types (Vec, Map, Option, Result) and std namespaces against pre-sealed K2 digest tables retained in WebAssembly linear memory.',
    detail:`STAGE 02 · blood.query.ResidentState
sysroot : k2-std sealed catalog (31.87 MiB in-RAM)
cache   : StdNamesMemo hit (warm reuse active)
queries : incremental body hash comparison`,
    code:`namespace pipeline

pub fn index_counts() -> u64 {
    let table = Map.new<str, u64>()
    table.insert("ast", 1)
    table.insert("k2", 2)
    (table.get("ast") ?? 0) + (table.get("k2") ?? 0)
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("k2_nodes=\${index_counts()}\\n")?
}

test "stage 02 k2 tables" {
    assert index_counts() == 3
}
`,
    expected:'k2_nodes=3\n'
  },
  {
    id:'stage-check',
    step:'03',
    name:'Zero-RC Ownership & Effect Rows',
    timing:'88 ms',
    artifact:'Origin Graph + needs/fails Rows',
    summary:'Verifies read borrows, exclusive mut writes, move transfers, linear consumption, exhaustive match arms, and capability/failure signatures with zero lifetime syntax.',
    detail:`STAGE 03 · blood.check (K2 Verifier)
borrows : 0 aliasing mut violations · 0 use_after_move
effects : needs { std.sys.Stdio } | fails { std.sys.IoError }
verdict : 100% statically verified (warm check ~145 ms)`,
    code:`namespace pipeline

pub fn push_tag(mut tags: Vec<str>, move item: str) {
    tags.push(move item)
}

pub fn finish_tags(move tags: Vec<str>) -> u64 {
    tags.len()
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let list: Vec<str> = ["k2"]
    push_tag(mut list, "verified")
    let total = finish_tags(move list)
    std.sys.Stdio.write_out("verified_items=\${total}\\n")?
}

test "stage 03 ownership" {
    let v: Vec<str> = ["a"]
    push_tag(mut v, "b")
    assert finish_tags(move v) == 2
}
`,
    expected:'verified_items=2\n'
  },
  {
    id:'stage-bir',
    step:'04',
    name:'Closed BIR Linker',
    timing:'210 ms',
    artifact:'BIR Wire v33 Program Image',
    summary:'Lowers checked declarations and monomorphized generics into Blood Intermediate Representation (BIR v33) with lexical service layers wired into direct dispatch slots.',
    detail:`STAGE 04 · blood.link_closed_bir
format  : BIR wire v33 · cache format v47
layers  : lexical provide { ... } resolved statically
drops   : deterministic scope-exit destructors emitted`,
    code:`namespace pipeline

pub service Multiplier {
    fn factor() -> u64
}

pub layer Triple(): Multiplier {
    fn factor() -> u64 { 3 }
}

pub fn scale(n: u64) -> u64 needs { Multiplier } {
    n * Multiplier.factor()
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let out = provide { Triple } { scale(14) }
    std.sys.Stdio.write_out("bir_linked=\${out}\\n")?
}

test "stage 04 bir link" {
    provide { Triple } {
        assert scale(9) == 27
    }
}
`,
    expected:'bir_linked=42\n'
  },
  {
    id:'stage-vm',
    step:'05',
    name:'Deterministic BIR VM & Stdio Capture',
    timing:'360 ms',
    artifact:'Captured stdout / stderr + Exit Code',
    summary:'Executes main or test blocks inside the deterministic Blood VM under a 1,000,000-step budget, 16 MiB heap ceiling, zero host OS imports, and captured UTF-8 streams.',
    detail:`STAGE 05 · blood.eval (Sandboxed BIR VM)
budget  : 1,000,000 steps · 16 MiB heap · 100k allocs
streams : Stdio.Capture (64 KiB stdout/stderr ceiling)
result  : Exit 0 · PASS deterministic step count`,
    code:`namespace pipeline

pub fn fib_iter(n: u64) -> u64 {
    loop (i: u64 = 0, a: u64 = 0, b: u64 = 1) {
        if i == n { break a }
        continue(i + 1, b, a + b)
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("fib(10)=\${fib_iter(10)}\\n")?
}

test "stage 05 vm step execution" {
    assert fib_iter(10) == 55
}
`,
    expected:'fib(10)=55\n'
  }
]

export const visualPanels={
  ownership:{
    title:'Zero-RC Value Ownership & Linear Safety',
    subtitle:'Track how Blood checks value origins across read borrows, exclusive mut writes, and explicit move transfers without garbage collection, hidden atomic reference counts, or lifetime annotations.',
    steps:[
      {
        label:'1. Unique Allocation',
        badge:'Owner: main.buf',
        slotState:'OWNED · 3 elements · 0 RC overhead',
        note:'let packet: Vec<u64> = [4, 8, 15] allocates a contiguous buffer owned uniquely by packet in the current lexical frame.'
      },
      {
        label:'2. Read-Only Borrow',
        badge:'checksum(packet)',
        slotState:'BORROWED (shared view) · Owner retained',
        note:'Plain parameters borrow by default with zero cloning. Callers keep full ownership as soon as checksum returns.'
      },
      {
        label:'3. Exclusive Mutate',
        badge:'append_crc(mut packet)',
        slotState:'EXCLUSIVE MUT · No aliasing views allowed',
        note:'Both signature and call site spell mut explicitly so in-place mutation is visible at every call boundary.'
      },
      {
        label:'4. Move & Static Shield',
        badge:'seal_frame(move packet)',
        slotState:'MOVED -> Consumed · Post-move read blocked',
        note:'move transfers unique ownership to seal_frame. Any later touch of packet is refused at compile time with use_after_move.'
      }
    ],
    code:`namespace visual_ownership

pub fn checksum(data: Vec<u64>) -> u64 {
    let acc: u64 = 0
    for x in data { acc += x }
    acc
}

pub fn append_crc(mut data: Vec<u64>) {
    let crc = checksum(data)
    data.push(crc)
}

pub fn seal_frame(move data: Vec<u64>) -> u64 {
    checksum(data)
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let packet: Vec<u64> = [4, 8, 15]
    append_crc(mut packet)
    let sealed = seal_frame(move packet)
    std.sys.Stdio.write_out("sealed_total=\${sealed}\\n")?
}

test "zero rc lifecycle" {
    let buf: Vec<u64> = [5, 7]
    append_crc(mut buf)
    assert seal_frame(move buf) == 24
}
`,
    expected:'sealed_total=54\n'
  },
  concurrency:{
    title:'Lexical Services & Deterministic Task Isolation',
    subtitle:'Instead of ambient global state or race-prone singletons, Blood functions declare capabilities in needs { ... } while callers isolate each execution fiber or test block with provide { Layer }.',
    layers:[
      {
        name:'LiveWorkerPool',
        workers:'8 fibers',
        seed:'0x28A4',
        verdict:'throughput = 640 ops/tick',
        desc:'Production provider wiring real worker concurrency and clock budgets at the application boundary.'
      },
      {
        name:'DeterministicSim',
        workers:'2 fibers',
        seed:'0x0001 (seeded)',
        verdict:'throughput = 160 ops/tick (100% reproducible)',
        desc:'Test provider replaying exact scheduling ticks in the Blood VM with zero nondeterministic syscalls.'
      }
    ],
    code:`namespace visual_services

pub service Scheduler {
    fn workers() -> u64
    fn quota_per_worker() -> u64
}

pub layer LiveWorkerPool(): Scheduler {
    fn workers() -> u64 { 8 }
    fn quota_per_worker() -> u64 { 80 }
}

pub layer DeterministicSim(): Scheduler {
    fn workers() -> u64 { 2 }
    fn quota_per_worker() -> u64 { 80 }
}

pub fn planned_ops() -> u64 needs { Scheduler } {
    Scheduler.workers() * Scheduler.quota_per_worker()
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let live = provide { LiveWorkerPool } { planned_ops() }
    let sim = provide { DeterministicSim } { planned_ops() }
    std.sys.Stdio.write_out("live=\${live}, sim=\${sim}\\n")?
}

test "isolated capability layers" {
    assert (provide { LiveWorkerPool } { planned_ops() }) == 640
    assert (provide { DeterministicSim } { planned_ops() }) == 160
}
`,
    expected:'live=640, sim=160\n'
  },
  testing:{
    title:'Boundary & Invariant Sweep in the BIR VM',
    subtitle:'Co-locate deterministic test blocks right beside domain logic and sweep edge inputs across checked arithmetic and algebraic invariants in sub-second VM runs.',
    cases:[
      {input:'0 -> 100',steps:'18 steps',status:'PASS',rule:'Monotonic clamp invariant'},
      {input:'sum(1..=20)',steps:'94 steps',status:'PASS',rule:'Gauss identity n*(n+1)/2 == 210'},
      {input:'div(48, 0)',steps:'22 steps',status:'PASS',rule:'Typed failure fallback == 0'},
      {input:'roundtrip Vec',steps:'41 steps',status:'PASS',rule:'Comprehension length & order preserved'}
    ],
    code:`namespace visual_invariants

pub fn triangle_loop(n: u64) -> u64 {
    loop (i: u64 = 1, acc: u64 = 0) {
        if i > n { break acc }
        continue(i + 1, acc + i)
    }
}

pub fn triangle_closed(n: u64) -> u64 {
    (n * (n + 1)) / 2
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("gauss_20=\${triangle_loop(20)}\\n")?
}

test "gauss property sweep 0..25" {
    for k in 0..25 {
        assert triangle_loop(k) == triangle_closed(k)
    }
}
`,
    expected:'gauss_20=210\n'
  }
}

export const osInstallTabs=[
  {
    id:'os-macos',
    label:'macOS',
    badge:'Apple Silicon & Intel · Xcode CLT 16.3+',
    command:`xcode-select --install
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version`,
    note:'Installs the latest prebuilt Blood compiler, K2 standard-library store, and BIR VM under ~/.blood.'
  },
  {
    id:'os-linux',
    label:'Linux',
    badge:'x86-64 & arm64 · glibc 2.27+ · Clang 16+ & lld',
    command:`sudo apt-get update && sudo apt-get install -y clang lld curl
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
blood check && blood test --engine vm`,
    note:'Uses system Clang 16+ and lld for native ELF codegen while K2 check and VM tests work out of the box.'
  },
  {
    id:'os-windows',
    label:'Windows 10 / 11',
    badge:'x86-64 · PowerShell 5.1 / 7+ · LLVM Clang',
    command:`Invoke-WebRequest https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.ps1 -OutFile install.ps1
pwsh -File install.ps1 -Version latest
blood --version
blood test --engine vm`,
    note:'Check and BIR VM unit tests run immediately after unpack; install LLVM Clang + Windows SDK when linking native .exe targets.'
  },
  {
    id:'os-wasm',
    label:'WebAssembly Target',
    badge:'wasm32-wasip1 & freestanding wasm32 --cdylib',
    command:`blood build --release --target wasm32-wasip1 -o app.wasm
blood build --release --target wasm32 --cdylib -o engine.wasm
wasm-opt -O1 --strip-debug --strip-producers engine.wasm -o engine.opt.wasm`,
    note:'Cross-compile Blood packages directly to WASI CLI modules or zero-import browser WebAssembly libraries.'
  }
]

export const codingExercises=[
  {
    id:'ex-checked-temp',
    number:1,
    difficulty:'Beginner',
    topic:'Scalars & Explicit Conversions',
    title:'Celsius to Fahrenheit Converter',
    prompt:'Complete c_to_f(celsius: i32) -> i64 using explicit .to_i64() conversion so mixed-width math compiles cleanly and passes both freezing and boiling assertions.',
    hint:'Convert celsius with celsius.to_i64(), multiply by 9, divide by 5, and add 32.',
    starter:`namespace exercise_one

pub fn c_to_f(celsius: i32) -> i64 {
    celsius.to_i64()
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("100C = \${c_to_f(100i32)}F\\n")?
}

test "freezing and boiling" {
    assert c_to_f(0i32) == 32
    assert c_to_f(100i32) == 212
}
`,
    solution:`namespace exercise_one

pub fn c_to_f(celsius: i32) -> i64 {
    (celsius.to_i64() * 9) / 5 + 32
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("100C = \${c_to_f(100i32)}F\\n")?
}

test "freezing and boiling" {
    assert c_to_f(0i32) == 32
    assert c_to_f(100i32) == 212
}
`,
    expected:'100C = 212F\n'
  },
  {
    id:'ex-stateful-loop',
    number:2,
    difficulty:'Beginner',
    topic:'Stateful Loops',
    title:'Power-of-Two Accumulator',
    prompt:'Use a stateful loop (step: u64 = 0, val: u64 = 1) inside pow2(exp: u64) -> u64 to double val exp times without mutable outer variables.',
    hint:'Break val when step == exp; otherwise call continue(step + 1, val * 2).',
    starter:`namespace exercise_two

pub fn pow2(exp: u64) -> u64 {
    1
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("2^8 = \${pow2(8)}\\n")?
}

test "powers of two" {
    assert pow2(0) == 1
    assert pow2(5) == 32
    assert pow2(8) == 256
}
`,
    solution:`namespace exercise_two

pub fn pow2(exp: u64) -> u64 {
    loop (step: u64 = 0, val: u64 = 1) {
        if step == exp { break val }
        continue(step + 1, val * 2)
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("2^8 = \${pow2(8)}\\n")?
}

test "powers of two" {
    assert pow2(0) == 1
    assert pow2(5) == 32
    assert pow2(8) == 256
}
`,
    expected:'2^8 = 256\n'
  },
  {
    id:'ex-enum-match',
    number:3,
    difficulty:'Intermediate',
    topic:'Enums & Exhaustive Match',
    title:'HTTP Response Classifier',
    prompt:'Extend status_class(resp: HttpStatus) -> str so Redirect(code) returns "redirect" and ServerError(code) returns "fault", keeping the match exhaustive.',
    hint:'Match .Ok => "ok", .Redirect(_) => "redirect", and .ServerError(_) => "fault".',
    starter:`namespace exercise_three

@derive(Copy, Eq)
pub enum HttpStatus {
    Ok
    Redirect(u16)
    ServerError(u16)
}

pub fn status_class(resp: HttpStatus) -> str {
    match resp {
        .Ok => "ok",
        _ => "todo",
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("\${status_class(.Redirect(301u16))}\\n")?
}

test "classify all variants" {
    assert status_class(.Ok) == "ok"
    assert status_class(.Redirect(302u16)) == "redirect"
    assert status_class(.ServerError(503u16)) == "fault"
}
`,
    solution:`namespace exercise_three

@derive(Copy, Eq)
pub enum HttpStatus {
    Ok
    Redirect(u16)
    ServerError(u16)
}

pub fn status_class(resp: HttpStatus) -> str {
    match resp {
        .Ok => "ok",
        .Redirect(_) => "redirect",
        .ServerError(_) => "fault",
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("\${status_class(.Redirect(301u16))}\\n")?
}

test "classify all variants" {
    assert status_class(.Ok) == "ok"
    assert status_class(.Redirect(302u16)) == "redirect"
    assert status_class(.ServerError(503u16)) == "fault"
}
`,
    expected:'redirect\n'
  },
  {
    id:'ex-ownership-pipeline',
    number:4,
    difficulty:'Intermediate',
    topic:'Zero-RC Ownership (mut & move)',
    title:'Exclusive Buffer Append & Drain',
    prompt:'Fix record_and_count so push_metric mutates metrics in place with mut and finalize consumes ownership explicitly with move.',
    hint:'Pass mut buf to push_metric(mut buf, 30) and move buf to finalize(move buf).',
    starter:`namespace exercise_four

pub fn push_metric(mut xs: Vec<u64>, val: u64) {
    xs.push(val)
}

pub fn finalize(move xs: Vec<u64>) -> u64 {
    let total: u64 = 0
    for n in xs { total += n }
    total
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let buf: Vec<u64> = [10, 20]
    let sum = finalize(move buf)
    std.sys.Stdio.write_out("sum=\${sum}\\n")?
}

test "append then move" {
    let items: Vec<u64> = [10, 20]
    push_metric(mut items, 30)
    assert finalize(move items) == 60
}
`,
    solution:`namespace exercise_four

pub fn push_metric(mut xs: Vec<u64>, val: u64) {
    xs.push(val)
}

pub fn finalize(move xs: Vec<u64>) -> u64 {
    let total: u64 = 0
    for n in xs { total += n }
    total
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let buf: Vec<u64> = [10, 20]
    push_metric(mut buf, 30)
    let sum = finalize(move buf)
    std.sys.Stdio.write_out("sum=\${sum}\\n")?
}

test "append then move" {
    let items: Vec<u64> = [10, 20]
    push_metric(mut items, 30)
    assert finalize(move items) == 60
}
`,
    expected:'sum=60\n'
  },
  {
    id:'ex-checked-failure',
    number:5,
    difficulty:'Advanced',
    topic:'Checked Failures & Fallback ??',
    title:'Bounded Withdrawal Guard',
    prompt:'Implement withdraw(balance: u64, amount: u64) -> u64 fails { InsufficientFunds } so over-withdrawals fail with InsufficientFunds {} and callers can recover using ??.',
    hint:'Check if amount > balance { fail InsufficientFunds {} } before returning balance - amount.',
    starter:`namespace exercise_five

@derive(Copy, Eq)
pub struct InsufficientFunds {}

pub fn withdraw(balance: u64, amount: u64) -> u64 fails { InsufficientFunds } {
    balance
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let ok_left = withdraw(100, 35) ?? 0
    let guarded = withdraw(20, 50) ?? 20
    std.sys.Stdio.write_out("\${ok_left}:\${guarded}\\n")?
}

test "withdrawal guard" {
    assert (withdraw(90, 40) ?? 0) == 50
    assert (withdraw(10, 25) ?? 999) == 999
}
`,
    solution:`namespace exercise_five

@derive(Copy, Eq)
pub struct InsufficientFunds {}

pub fn withdraw(balance: u64, amount: u64) -> u64 fails { InsufficientFunds } {
    if amount > balance { fail InsufficientFunds {} }
    balance - amount
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let ok_left = withdraw(100, 35) ?? 0
    let guarded = withdraw(20, 50) ?? 20
    std.sys.Stdio.write_out("\${ok_left}:\${guarded}\\n")?
}

test "withdrawal guard" {
    assert (withdraw(90, 40) ?? 0) == 50
    assert (withdraw(10, 25) ?? 999) == 999
}
`,
    expected:'65:20\n'
  },
  {
    id:'ex-service-layer',
    number:6,
    difficulty:'Advanced',
    topic:'Services, Layers & Testing',
    title:'Injectable Discount Policy Layer',
    prompt:'Create a VipDiscount layer implementing DiscountPolicy with 25% off and wire it with provide { VipDiscount } inside main and the unit test.',
    hint:'Define pub layer VipDiscount(): DiscountPolicy { fn rate_pct() -> u64 { 25 } } and wrap net_price(200) in provide { VipDiscount }.',
    starter:`namespace exercise_six

pub service DiscountPolicy {
    fn rate_pct() -> u64
}

pub layer StandardDiscount(): DiscountPolicy {
    fn rate_pct() -> u64 { 10 }
}

pub fn net_price(gross: u64) -> u64 needs { DiscountPolicy } {
    gross - ((gross * DiscountPolicy.rate_pct()) / 100)
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let final_amt = provide { StandardDiscount } { net_price(200) }
    std.sys.Stdio.write_out("vip=\${final_amt}\\n")?
}

test "vip layer injection" {
    assert (provide { StandardDiscount } { net_price(200) }) == 180
}
`,
    solution:`namespace exercise_six

pub service DiscountPolicy {
    fn rate_pct() -> u64
}

pub layer StandardDiscount(): DiscountPolicy {
    fn rate_pct() -> u64 { 10 }
}

pub layer VipDiscount(): DiscountPolicy {
    fn rate_pct() -> u64 { 25 }
}

pub fn net_price(gross: u64) -> u64 needs { DiscountPolicy } {
    gross - ((gross * DiscountPolicy.rate_pct()) / 100)
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let final_amt = provide { VipDiscount } { net_price(200) }
    std.sys.Stdio.write_out("vip=\${final_amt}\\n")?
}

test "vip layer injection" {
    assert (provide { StandardDiscount } { net_price(200) }) == 180
    assert (provide { VipDiscount } { net_price(200) }) == 150
}
`,
    expected:'vip=150\n'
  }
]

export const masteryQuiz=[
  {
    q:'How does Blood pass function parameters when no modifier is written (fn inspect(xs: Vec<u64>))?',
    options:[
      'Read-only borrow by default with zero copying and caller ownership retained',
      'Implicit deep heap clone on every call',
      'Atomic reference-counted shared pointer increment',
      'Implicit ownership move that invalidates the caller variable'
    ],
    answer:0,
    explain:'Unadorned parameters in Blood borrow read-only by default. Exclusive mutation requires mut and ownership transfer requires move at both signature and call site.'
  },
  {
    q:'Which signature clause order is valid in Blood?',
    options:[
      'pub fn load() needs { Fs } -> str fails { IoError }',
      'pub fn load() -> str needs { std.sys.Fs } fails { std.sys.IoError }',
      'pub fn fails { IoError } load() -> str',
      'pub fn load() throws IoError -> str'
    ],
    answer:1,
    explain:'Return types always precede capability and failure rows: fn name(...) -> ReturnType needs { ... } fails { ... }.'
  },
  {
    q:'How do you widen a u32 value named bonus to u64 in Blood?',
    options:[
      'bonus as u64',
      '(u64)bonus',
      'bonus.to_u64()',
      'Implicit widening happens automatically during +'
    ],
    answer:2,
    explain:'Blood forbids silent numeric widening and has no as cast keyword; explicit conversion methods such as .to_u64() make width changes clear.'
  },
  {
    q:'What happens when a binding is passed with move (consume(move buf)) and read again on the next line?',
    options:[
      'It evaluates to null at runtime',
      'The K2 checker refuses compilation with a use_after_move diagnostic and exact line:col span',
      'The runtime silently clones buf before moving',
      'A garbage collector keeps buf alive until scope exit'
    ],
    answer:1,
    explain:'Blood tracks value origins statically with zero reference counting and rejects any read or mutation after an explicit move.'
  },
  {
    q:'What does the ?? operator do in let v = checked_div(10, 0) ?? 1?',
    options:[
      'Panics the process with an unrecoverable stack unwind',
      'Logs the failure to stderr and exits with status 1',
      'Catches a typed failure or Option.None inline and evaluates the right-hand fallback expression',
      'Converts integers into booleans'
    ],
    answer:2,
    explain:'expr ?? fallback provides concise inline recovery whenever expr fails with a declared failure type or yields Option.None.'
  },
  {
    q:'How are concrete implementations wired for a declared service in Blood?',
    options:[
      'Global mutable singletons initialized before main',
      'Lexical provide { MyLayer } { ... } blocks around entry points or unit tests',
      'Reflection annotations scanned from environment variables at startup',
      'Macro monkey-patching on module imports'
    ],
    answer:1,
    explain:'Layers implement services and are injected lexically via provide { LayerName } { ... }, making unit testing deterministic without global state.'
  },
  {
    q:'How does a stateful loop expression carry updated state to the next iteration and return a final value?',
    options:[
      'continue(next_a, next_b) updates bindings atomically and break result yields the loop value',
      'goto labels and mutable global accumulators',
      'yield return inside a generator coroutine',
      'tailcall keyword required on recursive closures'
    ],
    answer:0,
    explain:'loop (a = init_a, b = init_b) pairs atomic continue(...) state transitions with typed break expr results.'
  },
  {
    q:'Why are warm Check, Test, and Run actions 13x to 84x faster after the initial compile in Blood Compiler?',
    options:[
      'Code is uploaded to a remote compile cluster after the first run',
      'Warm runs skip type-checking and use regex heuristics',
      'The Web Worker retains a resident MemoryVolume, StdNamesMemo, and K2 ResidentState cache in WASM memory',
      'The browser disables ownership verification on warm runs'
    ],
    answer:2,
    explain:'Blood Compiler keeps the full K2 standard-library sysroot mounted in std.sys.MemoryVolume boxed via std.hot and reuses verified K2 query memos across edits.'
  },
  {
    q:'Where is your source code stored when you click Share in Blood Compiler?',
    options:[
      'In a remote SQL database keyed by user session',
      'Inside the URL fragment (#code=...) compressed with raw Deflate so browsers never transmit it in HTTP requests',
      'Sent to Google Analytics custom event payloads',
      'Uploaded to an object storage bucket'
    ],
    answer:1,
    explain:'Share links use bounded Deflate + base64url inside #code=..., keeping source inside the URL fragment while analytics strips hashes, queries, and referrers.'
  },
  {
    q:'What enforces termination if a user runs while true {} inside the browser VM?',
    options:[
      'Nothing; the browser tab freezes permanently',
      'A deterministic 1,000,000-step VM execution budget paired with an instant worker Cancel / 60s watchdog',
      'A remote container cgroup killer',
      'Loops are disallowed in browser mode'
    ],
    answer:1,
    explain:'The Blood BIR VM enforces a 1,000,000-step budget and 16 MiB heap cap per run, and clicking Cancel terminates and respawns a clean Web Worker.'
  }
]

export const stdlibModules=[
  {
    id:'std-stdio',
    name:'std.sys.Stdio',
    header:'Terminal & Captured Stream Capability',
    summary:'Provides capability-checked UTF-8 and raw byte access to standard input, standard output, and standard error.',
    signatures:[
      ['Stdio.write_out(data: str)', 'needs { Stdio } fails { IoError }', 'Writes UTF-8 text to stdout'],
      ['Stdio.write_err_bytes(data: str)', 'needs { Stdio } fails { IoError }', 'Writes diagnostic bytes to stderr'],
      ['Stdio.read_all_bytes(limit: u64) -> Bytes', 'needs { Stdio } fails { IoError }', 'Reads stdin up to limit bytes until EOF']
    ],
    code:`namespace stdlib_stdio

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {
    let raw = std.sys.Stdio.read_all_bytes(256)?.to_str()?
    std.sys.Stdio.write_out("stdin_len=\${raw.len()}\\n")?
}

test "stdio signature check" {
    assert "latest".len() == 6
}
`,
    expected:'stdin_len=0\n'
  },
  {
    id:'std-vec',
    name:'Vec<T> & Comprehensions',
    header:'Contiguous Owned Dynamic Arrays (Prelude)',
    summary:'Growable contiguous buffers with zero hidden reference counting, explicit mut mutation, and list comprehensions.',
    signatures:[
      ['Vec<T> literal [a, b, c]', 'Owned Vec<T>', 'Constructs a typed vector inline'],
      ['xs.push(move item)', 'mut self', 'Appends an element in place'],
      ['[expr for x in xs if pred]', 'Owned Vec<U>', 'Maps and filters in a single expression']
    ],
    code:`namespace stdlib_vec

pub fn squares_even(limit: u64) -> Vec<u64> {
    let nums: Vec<u64> = []
    for i in 1..=limit {
        nums.push(i)
    }
    [x * x for x in nums if x % 2 == 0]
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let evens = squares_even(6)
    std.sys.Stdio.write_out("count=\${evens.len()}, last=\${evens[2]}\\n")?
}

test "vec comprehension" {
    let out = squares_even(4)
    assert out.len() == 2
    assert out[0] == 4
    assert out[1] == 16
}
`,
    expected:'count=3, last=36\n'
  },
  {
    id:'std-map',
    name:'Map<K, V>',
    header:'Deterministic Insertion-Ordered Key-Value Table (Prelude)',
    summary:'Hash map preserving insertion order with explicit value lookups and fallback ?? ergonomics.',
    signatures:[
      ['Map.new<K, V>()', 'Owned Map<K, V>', 'Creates an empty typed map'],
      ['m.insert(move k, move v)', 'mut self', 'Inserts or updates a key-value entry'],
      ['m.get(key) ?? fallback', 'Option<V>', 'Retrieves value or evaluates fallback on miss'],
      ['m.contains(key) -> bool', 'Read borrow', 'Checks key membership without copying']
    ],
    code:`namespace stdlib_map

pub fn port_lookup(service_name: str) -> u64 {
    let ports = Map.new<str, u64>()
    ports.insert("https", 443)
    ports.insert("dns", 53)
    ports.get(service_name) ?? 0
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("https=\${port_lookup("https")}, unknown=\${port_lookup("ssh")}\\n")?
}

test "map lookup and miss" {
    assert port_lookup("dns") == 53
    assert port_lookup("none") == 0
}
`,
    expected:'https=443, unknown=0\n'
  },
  {
    id:'std-text',
    name:'str & UTF-8 Text',
    header:'24-Byte Inline-Capable UTF-8 String Value',
    summary:'Strings store up to 23 UTF-8 bytes inline without heap allocation and expose fast substring and trimming helpers.',
    signatures:[
      ['s.len() -> u64', 'Read borrow', 'Returns UTF-8 byte length'],
      ['s.is_empty() -> bool', 'Read borrow', 'True when byte length is zero'],
      ['s.contains(needle) -> bool', 'Read borrow', 'Substring search'],
      ['s.starts_with(prefix) -> bool', 'Read borrow', 'Prefix check']
    ],
    code:`namespace stdlib_text

pub fn valid_tag(tag: str) -> bool {
    tag.starts_with("blood-") && tag.contains("latest")
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("tag_ok=\${valid_tag("blood-latest")}\\n")?
}

test "utf8 string predicates" {
    assert valid_tag("blood-latest")
    assert !valid_tag("beta")
}
`,
    expected:'tag_ok=true\n'
  },
  {
    id:'std-option-result',
    name:'Option<T> & Checked Failures',
    header:'Algebraic Presence & Zero-Cost Typed Failure Rows',
    summary:'Combine Option<T> (.Some / .None) with let-else guards and typed fails { ... } clauses for exhaustive recovery.',
    signatures:[
      ['.Some(v) / .None', 'Option<T>', 'Leading-dot optional constructors'],
      ['let .Some(x) = opt else { ... }', 'Guard binding', 'Unwraps .Some or diverges early'],
      ['try { ... } catch { Err => ... }', 'Failure handler', 'Handles declared fails { ... } variants locally']
    ],
    code:`namespace stdlib_outcomes

@derive(Copy, Eq)
pub struct EmptySlice {}

pub fn head_or_fail(xs: Vec<u64>) -> u64 fails { EmptySlice } {
    if xs.len() == 0 { fail EmptySlice {} }
    xs[0]
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let a = head_or_fail([28, 99]) ?? 0
    let b = head_or_fail([]) ?? 7
    std.sys.Stdio.write_out("\${a},\${b}\\n")?
}

test "checked failure fallback" {
    assert (head_or_fail([42]) ?? 0) == 42
    assert (head_or_fail([]) ?? 9) == 9
}
`,
    expected:'28,7\n'
  }
]

export const cheatsheetBlocks=[
  {
    id:'cs-file',
    title:'1. File Skeleton & Entry Point',
    code:`namespace app

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let channel = "latest"
    std.sys.Stdio.write_out("Blood \${channel}\\n")?
}`
  },
  {
    id:'cs-scalars',
    title:'2. Scalars & Explicit Conversions',
    code:`let a: u64 = 40
let b: u32 = 2u32
let sum: u64 = a + b.to_u64()
let signed: i64 = -12i32.to_i64()
let flag: bool = sum == 42`
  },
  {
    id:'cs-ownership',
    title:'3. Borrow, Mutate & Move',
    code:`pub fn read_len(xs: Vec<u64>) -> u64 { xs.len() }
pub fn add_one(mut xs: Vec<u64>) { xs.push(1) }
pub fn consume(move xs: Vec<u64>) -> u64 { xs.len() }

let buf: Vec<u64> = [10, 20]
add_one(mut buf)
let n = read_len(buf)
let done = consume(move buf)`
  },
  {
    id:'cs-types',
    title:'4. Structs, Defaults & Methods',
    code:`@derive(Copy, Eq)
pub struct Span {
    pub line: u64 = 1
    pub col: u64 = 1
}

pub fn Span.offset(s: Span, delta: u64) -> Span {
    Span { col: s.col + delta, ..s }
}`
  },
  {
    id:'cs-enums',
    title:'5. Enums, Match & Let-Else',
    code:`@derive(Copy, Eq)
pub enum Outcome { Ready(u64), Idle }

pub fn unwrap_ready(o: Outcome) -> u64 {
    match o {
        .Ready(v) if v > 0 => v,
        .Ready(_) => 0,
        .Idle => 0,
    }
}`
  },
  {
    id:'cs-loops',
    title:'6. Ranges, Comprehensions & Stateful Loops',
    code:`let odds = [x * 10 for x in 1..8 if x % 2 == 1]

let acc = loop (i: u64 = 0, total: u64 = 0) {
    if i == 5 { break total }
    continue(i + 1, total + i)
}`
  },
  {
    id:'cs-effects',
    title:'7. Services, Layers & Checked Failures',
    code:`@derive(Copy, Eq)
pub struct BadInput {}

pub service Clock { fn now_ms() -> u64 }
pub layer FixedClock(): Clock { fn now_ms() -> u64 { 1000 } }

pub fn stamp(x: u64) -> u64 needs { Clock } fails { BadInput } {
    if x == 0 { fail BadInput {} }
    Clock.now_ms() + x
}`
  },
  {
    id:'cs-tests',
    title:'8. Inline Deterministic VM Tests',
    code:`test "deterministic clock test" {
    provide { FixedClock } {
        assert (stamp(28) ?? 0) == 1028
        assert (stamp(0) ?? 99) == 99
    }
}`
  }
]

export const cliCommands=[
  ['blood new <name>', 'Scaffolds a new package.blood manifest and main.blood entry file'],
  ['blood check', 'Runs the K2 syntax, type, zero-RC ownership, and effect-row checker without linking machine code'],
  ['blood run', 'Compiles and executes the current package main entry point'],
  ['blood test --engine vm', 'Executes all declared test "..." blocks deterministically inside the Blood BIR VM'],
  ['blood build --release -o <bin>', 'Compiles an optimized native executable via Clang 16+ and lld'],
  ['blood build --release --target wasm32-wasip1 -o app.wasm', 'Cross-compiles a WASI P1 WebAssembly command module'],
  ['blood build --release --target wasm32 --cdylib -o lib.wasm', 'Builds a freestanding zero-OS-import WebAssembly shared module (used by Blood Compiler)'],
  ['blood toolchain list / use latest', 'Lists installed Blood toolchains and switches the active release']
]

export const comparisonRows=[
  [
    'Heap Memory Safety',
    'Zero-RC value semantics + origin tracking (no lifetime syntax, no GC)',
    'Affine ownership + explicit \'a lifetime annotations & Rc/Arc',
    'Concurrent mark-sweep garbage collector',
    'Manual allocator passing + runtime debug safety checks'
  ],
  [
    'Call-Site Mutation Visibility',
    'Explicit mut & move required at both signature and call site',
    '&mut T at call site; moves are implicit on non-Copy values',
    'Pointers (*T) & slices alias mutably without const marker',
    'Pointer (*T) parameters; copies vs aliasing by convention'
  ],
  [
    'Recoverable Errors',
    'Checked fails { E1, E2 } signature rows + ?, ??, try/catch',
    'Result<T, E> enum + ? trait conversion',
    'Multi-return (T, error) + manual if err != nil',
    'Error union !T + try / catch switch'
  ],
  [
    'Capabilities & Dependency Injection',
    'First-class service, layer, needs { ... }, lexical provide { ... }',
    'Trait generics or dyn Trait context structs',
    'interface{} / context.Context parameter threading',
    'Comptime generic parameters or vtable structs'
  ],
  [
    'Incremental Compiler Store',
    'Content-addressed K2 query store + BIR wire v33 VM',
    'rustc query graph + Cargo target cache',
    'Fast package object cache',
    'Self-hosted incremental ZIR/AIR cache'
  ],
  [
    'Built-in Deterministic VM Tests',
    'Native test "..." blocks run in sandboxed BIR VM with step budgets',
    '#[test] compiled to native OS threads',
    'go test compiled to native binaries',
    'test "..." compiled to native test runner'
  ]
]

export const glossaryTerms=[
  ['BIR (Blood Intermediate Representation)', 'Typed, closed mid-level IR lowered from K2 checked declarations and executed directly by the Blood VM or lowered to native code via Clang.'],
  ['Capability Row (needs)', 'A function signature clause (needs { std.sys.Stdio, Clock }) listing every external or domain service a function may invoke.'],
  ['Checked Failure Row (fails)', 'A typed signature clause (fails { IoError, DivideByZero }) enumerating every recoverable error a function can fail with.'],
  ['Closed World Linking', 'The stage (blood.link_closed_bir) where generic functions, methods, and lexical provide layers are resolved into a self-contained BIR image.'],
  ['Content-Addressed K2 Store', 'Blood compiler database storing parsed AST digests, symbol catalogs (std.catalog, std.names), and checked definitions keyed by cryptographic content hashes.'],
  ['Exclusive Mutable Borrow (mut)', 'A temporary unique write capability spelled mut in both parameter declaration and call expression, guaranteeing zero aliasing views.'],
  ['Layer', 'A concrete implementation of a Blood service (pub layer FixedClock(): Clock { ... }) wired lexically with provide { FixedClock }.'],
  ['Linear Type', 'A struct or handle marked linear that must be explicitly consumed exactly once along every control-flow path, preventing resource leaks at compile time.'],
  ['List Comprehension', 'Concise vector builder syntax ([expr for item in source if guard]) producing an owned Vec<T> without intermediate iterator adapter chains.'],
  ['MemFs / MemoryVolume', 'In-memory virtual filesystem service (std.sys.MemoryVolume) backing Blood Compiler in WebAssembly so zero host OS syscalls are ever required.'],
  ['Move Transfer (move)', 'Explicit ownership handoff (consume(move value)) that transfers a unique buffer or handle without copying and statically blocks use_after_move.'],
  ['Namespace', 'Top-level module declaration (namespace play) at the head of every .blood file grouping items without nested block indentation.'],
  ['Origin Tracking', 'Compile-time analysis in the Blood K2 checker that tracks where borrowed views originate so dangling references are impossible without lifetime annotations.'],
  ['Refinement Type', 'A constrained type alias (type Percent = u64 where self <= 100) carrying a boolean predicate verified via Type.check(value).'],
  ['ResidentState', 'Persistent in-memory K2 compiler session (blood.query.ResidentState) retained across browser worker calls so warm checks finish in ~135–185 ms.'],
  ['Service', 'An open capability interface (pub service Logger { ... }) decoupling domain code from concrete I/O or test doubles.'],
  ['Stateful Loop', 'Expression-oriented loop form (loop (i: u64 = 0, acc: u64 = 0) { ... }) updating loop bindings atomically via continue(...) and returning values via break expr.'],
  ['Zero-RC Value Semantics', 'Memory model where values have a single clear owner, cheap borrows, and deterministic scope drops with zero hidden atomic reference counting or GC pauses.']
]

export const roadmapMilestones=[
  {
    phase:'Shipped · Resident K2 Studio Launch',
    state:'done',
    items:[
      'Freestanding Blood K2 compiler & BIR VM compiled in --release mode with Binaryen wasm-opt (-50.1% WASM size, -58.3% std store).',
      'Resident std.sys.MemoryVolume + ResidentState + StdNamesMemo session delivering 134–186 ms warm Check and sub-second warm Test & Run.',
      'CodeMirror 6 studio with clickable main.blood:line:col diagnostic jumps, stdin drawer, bounded Deflate #code= sharing, and instant worker Cancel/Retry.',
      'Complete learning suite: 10 interactive tutorial lessons, 6 runnable exercises + 10-question quiz, cheatsheet, stdlib & CLI manuals, Rust/Go/Zig comparison, and daily upstream release verification.'
    ]
  },
  {
    phase:'Next Milestone · Multi-File & Offline Cache',
    state:'active',
    items:[
      'Multi-file virtual package tabs (/app/main.blood, /app/lib.blood, package.blood) inside the resident MemoryVolume.',
      'Optional IndexedDB caching of unpacked K2 sysroot tables for sub-300 ms cold startup on repeat visits.',
      'Inline CodeMirror gutter squiggles and hover diagnostic cards synchronized with background K2 Check.'
    ]
  },
  {
    phase:'Future Exploration · Compiler Introspection',
    state:'planned',
    items:[
      'Read-only BIR v33 bytecode and K2 query-hit inspector tab alongside program stdout.',
      'Step-by-step VM execution trace scrubber showing lexical service dispatch and deterministic step counts.',
      'Side-by-side version diff runner when upstream anomalyco/blood publishes new minor releases.'
    ]
  }
]

export const shortcutGroups=[
  {
    title:'Compiler Execution',
    rows:[
      ['Ctrl / Cmd + Enter', 'Compile and Run main.blood in the BIR VM'],
      ['Ctrl / Cmd + Shift + Enter', 'Compile and execute all test "..." blocks'],
      ['Ctrl / Cmd + S', 'Download current buffer as main.blood']
    ]
  },
  {
    title:'Global Navigation & Modals',
    rows:[
      ['Ctrl / Cmd + K', 'Open instant global search across docs, stdlib, examples & glossary'],
      ['?', 'Open keyboard shortcuts reference from any non-input context'],
      ['Escape', 'Close open search modal, shortcuts modal, nav dropdown, or studio focus mode']
    ]
  },
  {
    title:'CodeMirror 6 Studio Editor',
    rows:[
      ['Tab / Shift + Tab', 'Indent or outdent selected lines by 4 spaces'],
      ['Ctrl / Cmd + Z / Y', 'Undo or redo editor changes'],
      ['Ctrl / Cmd + F', 'Open in-buffer find & replace bar'],
      ['Enter / Space on diagnostic', 'Jump editor cursor straight to main.blood:line:col']
    ]
  }
]
