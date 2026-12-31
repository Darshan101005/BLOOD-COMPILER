import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {modes} from '../engine/bridge.mjs'
const info=JSON.parse(readFileSync('src/engine.json'))
test('versioned engine files and worker modes',()=>{
  assert.deepEqual(modes,{check:0,run:1,test:2})
  for(const asset of info.assets){
    const bytes=readFileSync('public/engine/'+asset.name)
    assert.equal(bytes.length,asset.bytes)
    assert.ok(asset.name.includes(createHash('sha256').update(bytes).digest('hex').slice(0,16)))
  }
  const module=new WebAssembly.Module(Buffer.concat(info.assets.filter(asset=>asset.kind==='wasm').map(asset=>readFileSync('public/engine/'+asset.name))))
  assert.ok(WebAssembly.Module.exports(module).some(item=>item.name==='browser_compile'))
  const imports={}
  for(const {module:namespace,name} of WebAssembly.Module.imports(module)){
    imports[namespace]??={}
    imports[namespace][name]=()=>{throw Error('Unexpected host operation')}
  }
  const memory=new WebAssembly.Instance(module,imports).exports.memory
  assert.ok(memory.buffer.byteLength>=32*1024*1024)
  assert.throws(()=>memory.grow(16384),RangeError)
})

