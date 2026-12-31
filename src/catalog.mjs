export const exampleMeta={
  hello:{
    label:'Hello world',
    category:'Fundamentals',
    summary:'Write formatted UTF-8 text to standard output with checked Stdio capabilities and an inline VM assertion.',
    expected:'Hello, Blood!'
  },
  functions:{
    label:'Functions',
    category:'Fundamentals',
    summary:'Declare typed parameters and expression-oriented return bodies without boilerplate return statements.',
    expected:'49'
  },
  sum:{
    label:'Loop sum',
    category:'Fundamentals',
    summary:'Accumulate values cleanly with Blood stateful loop bindings, continue updates, and typed break values.',
    expected:'55'
  },
  structs:{
    label:'Structs',
    category:'Data Modeling',
    summary:'Define nominal record types with typed fields and construct instances using clean literal syntax.',
    expected:'13'
  },
  enums:{
    label:'Enums and match',
    category:'Data Modeling',
    summary:'Model closed variants with enums and branch exhaustively using compile-time checked match expressions.',
    expected:'red'
  },
  ownership:{
    label:'Ownership and move',
    category:'Memory & Effects',
    summary:'Transfer unique buffer ownership explicitly with move without hidden reference counting or garbage collection.',
    expected:'3'
  },
  failures:{
    label:'Needs and fails',
    category:'Memory & Effects',
    summary:'Track recoverable failure types in function signatures and propagate errors concisely with the ? operator.',
    expected:'9'
  },
  collections:{
    label:'Collections',
    category:'Standard Library',
    summary:'Allocate contiguous Vec buffers with zero reference-counting overhead and inspect element counts.',
    expected:'3'
  },
  text:{
    label:'Text processing',
    category:'Standard Library',
    summary:'Query UTF-8 str values with built-in substring and length operations.',
    expected:'true'
  },
  tests:{
    label:'Unit tests',
    category:'Standard Library',
    summary:'Co-locate deterministic test blocks beside library functions and verify behavior in the Blood VM.',
    expected:'42'
  }
}

