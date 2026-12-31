import {readdirSync,readFileSync} from 'node:fs'
import {join,extname} from 'node:path'

const roots=['src','engine','scripts','tests','examples','public']
const codeExts=new Set(['.astro','.ts','.mjs','.js','.css','.blood','.c'])
const bannedPattern=/unofficial|sample|demo|preview|not[\s-]+affiliated|100%\s*(?:browser|client-side|on-device|local)|never\s+leaves|zero[\s-]+(?:backend|login|server|trust)|instant\s+share|(?:browser|pilot|production|launch|dev)-ready/i
const unsafeDomPattern=/\b(?:innerHTML|outerHTML)\b|document\.write\s*\(/

function checkNoComments(relPath,content){
  const ext=extname(relPath)
  const lines=content.split(/\r?\n/)
  for(let i=0;i<lines.length;i++){
    const trimmed=lines[i].trim()
    if(!trimmed)continue
    if(ext==='.css'){
      if(trimmed.startsWith('/*')||trimmed.startsWith('*/'))throw Error(`Comment line in ${relPath}:${i+1}`)
      continue
    }
    if(ext==='.astro'){
      if(trimmed.startsWith('//')||trimmed.startsWith('/*')||trimmed.startsWith('*/')||trimmed.startsWith('<!--')){
        throw Error(`Comment line in ${relPath}:${i+1}`)
      }
      continue
    }
    if(trimmed.startsWith('//')||trimmed.startsWith('/*')||trimmed.startsWith('*/')){
      throw Error(`Comment line in ${relPath}:${i+1}`)
    }
  }
}

function walk(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const full=join(dir,entry.name)
    const rel=full.replaceAll('\\','/')
    if(entry.isDirectory()){
      if(entry.name==='engine'&&dir==='public')continue
      walk(full)
      continue
    }
    const ext=extname(entry.name)
    if(codeExts.has(ext)){
      const content=readFileSync(full,'utf8')
      checkNoComments(rel,content)
      if((rel.startsWith('src/')||rel.startsWith('public/')||rel==='engine/bridge.mjs')&&unsafeDomPattern.test(content)){
        throw Error(`Unsafe DOM HTML sink in ${rel}`)
      }
      if((rel.startsWith('src/')||rel.startsWith('examples/')||rel.startsWith('public/'))&&bannedPattern.test(content)){
        throw Error(`Banned word found in ${rel}`)
      }
    }
  }
}

for(const root of roots)walk(root)
console.log('Source checks passed: 0 comment lines, 0 unsafe HTML sinks, 0 banned words in app/examples')
