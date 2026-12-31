import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {join,extname,posix} from 'node:path'
import site from '../site.json' with {type:'json'}
import engineInfo from '../src/engine.json' with {type:'json'}

const banned=/unofficial|sample|demo|preview/i
const binaryExts=new Set(['.png','.wasm','.bin','.woff2','.ico'])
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
    if(hit)throw Error(`Banned word "${hit[0]}" in ${full}`)
    if(ext==='.html')htmlFiles.push(full)
  }
}

if(!existsSync('dist/index.html'))throw Error('Missing dist/index.html')
walk('dist')

for(const required of ['dist/_headers','dist/sitemap.xml','dist/robots.txt','dist/og.png','dist/mark.svg','dist/analytics.js','dist/theme.js']){
  if(!existsSync(required))throw Error(`Missing required build artifact ${required}`)
}

for(const asset of engineInfo.assets){
  const assetPath=join('dist','engine',asset.name)
  if(!existsSync(assetPath))throw Error(`Missing engine asset ${assetPath}`)
}

const sitemap=readFileSync('dist/sitemap.xml','utf8')
if(!sitemap.includes(site.url+'/'))throw Error('Sitemap missing canonical origin')

const robots=readFileSync('dist/robots.txt','utf8')
if(!robots.includes(`Sitemap: ${site.url}/sitemap.xml`))throw Error('robots.txt missing sitemap')

const pageIds=new Map()
for(const file of htmlFiles){
  const rel=file.slice('dist'.length).replaceAll('\\','/')
  const route=rel==='/index.html'?'/':rel.replace(/\/index\.html$/,'/')
  const html=readFileSync(file,'utf8')
  const ids=new Set()
  for(const match of html.matchAll(/\bid="([^"]+)"/g))ids.add(match[1])
  pageIds.set(route,ids)
  if(!html.includes(`<link rel="canonical" href="${site.url}`))throw Error(`Missing canonical link in ${file}`)
  if(!html.includes(`property="og:image" content="${site.url}/og.png"`))throw Error(`Missing og:image in ${file}`)
  if(!html.includes(site.ga4))throw Error(`Missing GA4 ID in production build ${file}`)
  if(site.gscVerification&&!html.includes(`name="google-site-verification" content="${site.gscVerification}"`)){
    throw Error(`Missing GSC meta tag in ${file}`)
  }
}

for(const file of htmlFiles){
  const rel=file.slice('dist'.length).replaceAll('\\','/')
  const route=rel==='/index.html'?'/':rel.replace(/\/index\.html$/,'/')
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

console.log(`Verified ${htmlFiles.length} built HTML pages, SEO tags, internal links, engine chunks, and 0 banned words`)