export const tutorialLessons=[
  {
    id:'lesson-hello',
    number:1,
    title:'Hello Blood & Standard Output',
    summary:'Every Blood file belongs to a namespace. Main declares the host services it needs and the errors it can fail with right in its signature.',
    points:[
      'namespace groups declarations without nested indentation or import lists.',
      'needs { std.sys.Stdio } declares terminal stream access explicitly in the type signature.',
      'String interpolation embeds expressions with "${expr}" and ? propagates I/O failures.'
    ],
    challenge:'Change the greeting string and update the assertion length check so both Run and Test pass.',
    code:`namespace tutorial

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let language = "Blood"
    std.sys.Stdio.write_out("Welcome to \${language}!\\n")?
}

test "greeting length" {
    let word = "Blood"
    assert word.len() == 5
}
`,
    expected:'Welcome to Blood!\n'
  },
  {
    id:'lesson-scalars',
    number:2,
    title:'Variables, Scalars & Checked Math',
    summary:'Bindings use plain let and allow reassignment in scope. Arithmetic checks overflow by default, and numeric width conversions use explicit methods.',
    points:[
      'Use u8..u64, i8..i64, f32, f64, bool, and UTF-8 str.',
      'Plain let bindings are mutable locally without a separate let mut keyword.',
      'Blood has no implicit numeric widening or as keyword; call .to_u64() or .to_i64().'
    ],
    challenge:'Change bonus to 25u32 and verify how explicit .to_u64() keeps mixed-width arithmetic bug-free.',
    code:`namespace tutorial

pub fn score_with_bonus(base: u64, bonus: u32) -> u64 {
    let total = base
    total += bonus.to_u64()
    total
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let final_score = score_with_bonus(100, 28u32)
    std.sys.Stdio.write_out("\${final_score}\\n")?
}

test "checked conversion" {
    assert score_with_bonus(40, 2u32) == 42
}
`,
    expected:'128\n'
  },
  {
    id:'lesson-functions',
    number:3,
    title:'Functions & Expression Bodies',
    summary:'Functions evaluate their final expression as the return value. Parameters borrow read-only by default so callers keep ownership automatically.',
    points:[
      'Parameters default to read-only borrows with zero copying.',
      'if and match are expressions that can compute and return values directly.',
      'Write return early only when exiting before the final expression.'
    ],
    challenge:'Add a clamp threshold for values above 100 and add an assertion for clamp_band(150).',
    code:`namespace tutorial

pub fn clamp_band(n: i64) -> i64 {
    if n < 0 {
        0
    } else if n > 100 {
        100
    } else {
        n
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("\${clamp_band(72)} / \${clamp_band(-9)}\\n")?
}

test "band clamping" {
    assert clamp_band(-5) == 0
    assert clamp_band(48) == 48
    assert clamp_band(140) == 100
}
`,
    expected:'72 / 0\n'
  },
  {
    id:'lesson-loops',
    number:4,
    title:'Ranges & Stateful Loops',
    summary:'Blood pairs familiar range iteration (for i in 0..n) with expression-oriented loop bindings that carry state cleanly across iterations via continue(...).',
    points:[
      '0..n excludes n while 1..=n includes the upper bound.',
      'loop (state = init) updates all loop variables atomically in continue(...).',
      'break expr exits the loop and yields expr as the loop result.'
    ],
    challenge:'Compute the factorial of 6 instead of 5 and check the result in the VM test.',
    code:`namespace tutorial

pub fn factorial(limit: u64) -> u64 {
    loop (n: u64 = 1, acc: u64 = 1) {
        if n > limit { break acc }
        continue(n + 1, acc * n)
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("5! = \${factorial(5)}\\n")?
}

test "factorial values" {
    assert factorial(0) == 1
    assert factorial(5) == 120
}
`,
    expected:'5! = 120\n'
  },
  {
    id:'lesson-structs',
    number:5,
    title:'Structs, Field Defaults & Methods',
    summary:'Structs group named fields with optional default values. Functions named Type.method taking Type first act as dot-callable methods.',
    points:[
      'Struct fields can declare default values directly in the type definition.',
      'Define methods as pub fn Type.name(self_val: Type, ...) for dot syntax.',
      'Struct update syntax Type { field: new_val, ..base } derives updated records cleanly.'
    ],
    challenge:'Create a rectangle with width 9 and height 4 using ..unit_box or a fresh literal and print its area.',
    code:`namespace tutorial

@derive(Copy, Eq)
pub struct Rect {
    pub width: u64 = 1
    pub height: u64 = 1
}

pub fn Rect.area(r: Rect) -> u64 {
    r.width * r.height
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let base = Rect { width: 6 }
    let panel = Rect { height: 7, ..base }
    std.sys.Stdio.write_out("area = \${panel.area()}\\n")?
}

test "struct defaults and methods" {
    let unit = Rect {}
    assert unit.area() == 1
    assert (Rect { width: 4, height: 5 }).area() == 20
}
`,
    expected:'area = 42\n'
  },
  {
    id:'lesson-enums',
    number:6,
    title:'Enums & Exhaustive Pattern Matching',
    summary:'Enums model closed state machines where illegal combinations cannot exist. The compiler verifies that every match handles all variants.',
    points:[
      'Variants can be unit tags, single-value payloads, or named-field records.',
      'Leading-dot shorthand (.Active) keeps match arms concise when the enum type is known.',
      'if value is .Variant(x) handles single-branch checks without a full match.'
    ],
    challenge:'Add a Cancelled variant to JobState and handle it in describe_job.',
    code:`namespace tutorial

@derive(Copy, Eq)
pub enum JobState {
    Queued
    Running { workers: u64 }
    Finished(u64)
}

pub fn describe_job(state: JobState) -> str {
    match state {
        .Queued => "queued",
        .Running { workers } => "running on \${workers} workers",
        .Finished(ms) => "finished in \${ms} ms",
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let job = JobState.Running { workers: 4 }
    std.sys.Stdio.write_out("\${describe_job(job)}\\n")?
}

test "exhaustive enum matching" {
    assert describe_job(.Queued) == "queued"
    assert describe_job(.Finished(18)) == "finished in 18 ms"
}
`,
    expected:'running on 4 workers\n'
  },
  {
    id:'lesson-ownership',
    number:7,
    title:'Zero-RC Ownership, Borrowing & Move',
    summary:'Blood tracks value origins at compile time with zero lifetime annotations and zero reference counting. Borrow by default, mutate with mut, transfer with move.',
    points:[
      'Read parameters (xs: Vec<u64>) borrow without copying or consuming the caller binding.',
      'mut parameters (mut xs: Vec<u64>) grant exclusive in-place write access.',
      'move parameters (move xs: Vec<u64>) transfer ownership and prevent use-after-move.'
    ],
    challenge:'Try reading numbers after into_sum(move numbers) and click Check to see Blood catch use_after_move.',
    code:`namespace tutorial

pub fn push_next(mut items: Vec<u64>, value: u64) {
    items.push(value)
}

pub fn peek_len(items: Vec<u64>) -> u64 {
    items.len()
}

pub fn into_sum(move items: Vec<u64>) -> u64 {
    let total: u64 = 0
    for n in items {
        total += n
    }
    total
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let numbers: Vec<u64> = [10, 20]
    push_next(mut numbers, 15)
    let count = peek_len(numbers)
    let sum = into_sum(move numbers)
    std.sys.Stdio.write_out("count=\${count}, sum=\${sum}\\n")?
}

test "borrow mutate and move" {
    let xs: Vec<u64> = [3, 4]
    push_next(mut xs, 5)
    assert peek_len(xs) == 3
    assert into_sum(move xs) == 12
}
`,
    expected:'count=3, sum=45\n'
  },
  {
    id:'lesson-failures',
    number:8,
    title:'Checked Failures, ? & try/catch',
    summary:'Recoverable errors appear in a function fails { ... } clause. Callers propagate with ?, supply fallbacks with ??, or pattern-match inside try/catch.',
    points:[
      'Any struct or enum satisfying Discard can act as a zero-overhead typed failure.',
      'expr ?? fallback recovers inline when a call fails or returns Option.None.',
      'try { ... } catch { Pattern => ... } handles specific failure types deterministically.'
    ],
    challenge:'Test safe_divide(20, 0) with ?? 999 and verify the fallback branch.',
    code:`namespace tutorial

@derive(Copy, Eq)
pub struct DivideByZero {}

pub fn checked_div(a: u64, b: u64) -> u64 fails { DivideByZero } {
    if b == 0 { fail DivideByZero {} }
    a / b
}

pub fn ratio_label(a: u64, b: u64) -> str {
    try {
        let q = checked_div(a, b)?
        "quotient=\${q}"
    } catch {
        DivideByZero {} => "undefined",
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let fallback = checked_div(12, 0) ?? 0
    std.sys.Stdio.write_out("\${ratio_label(36, 4)}, fallback=\${fallback}\\n")?
}

test "typed failure handling" {
    assert (checked_div(15, 3) ?? 0) == 5
    assert ratio_label(9, 0) == "undefined"
}
`,
    expected:'quotient=9, fallback=0\n'
  },
  {
    id:'lesson-collections',
    number:9,
    title:'Vec, Map & List Comprehensions',
    summary:'Standard collections live in the prelude with expressive list comprehensions and explicit view lookups that avoid hidden heap clones.',
    points:[
      'Comprehensions [expr for x in items if cond] build filtered vectors in one expression.',
      'Map<K, V> preserves insertion order and supports borrow lookups via get_view.',
      'm.get(key) ?? default looks up a key with an ergonomic miss fallback.'
    ],
    challenge:'Filter for even numbers in the comprehension and check the new sum.',
    code:`namespace tutorial

pub fn doubled_odds(items: Vec<u64>) -> Vec<u64> {
    [n * 2 for n in items if n % 2 == 1]
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let out = doubled_odds([1, 2, 3, 4, 5])
    let table = Map.new<str, u64>()
    table.insert("items", out.len())
    let count = table.get("items") ?? 0
    std.sys.Stdio.write_out("matched=\${count}, first=\${out[0]}\\n")?
}

test "comprehensions and maps" {
    let res = doubled_odds([2, 5, 7])
    assert res.len() == 2
    assert res[0] == 10
    assert res[1] == 14
}
`,
    expected:'matched=3, first=2\n'
  },
  {
    id:'lesson-testing',
    number:10,
    title:'Services, Mocking & VM Unit Tests',
    summary:'Blood services decouple interface from implementation. Code asks for a service in needs { ... }, while main and tests wire concrete layers with provide { ... }.',
    points:[
      'service declares an open capability interface without global singletons.',
      'layer implements a service so tests can inject deterministic fakes in one line.',
      'Click Test in the toolbar to run every test block in the sandboxed Blood VM.'
    ],
    challenge:'Write a second layer FixedRate(20) and test tax_for(500) under that provider.',
    code:`namespace tutorial

pub service TaxRate {
    fn percent() -> u64
}

pub layer StandardTax(): TaxRate {
    fn percent() -> u64 { 15 }
}

pub fn compute_tax(amount: u64) -> u64 needs { TaxRate } {
    (amount * TaxRate.percent()) / 100
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let tax = provide { StandardTax } { compute_tax(200) }
    std.sys.Stdio.write_out("tax=\${tax}\\n")?
}

test "service injection" {
    provide { StandardTax } {
        assert compute_tax(400) == 60
    }
}
`,
    expected:'tax=30\n'
  }
]

