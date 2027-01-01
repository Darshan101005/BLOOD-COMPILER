import {writeFileSync,readFileSync} from 'node:fs'
import site from '../site.json' with {type:'json'}
import {exampleMeta,tutorialLessons,referenceSnippets,faqEntries} from '../src/catalog.mjs'
import {pageDirectory,codingExercises,stdlibModules,cheatsheetBlocks,cliCommands,comparisonRows,glossaryTerms} from '../src/content-extra.mjs'

const pageKeys=Object.keys(pageDirectory)
const allRoutes=['','home/',...pageKeys.map(k=>`${k}/`)]

const urls=allRoutes.map(path=>`<url><loc>${site.url}/${path}</loc><lastmod>2027-01-01</lastmod><changefreq>${path===''||path==='home/'?'daily':'weekly'}</changefreq><priority>${path===''?'1.0':path==='home/'?'0.9':'0.8'}</priority></url>`).join('')
writeFileSync('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`)

writeFileSync('public/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`)

const xmlEscape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

const rssItems=[
  {
    title:'Blood Compiler — Resident K2 Browser WebAssembly Studio',
    path:'',
    desc:'Compile, type-check zero-RC ownership, and run Blood unit tests in your browser with sub-second warm K2 queries.'
  },
  {
    title:'Blood Compiler Overview & Architecture Showcase',
    path:'home/',
    desc:'Explore the five-stage K2 and BIR execution pipeline, zero-RC ownership mechanics, benchmarks, and OS installation guides.'
  },
  ...['changelog','learn','exercises','cheatsheet','stdlib','cli','compare','features'].map(key=>({
    title:pageDirectory[key].title,
    path:`${key}/`,
    desc:pageDirectory[key].description
  }))
].map(item=>`<item><title>${xmlEscape(item.title)}</title><link>${site.url}/${item.path}</link><guid>${site.url}/${item.path}</guid><pubDate>Thu, 31 Dec 2026 09:00:00 GMT</pubDate><description>${xmlEscape(item.desc)}</description></item>`).join('')

writeFileSync('public/rss.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xmlEscape(site.name)}</title><link>${site.url}/</link><description>${xmlEscape('Official-pin Blood client-side WebAssembly online compiler, interactive tutorial, exercises, and systems language reference.')}</description><language>en-us</language><lastBuildDate>Thu, 31 Dec 2026 09:00:00 GMT</lastBuildDate><atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>${rssItems}</channel></rss>\n`)

const llmsLines=[
  `# ${site.name} — Online Blood Program Compiler & Playground`,
  '',
  `> ${site.name} (${site.url}) is the browser-based online Blood compiler, Blood program compiler, and interactive Blood programming language playground. It runs the official MIT-licensed Blood K2 ownership checker and deterministic BIR virtual machine inside a WebAssembly worker.`,
  '',
  '## Primary Entry Points',
  `- [Blood Online Compiler & Playground](${site.url}/): Interactive Blood CodeMirror 6 IDE to compile, run, check, and unit-test Blood programs online with stdin, clickable diagnostics, and Deflate #code= share URLs.`,
  `- [Platform Home & Overview](${site.url}/home/): Interactive five-stage compiler pipeline, zero-RC ownership walkthrough, benchmarks, and OS install tabs.`,
  ...pageKeys.map(key=>`- [${pageDirectory[key].title}](${site.url}/${key}/): ${pageDirectory[key].description}`),
  '',
  '## Machine-Readable Feeds',
  `- [Full Blood LLM Reference](${site.url}/llms-full.txt): Complete Blood syntax cheatsheet, 10 tutorial lessons, 10 verified examples, stdlib signatures, CLI flags, and glossary.`,
  `- [RSS 2.0 Feed](${site.url}/rss.xml): Release and documentation feed.`,
  `- [XML Sitemap](${site.url}/sitemap.xml): Canonical route index.`,
  `- [Security Policy](${site.url}/.well-known/security.txt): RFC 9116 vulnerability disclosure contact.`
]
writeFileSync('public/llms.txt',llmsLines.join('\n')+'\n')

const exampleBlocks=Object.keys(exampleMeta).map(name=>{
  const code=readFileSync(`examples/${name}.blood`,'utf8').trim()
  const meta=exampleMeta[name]
  return `### ${meta.label} (${meta.category})\n${meta.summary}\nExpected stdout: \`${meta.expected}\`\n\n\`\`\`blood\n${code}\n\`\`\``
}).join('\n\n')

const fullLines=[
  `# ${site.name} — Complete Blood Technical Reference`,
  '',
  `Canonical URL: ${site.url}/`,
  `Upstream Compiler: anomalyco/blood (latest pinned release, MIT License)`,
  `Execution Model: Browser WebAssembly worker (resident std.sys.MemoryVolume + K2 ResidentState + BIR VM)`,
  '',
  '## 1. Blood Syntax Cheatsheet',
  '',
  ...cheatsheetBlocks.map(b=>`### ${b.title}\n\`\`\`blood\n${b.code}\n\`\`\`\n`),
  '## 2. Verified Blood Examples',
  '',
  exampleBlocks,
  '',
  '## 3. Interactive Blood Tutorial Lessons',
  '',
  ...tutorialLessons.map(l=>`### Lesson ${l.number}: ${l.title}\n${l.summary}\n${l.points.map(p=>`- ${p}`).join('\n')}\n\n\`\`\`blood\n${l.code.trim()}\n\`\`\`\n`),
  '## 4. Standard Library Signatures',
  '',
  ...stdlibModules.map(m=>`### ${m.name} — ${m.header}\n${m.summary}\n${m.signatures.map(([sig,fx,desc])=>`- \`${sig}\` (${fx}): ${desc}`).join('\n')}\n\n\`\`\`blood\n${m.code.trim()}\n\`\`\`\n`),
  '## 5. Reference Patterns',
  '',
  ...referenceSnippets.map(r=>`### ${r.title}\n${r.explanation}\n\n\`\`\`blood\n${r.code.trim()}\n\`\`\`\n`),
  '## 6. Coding Exercises & Verified Solutions',
  '',
  ...codingExercises.map(e=>`### Exercise ${e.number}: ${e.title} (${e.difficulty} · ${e.topic})\n${e.prompt}\n\n\`\`\`blood\n${e.solution.trim()}\n\`\`\`\n`),
  '## 7. Native Blood CLI Commands',
  '',
  ...cliCommands.map(([cmd,desc])=>`- \`${cmd}\`: ${desc}`),
  '',
  '## 8. Blood vs Rust, Go & Zig',
  '',
  ...comparisonRows.map(([dim,blood,rust,go,zig])=>`- **${dim}** — Blood: ${blood} | Rust: ${rust} | Go: ${go} | Zig: ${zig}`),
  '',
  '## 9. Blood Glossary',
  '',
  ...glossaryTerms.map(([term,def])=>`- **${term}**: ${def}`),
  '',
  '## 10. Frequently Asked Questions',
  '',
  ...faqEntries.map(([q,a])=>`### ${q}\n${a}\n`)
]
writeFileSync('public/llms-full.txt',fullLines.join('\n')+'\n')
