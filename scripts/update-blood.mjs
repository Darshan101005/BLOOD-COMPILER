import {readFileSync,writeFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const pinRaw=readFileSync('blood-version.json','utf8')
const pin=JSON.parse(pinRaw)
const release=JSON.parse(execFileSync('curl',['-fsSL','https://api.github.com/repos/anomalyco/blood/releases/latest'],{encoding:'utf8'}))
const version=String(release.tag_name||'').replace(/^v/,'')
if(!/^\d+\.\d+\.\d+$/.test(version))throw Error(`Unexpected release tag: ${release.tag_name}`)
console.log('Pinned:',pin.version,'Latest upstream:',version)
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
  const expected=sums.split(/\r?\n/).find(line=>line.endsWith(asset.name))?.trim().split(/\s+/)[0]
  const actual=createHash('sha256').update(readFileSync(archive)).digest('hex')
  if(!expected||actual!==expected)throw Error('Compiler archive SHA-256 checksum mismatch')

  run('mkdir',['-p',releaseDir])
  run('tar',['-xf',archive,'-C',releaseDir])
  const env={
    ...process.env,
    BLOOD:join(releaseDir,'bin','blood'),
    BLOOD_SOURCE:source,
    BLOOD_STD:join(releaseDir,'share','blood','std-store'),
    REQUIRE_WASM_OPT:'1'
  }
  if(!existsSync(env.BLOOD_STD))throw Error('Missing standard library store in release archive')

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