export const referenceSnippets=[
  {
    id:'ref-ownership-modes',
    title:'Parameter Access Modes (Borrow, Exclusive Mut, Move)',
    explanation:'Parameters borrow read-only unless marked mut or move, and callers repeat mut or move at the call site so ownership transfers are visible everywhere.',
    code:`namespace reference

pub fn inspect_len(words: Vec<str>) -> u64 {
    words.len()
}

pub fn append_word(mut words: Vec<str>, move next: str) {
    words.push(move next)
}

pub fn consume_words(move words: Vec<str>) -> u64 {
    words.len()
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let list: Vec<str> = ["alpha"]
    append_word(mut list, "beta")
    let seen = inspect_len(list)
    let owned = consume_words(move list)
    std.sys.Stdio.write_out("\${seen}:\${owned}\\n")?
}

test "access modes" {
    let v: Vec<str> = ["one"]
    append_word(mut v, "two")
    assert inspect_len(v) == 2
    assert consume_words(move v) == 2
}
`,
    expected:'2:2\n'
  },
  {
    id:'ref-pattern-matching',
    title:'Option, Result & Guarded Pattern Matching',
    explanation:'Blood uses leading-dot variants (.Some(x), .None, .Ok(v), .Err(e)), inline is tests, let-else guards, and exhaustive match blocks.',
    code:`namespace reference

pub fn parse_positive(raw: Option<i64>) -> u64 {
    let .Some(value) = raw else { return 0 }
    match value {
        n if n > 0 => n.to_u64(),
        _ => 0,
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let a = parse_positive(.Some(28))
    let b = parse_positive(.Some(-4))
    std.sys.Stdio.write_out("\${a},\${b}\\n")?
}

test "option and match guards" {
    assert parse_positive(.None) == 0
    assert parse_positive(.Some(19)) == 19
}
`,
    expected:'28,0\n'
  },
  {
    id:'ref-effects-services',
    title:'Effect Clauses: needs, fails & provide',
    explanation:'Return types precede needs and fails clauses. Root entry points and tests wire service providers lexically using provide { Layer } { ... }.',
    code:`namespace reference

@derive(Copy, Eq)
pub struct LimitExceeded { pub max: u64 }

pub service Quota {
    fn ceiling() -> u64
}

pub layer TierOneQuota(): Quota {
    fn ceiling() -> u64 { 64 }
}

pub fn check_size(bytes: u64) -> u64 needs { Quota } fails { LimitExceeded } {
    let max = Quota.ceiling()
    if bytes > max { fail LimitExceeded { max } }
    bytes
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let ok_val = provide { TierOneQuota } { check_size(48) ?? 0 }
    let capped = provide { TierOneQuota } { check_size(128) ?? 64 }
    std.sys.Stdio.write_out("\${ok_val}/\${capped}\\n")?
}

test "quota service and failure" {
    provide { TierOneQuota } {
        assert (check_size(32) ?? 0) == 32
        assert (check_size(90) ?? 1) == 1
    }
}
`,
    expected:'48/64\n'
  }
]

