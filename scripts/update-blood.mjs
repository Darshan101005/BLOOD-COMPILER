import {readFileSync,writeFileSync,existsSync,mkdtempSync,rmSync,readdirSync,chmodSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

function parseSemver(tag){
  const m=String(tag||'').trim().match(/^v?(\d+)\.(\d+)\.(\d+)$/)
  return m?[Number(m[1]),Number(m[2]),Number(m[3])]:null
}

function compareSemver(a,b){
  for(let i=0;i<3;i++){
    if(a[i]!==b[i])return b[i]-a[i]
  }
  return 0
}

function findInTree(dir,predicate){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const full=join(dir,entry.name)
    if(predicate(full,entry))return full
    if(entry.isDirectory()){
      const nested=findInTree(full,predicate)
      if(nested)return nested
    }
  }
  return null
}

const pinRaw=readFileSync('blood-version.json','utf8')
const pin=JSON.parse(pinRaw)

const headers={
  Accept:'application/vnd.github+json',
  'User-Agent':'blood-compiler-auto-updater'
}
if(process.env.GITHUB_TOKEN){
  headers.Authorization=`Bearer ${process.env.GITHUB_TOKEN}`
}

const res=await fetch('https://api.github.com/repos/anomalyco/blood/releases?per_page=100',{headers})
if(!res.ok)throw Error(`GitHub releases API failed with HTTP ${res.status}`)
const allReleases=await res.json()
if(!Array.isArray(allReleases))throw Error('Unexpected GitHub releases payload')

const candidates=allReleases
  .filter(r=>r&&!r.draft&&!r.prerelease&&parseSemver(r.tag_name))
  .filter(r=>Array.isArray(r.assets)&&r.assets.some(a=>a.name.endsWith('linux-x86_64.tar.gz'))&&r.assets.some(a=>a.name==='SHA256SUMS.txt'))
  .sort((a,b)=>compareSemver(parseSemver(a.tag_name),parseSemver(b.tag_name)))

if(!candidates.length)throw Error('No valid Blood compiler release found upstream')
const release=candidates[0]
const version=String(release.tag_name).replace(/^v/,'')
console.log('Pinned:',pin.version,'Latest upstream compiler:',version)
if(version===pin.version&&!process.argv.includes('--force')){
  console.log('Already up to date')
  process.exit(0)
}

const run=(cmd,args,env=process.env)=>execFileSync(cmd,args,{stdio:'inherit',env})
const directory=mkdtempSync(join(tmpdir(),'blood-update-'))
const npmCmd=process.platform==='win32'?'npm.cmd':'npm'

try{
  const source=join(directory,'source')
  const releaseDir=join(directory,'compiler')
  const archive=join(directory,'blood.tar.gz')
  const asset=release.assets.find(item=>item.name.endsWith('linux-x86_64.tar.gz'))
  const checksums=release.assets.find(item=>item.name==='SHA256SUMS.txt')
  if(!asset||!checksums)throw Error('Incomplete upstream release assets')

  run('git',['clone','--depth','1','--branch',release.tag_name,'https://github.com/anomalyco/blood.git',source])
  run('curl',['-fsSL',asset.browser_download_url,'-o',archive])
  const sums=execFileSync('curl',['-fsSL',checksums.browser_download_url],{encoding:'utf8'})
  const expected=sums.split(/\r?\n/).find(line=>line.trim().endsWith(asset.name))?.trim().split(/\s+/)[0]
  const actual=createHash('sha256').update(readFileSync(archive)).digest('hex')
  if(!expected||actual!==expected)throw Error('Compiler archive SHA-256 checksum mismatch')

  run('mkdir',['-p',releaseDir])
  run('tar',['-xpf',archive,'-C',releaseDir])

  const preferredBlood=[join(releaseDir,'blood'),join(releaseDir,'bin','blood')].find(p=>existsSync(p))
  const bloodBin=preferredBlood||findInTree(releaseDir,(_,e)=>e.isFile()&&e.name==='blood')
  if(!bloodBin||!existsSync(bloodBin))throw Error('Missing blood binary in release archive')
  chmodSync(bloodBin,0o755)

  const preferredStd=[join(releaseDir,'std-store'),join(releaseDir,'share','blood','std-store')].find(p=>existsSync(join(p,'sysroot.k2')))
  const sysrootFile=preferredStd?join(preferredStd,'sysroot.k2'):findInTree(releaseDir,(_,e)=>e.isFile()&&e.name==='sysroot.k2')
  if(!sysrootFile)throw Error('Missing standard library store (sysroot.k2) in release archive')
  const stdDir=preferredStd||join(sysrootFile,'..')

  const env={
    ...process.env,
    BLOOD:bloodBin,
    BLOOD_SOURCE:source,
    BLOOD_STD:stdDir,
    BLOOD_TOOLCHAIN:'local',
    REQUIRE_WASM_OPT:'1'
  }

  writeFileSync('blood-version.json',JSON.stringify({version})+'\n')
  try{
    run(process.execPath,['scripts/build-engine.mjs'],env)
    run(process.execPath,['scripts/examples.mjs','--native'],env)
    run(npmCmd,['test'],env)
    run(process.execPath,['engine/examples.mjs'],env)
    run(npmCmd,['run','build'],env)
  }catch(error){
    writeFileSync('blood-version.json',pinRaw)
    throw error
  }
}finally{
  rmSync(directory,{recursive:true,force:true})
}
