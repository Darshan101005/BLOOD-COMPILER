import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createEngine} from '../engine/bridge.mjs'
import {tutorialLessons,referenceSnippets} from '../src/catalog.mjs'
import {pipelineStages,visualPanels,codingExercises,stdlibModules} from '../src/content-extra.mjs'

const info=JSON.parse(readFileSync('src/engine.json','utf8'))
const load=kind=>Buffer.concat(info.assets.filter(x=>x.kind===kind).map(x=>readFileSync('public/engine/'+x.name)))
const engine=createEngine(new WebAssembly.Module(load('wasm')),gunzipSync(load('bin')))

function assertRunnable(label,code,expected){
  const checked=engine('check',code)
  assert.equal(checked.status,0,`${label} check failed:\n${checked.text}`)
  const ran=engine('run',code)
  assert.equal(ran.status,0,`${label} run failed:\n${ran.text}`)
  assert.equal(ran.text,expected,`${label} unexpected stdout`)
  const tested=engine('test',code)
  assert.equal(tested.status,0,`${label} test failed:\n${tested.text}`)
  assert.match(tested.text,/PASS /,`${label} missing PASS verdict`)
}

test(`all 10 tutorial lessons pass check, run, and VM test in Blood ${info.version} WASM`,()=>{
  assert.equal(tutorialLessons.length,10)
  for(const lesson of tutorialLessons){
    assertRunnable(`Lesson ${lesson.number} (${lesson.id})`,lesson.code,lesson.expected)
  }
})

test(`all language reference code snippets pass check, run, and VM test in Blood ${info.version} WASM`,()=>{
  assert.ok(referenceSnippets.length>=3)
  for(const snippet of referenceSnippets){
    assertRunnable(`Reference (${snippet.id})`,snippet.code,snippet.expected)
  }
})

test(`all pipeline stages, visual panels, stdlib programs, and exercise solutions pass Blood ${info.version} WASM`,()=>{
  for(const stage of pipelineStages){
    assertRunnable(`Pipeline (${stage.id})`,stage.code,stage.expected)
  }
  for(const [key,panel] of Object.entries(visualPanels)){
    assertRunnable(`Visual panel (${key})`,panel.code,panel.expected)
  }
  for(const mod of stdlibModules){
    assertRunnable(`Stdlib (${mod.id})`,mod.code,mod.expected)
  }
  assert.equal(codingExercises.length,6)
  for(const ex of codingExercises){
    assertRunnable(`Exercise ${ex.number} solution (${ex.id})`,ex.solution,ex.expected)
  }
})
