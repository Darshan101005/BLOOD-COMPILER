import {readFileSync,writeFileSync,unlinkSync,readdirSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {brotliCompressSync,constants,gzipSync} from 'node:zlib'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

function findWasmOpt(){
  if(process.env.WASM_OPT)return process.env.WASM_OPT
  const localWin=resolve('../tools/node_modules/.bin/wasm-opt.cmd')
  if(existsSync(localWin))return localWin
  const localPosix=resolve('../tools/node_modules/.bin/wasm-opt')
  if(existsSync(localPosix))return localPosix
  return 'wasm-opt'
}

function stripCustomSections(input){
  const sections=[input.subarray(0,8)]
  let at=8
  while(at<input.length){
    const start=at
    const id=input[at++]
    let size=0
    let shift=0
    for(;;){
      const byte=input[at++]
      size|=(byte&127)<<shift
      if(byte<128)break
      shift+=7
    }
    at+=size
    if(id!==0)sections.push(input.subarray(start,at))
  }
  return Buffer.concat(sections)
}

const pin=JSON.parse(readFileSync('blood-version.json','utf8'))
let raw=readFileSync(process.env.RUNBLOOD_OUT||'../browser.wasm')
const strippedBeforeOpt=stripCustomSections(raw)
let optimized=strippedBeforeOpt
if(process.env.PREOPT_WASM&&existsSync(process.env.PREOPT_WASM)){
  optimized=stripCustomSections(readFileSync(process.env.PREOPT_WASM))
}else{
  const optBin=findWasmOpt()
  const work=mkdtempSync(join(tmpdir(),'blood-opt-'))
  try{
    const inPath=join(work,'in.wasm')
    const outPath=join(work,'out.wasm')
    writeFileSync(inPath,strippedBeforeOpt)
    const optFlags=['-O1','--enable-simd','--enable-bulk-memory','--enable-sign-ext','--enable-mutable-globals','--enable-nontrapping-float-to-int','--strip-debug','--strip-producers',inPath,'-o',outPath]
    const cmd=process.platform==='win32'&&optBin.endsWith('.cmd')?'cmd.exe':optBin
    const args=cmd==='cmd.exe'?['/d','/s','/c',optBin,...optFlags]:optFlags
    execFileSync(cmd,args,{stdio:'inherit'})
    optimized=stripCustomSections(readFileSync(outPath))
  }catch(error){
    if(process.env.REQUIRE_WASM_OPT==='1')throw error
    console.warn('wasm-opt skipped:',error.message)
  }finally{
    rmSync(work,{recursive:true,force:true})
  }
}

new WebAssembly.Module(optimized)
const archive=readFileSync('../std.bin')
const compressed=gzipSync(archive,{level:9})
const assets=[]
for(const [kind,data] of [['wasm',optimized],['bin',compressed]]){
  for(let offset=0;offset<data.length;offset+=20*1024*1024){
    const bytes=data.subarray(offset,offset+20*1024*1024)
    const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16)
    const name='blood-v'+pin.version.replace(/^v/,'')+'-'+hash+'.'+kind
    writeFileSync('public/engine/'+name,bytes)
    assets.push({name,bytes:bytes.length,kind})
  }
}
const wasmBrotli6=brotliCompressSync(optimized,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length
const wasmBrotli9=brotliCompressSync(optimized,{params:{[constants.BROTLI_PARAM_QUALITY]:9}}).length
const stdBrotli9=brotliCompressSync(archive,{params:{[constants.BROTLI_PARAM_QUALITY]:9}}).length
const info={
  version:'v'+pin.version.replace(/^v/,''),
  assets,
  bytes:optimized.length,
  rawBeforeOpt:raw.length,
  archive:archive.length,
  compressed:compressed.length,
  stdBrotli:stdBrotli9,
  brotli:wasmBrotli6,
  brotliMax:wasmBrotli9
}
writeFileSync('src/engine.json',JSON.stringify(info,null,2))
for(const file of readdirSync('public/engine')){
  if(/^(blood|parser)-[\w.-]+\.(wasm|bin)$/.test(file)&&!assets.some(asset=>asset.name===file))unlinkSync('public/engine/'+file)
}
console.log(info)
