import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {createEngine} from './bridge.mjs'
const info=JSON.parse(readFileSync('src/engine.json'))
const load=kind=>Buffer.concat(info.assets.filter(asset=>asset.kind===kind).map(asset=>readFileSync('public/engine/'+asset.name)))
const module=new WebAssembly.Module(load('wasm'))
const engine=createEngine(module,gunzipSync(load('bin')))
for(const file of readdirSync('examples')){
  const source=readFileSync('examples/'+file,'utf8')
  for(const mode of ['check','run','test']){
    const start=performance.now()
    const result=engine(mode,source)
    console.log(file,mode,result.status,JSON.stringify(result.text),Math.round(performance.now()-start),result.memory)
    assert.equal(result.status,0,file+' '+mode)
    if(mode==='test')assert.match(result.text,/PASS /)
    if(mode==='run'&&file==='hello.blood')assert.equal(result.text,'Hello, Blood!\n')
  }
}

