import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createEngine} from './bridge.mjs'

const info=JSON.parse(readFileSync('src/engine.json','utf8'))
const load=kind=>Buffer.concat(info.assets.filter(x=>x.kind===kind).map(x=>readFileSync('public/engine/'+x.name)))

function measure(fn){
  const t0=performance.now()
  const value=fn()
  return {ms:Math.round((performance.now()-t0)*100)/100,value}
}

const wasmBytes=load('wasm')
const packBytes=load('bin')
const unzipped=measure(()=>gunzipSync(packBytes))
const compiled=measure(()=>new WebAssembly.Module(wasmBytes))
const initialized=measure(()=>createEngine(compiled.value,unzipped.value))
const engine=initialized.value

const hello=readFileSync('examples/hello.blood','utf8')
const sum=readFileSync('examples/sum.blood','utf8')
const structs=readFileSync('examples/structs.blood','utf8')

const results=[]
for(const [label,mode,src] of [
  ['cold_hello_run','run',hello],
  ['warm_hello_run','run',hello],
  ['warm_sum_run','run',sum],
  ['warm_structs_run','run',structs],
  ['warm_hello_check','check',hello],
  ['warm_hello_test','test',hello],
  ['syntax_diag_check','check','namespace app\npub fn main( {'],
  ['type_diag_check','check','namespace app\npub fn main() -> u64 { "wrong" }'],
  ['warm_recovery_run','run',hello]
]){
  const run=measure(()=>engine(mode,src))
  results.push({label,ms:run.ms,status:run.value.status,memory:run.value.memory})
}

console.log(JSON.stringify({
  wasmBytes:info.bytes,
  wasmBrotli6:info.brotli,
  wasmBrotli9:info.brotliMax,
  stdRawBytes:info.archive,
  stdGzip9:info.compressed,
  stdBrotli9:info.stdBrotli,
  unzipMs:unzipped.ms,
  compileMs:compiled.ms,
  initMs:initialized.ms,
  results
},null,2))
