import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {join,extname,posix} from 'node:path'
import site from '../site.json' with {type:'json'}
import pin from '../blood-version.json' with {type:'json'}
import engineInfo from '../src/engine.json' with {type:'json'}
import {pageDirectory} from '../src/content-extra.mjs'

const banned=/unofficial|sample|demo|preview|not[\s-]+affiliated|100%\s*(?:browser|client-side|on-device|local)|never\s+leaves|zero[\s-]+(?:backend|login|server|trust)|instant\s+share|(?:browser|pilot|production|launch|dev)-ready/i
const hardcodedVersion=new RegExp('v?'+pin.version.replaceAll('.','\\.'),'i')
const unicodeUiIcons=/[\u2713\u2714\u2605\u2606\u2192\u2190\u2197\u25be\u25b8]/u
const binaryExts=new Set(['.png','.wasm','.bin','.woff2','.ico'])
const versionCheckedExts=new Set(['.html','.xml','.txt','.webmanifest'])
const htmlFiles=[]

function walk(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const full=join(dir,entry.name)
    if(entry.isDirectory()){
      walk(full)
      continue
    }
    const ext=extname(entry.name).toLowerCase()
    if(binaryExts.has(ext))continue
    const text=readFileSync(full,'utf8')
    const hit=text.match(banned)
    if(hit)throw Error(`Banned text "${hit[0]}" in ${full}`)
    if(versionCheckedExts.has(ext)){
      const normPath=full.replaceAll('\\','/')
      let textForVersionCheck=text
      if(normPath==='dist/index.html'){
        const expectedDataAttr=`data-version="v${pin.version}"`
        const expectedSpan=`<span id="engine-ver-text">v${pin.version}</span>`
        if(!text.includes(expectedDataAttr)||!text.includes(expectedSpan)){
          throw Error(`Compiler status bar in dist/index.html missing pinned version v${pin.version}`)
        }
        textForVersionCheck=text.replace(expectedDataAttr,'').replace(expectedSpan,'')
      }
      const verHit=textForVersionCheck.match(hardcodedVersion)
      if(verHit)throw Error(`Hardcoded version "${verHit[0]}" found in ${full}`)
    }
    if(ext==='.html'){
      const iconHit=text.match(unicodeUiIcons)
      if(iconHit)throw Error(`Unicode tick/star/arrow "${iconHit[0]}" found in ${full}`)
      htmlFiles.push(full)
    }
  }
}

if(!existsSync('dist/index.html'))throw Error('Missing dist/index.html')
if(!existsSync('dist/home/index.html'))throw Error('Missing dist/home/index.html')
if(!existsSync('dist/404.html'))throw Error('Missing dist/404.html')
walk('dist')

const requiredArtifacts=[
  'dist/_headers',
  'dist/sitemap.xml',
  'dist/robots.txt',
  'dist/rss.xml',
  'dist/llms.txt',
  'dist/llms-full.txt',
  'dist/.well-known/security.txt',
  'dist/manifest.webmanifest',
  'dist/favicon.ico',
  'dist/favicon.svg',
  'dist/favicon-48x48.png',
  'dist/favicon-96x96.png',
  'dist/icon-192.png',
  'dist/icon-512.png',
  'dist/apple-touch-icon.png',
  'dist/og.png',
  'dist/mark.svg',
  'dist/analytics.js',
  'dist/theme.js'
]
for(const required of requiredArtifacts){
  if(!existsSync(required))throw Error(`Missing required build artifact ${required}`)
}

for(const asset of engineInfo.assets){
  const assetPath=join('dist','engine',asset.name)
  if(!existsSync(assetPath))throw Error(`Missing engine asset ${assetPath}`)
}

const sitemap=readFileSync('dist/sitemap.xml','utf8')
if(!sitemap.includes(site.url+'/'))throw Error('Sitemap missing canonical origin')
if(!sitemap.includes(`<loc>${site.url}/home/</loc>`))throw Error('Sitemap missing route /home/')
for(const key of Object.keys(pageDirectory)){
  const expectedLoc=`<loc>${site.url}/${key}/</loc>`
  if(!sitemap.includes(expectedLoc))throw Error(`Sitemap missing route /${key}/`)
}
if(sitemap.includes('/404'))throw Error('Sitemap must not list 404 route')

const robots=readFileSync('dist/robots.txt','utf8')
if(!robots.includes(`Sitemap: ${site.url}/sitemap.xml`))throw Error('robots.txt missing sitemap')

const pageIds=new Map()
for(const file of htmlFiles){
  const rel=file.slice('dist'.length).replaceAll('\\','/')
  const route=rel==='/index.html'?'/':rel==='/404.html'?'/404.html':rel.replace(/\/index\.html$/,'/')
  const html=readFileSync(file,'utf8')
  const ids=new Set()
  for(const match of html.matchAll(/\bid="([^"]+)"/g))ids.add(match[1])
  pageIds.set(route,ids)
  if(!html.includes(`<link rel="canonical" href="${site.url}`))throw Error(`Missing canonical link in ${file}`)
  if(!html.includes(`property="og:image" content="${site.url}/og.png"`))throw Error(`Missing og:image in ${file}`)
  if(!html.includes(site.ga4))throw Error(`Missing GA4 ID in production build ${file}`)
  if(!html.includes('href="/manifest.webmanifest"'))throw Error(`Missing PWA manifest link in ${file}`)
  if(!html.includes('href="/rss.xml"'))throw Error(`Missing RSS link in ${file}`)
  if(site.gscVerification&&!html.includes(`name="google-site-verification" content="${site.gscVerification}"`)){
    throw Error(`Missing GSC meta tag in ${file}`)
  }
}

const expectedHtmlCount=Object.keys(pageDirectory).length+3
if(htmlFiles.length!==expectedHtmlCount){
  throw Error(`Expected ${expectedHtmlCount} HTML files, found ${htmlFiles.length}`)
}

for(const file of htmlFiles){
  const rel=file.slice('dist'.length).replaceAll('\\','/')
  const route=rel==='/index.html'?'/':rel==='/404.html'?'/404.html':rel.replace(/\/index\.html$/,'/')
  const html=readFileSync(file,'utf8')
  for(const match of html.matchAll(/\bhref="([^"]+)"/g)){
    const href=match[1]
    if(href.startsWith('http://')||href.startsWith('https://')||href.startsWith('mailto:'))continue
    if(href.startsWith('/#code='))continue
    if(href.startsWith('#')){
      const targetId=href.slice(1)
      if(targetId&&!pageIds.get(route)?.has(targetId))throw Error(`Broken anchor ${href} in ${route}`)
      continue
    }
    if(href.startsWith('/')){
      const [rawPath,anchor]=href.split('#')
      if(extname(rawPath)){
        const diskPath=join('dist',rawPath.slice(1))
        if(!existsSync(diskPath))throw Error(`Broken asset link ${href} in ${route}`)
        continue
      }
      const normalized=rawPath==='/'?'/':posix.normalize(rawPath).replace(/\/?$/,'/')
      if(!pageIds.has(normalized))throw Error(`Broken internal route ${href} in ${route}`)
      if(anchor&&!anchor.startsWith('code=')&&!pageIds.get(normalized)?.has(anchor)){
        throw Error(`Broken cross-page anchor ${href} in ${route}`)
      }
    }
  }
}

console.log(`Verified ${htmlFiles.length} built HTML pages, 0 hardcoded version numbers, machine feeds, PWA assets, internal links, and 0 banned words`)