export const faqEntries=[
  [
    'Where is my Blood source code stored and processed?',
    'Compilation and execution happen inside your browser using a sandboxed WebAssembly worker. Your editor buffer is saved in browser localStorage for convenience across page reloads and is not sent to a remote compilation server.'
  ],
  [
    'How do shareable compiler links work without a backend database?',
    'Clicking Share compresses your Blood source code with raw Deflate and encodes it into the URL fragment (#code=...). URL fragments stay client-side and are excluded from analytics.'
  ],
  [
    'Which version of Blood runs in this online compiler?',
    'The workspace runs the latest pinned official Blood compiler and BIR virtual machine release compiled from anomalyco/blood under the MIT license with a resident K2 virtual filesystem.'
  ],
  [
    'What is the difference between Run, Check, and Test?',
    'Run type-checks your program, links closed BIR, and executes pub fn main() under captured standard streams. Check verifies syntax, types, ownership borrows, and service/failure rows across all items. Test executes every declared test block in the Blood VM.'
  ],
  [
    'How do I pass standard input (stdin) to a running Blood program?',
    'Expand the Standard Input drawer in the Output pane and enter text before clicking Run. Your program can read those bytes through std.sys.Stdio (for instance std.sys.Stdio.read_all_bytes(1024)?.to_str()?).'
  ],
  [
    'Why are native OS files, sockets, and C FFI calls blocked in the browser?',
    'For strict security and deterministic isolation, the WebAssembly bridge rejects host OS imports and runs inside an in-memory virtual volume. Install the native Blood CLI and Clang 16+ when building native executables or FFI libraries.'
  ],
  [
    'What resource limits apply to browser execution?',
    'Source code, standard input, and captured output each allow up to 64 KiB. Each VM invocation runs under a 1,000,000-step budget, 16 MiB VM heap budget, 100,000-allocation ceiling, and a 60-second worker watchdog with instant Cancel recovery.'
  ],
  [
    'Why is the first compile slower than subsequent Runs or Checks?',
    'On first load, the browser downloads and caches the versioned WebAssembly compiler and standard library archive, then seeds the resident K2 query graph. Subsequent warm Check, Test, and Run actions reuse the in-memory session in under a second.'
  ],
  [
    'Does Google Analytics ever see my code or shared URL fragments?',
    'Never. Analytics runs only on production builds and explicitly strips query parameters, URL fragments (#code=...), and referrers, recording only the clean canonical page pathname.'
  ],
  [
    'Can I search documentation, use keyboard shortcuts, or feed docs to AI coding agents?',
    'Press Ctrl/Cmd + K from any page to search pages, stdlib signatures, examples, and glossary terms, or press ? to inspect all editor and workspace shortcuts. Machine-readable indexes are published at /llms.txt, /llms-full.txt, and /rss.xml.'
  ]
]
