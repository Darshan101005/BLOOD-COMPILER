import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createEngine} from '../engine/bridge.mjs'
import {tutorialLessons,referenceSnippets} from '../src/catalog.mjs'

const info=JSON.parse(readFileSync('src/engine.json','utf8'))
const load=kind=>Buffer.concat(info.assets.filter(x=>x.kind===kind).map(x=>readFileSync('public/engine/'+x.name)))
const engine=createEngine(new WebAssembly.Module(load('wasm')),gunzipSync(load('bin')))

test('all 10 tutorial lessons pass check, run, and VM test in Blood 0.0.28 WASM',()=>{
  for(const lesson of tutorialLessons){
    const checked=engine('check',lesson.code)
    assert.equal(checked.status,0,`${lesson.id} check failed: ${checked.text}`)
    const ran=engine('run',lesson.code)
    assert.equal(ran.status,0,`${lesson.id} run failed: ${ran.text}`)
    assert.equal(ran.text,lesson.expected,`${lesson.id} output mismatch`)
    const tested=engine('test',lesson.code)
    assert.equal(tested.status,0,`${lesson.id} test failed: ${tested.text}`)
    assert.match(tested.text,/PASS /)
  }
})

test('all language reference code snippets pass check, run, and VM test in Blood 0.0.28 WASM',()=>{
  for(const snippet of referenceSnippets){
    const checked=engine('check',snippet.code)
    assert.equal(checked.status,0,`${snippet.id} check failed: ${checked.text}`)
    const ran=engine('run',snippet.code)
    assert.equal(ran.status,0,`${snippet.id} run failed: ${ran.text}`)
    assert.equal(ran.text,snippet.expected,`${snippet.id} output mismatch`)
    const tested=engine('test',snippet.code)
    assert.equal(tested.status,0,`${snippet.id} test failed: ${tested.text}`)
    assert.match(tested.text,/PASS /)
  }
})
