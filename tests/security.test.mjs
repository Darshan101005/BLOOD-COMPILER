import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {deflateSync,strToU8} from 'fflate'
import {encode,decode,limit} from '../src/share.mjs'
import {createEngine} from '../engine/bridge.mjs'

const info=JSON.parse(readFileSync('src/engine.json','utf8'))
const load=kind=>Buffer.concat(info.assets.filter(x=>x.kind===kind).map(x=>readFileSync('public/engine/'+x.name)))
const engine=createEngine(new WebAssembly.Module(load('wasm')),gunzipSync(load('bin')))

test('malicious share payloads, zip bombs, and high-entropy 64 KiB boundary',()=>{
  const xss='namespace play\npub fn main() { let x = "<script>alert(1)</script><img src=x onerror=alert(1)>" }'
  assert.equal(decode(encode(xss)),xss)

  const highEntropy=Array.from({length:limit},(_,i)=>String.fromCharCode(32+(i*73+19)%95)).join('')
  assert.equal(decode(encode(highEntropy)),highEntropy)

  assert.throws(()=>encode('x'.repeat(limit+1)),/exceeds 64 KiB/)
  assert.throws(()=>decode(''),/Invalid share link/)
  assert.throws(()=>decode('<script>alert(1)</script>'),/Invalid share link/)
  assert.throws(()=>decode('a'.repeat(90001)),/Invalid share link/)

  const bombBytes=deflateSync(strToU8('A'.repeat(1024*1024)))
  let binary=''
  for(let i=0;i<bombBytes.length;i++)binary+=String.fromCharCode(bombBytes[i])
  const bombHash=btoa(binary).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
  assert.throws(()=>decode(bombHash),/exceeds 64 KiB/)
})

test('source, stdin, output, step budget, and host sandbox isolation limits',()=>{
  assert.throws(()=>engine('invalid','namespace play'),/Invalid mode/)
  assert.throws(()=>engine('check','a'.repeat(limit+1)),/Source exceeds 64 KiB/)
  assert.throws(()=>engine('run','namespace play\npub fn main() {}','i'.repeat(limit+1)),/Input exceeds 64 KiB/)

  const infinite=engine('run','namespace play\npub fn main() {\n    while true {}\n}')
  assert.notEqual(infinite.status,0)
  assert.match(infinite.text,/step|budget/i)

  const hugeOut=engine('run','namespace play\npub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {\n    let chunk = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"\n    for _ in 0..1200 {\n        std.sys.Stdio.write_out(chunk)?\n    }\n}')
  assert.equal(hugeOut.status,3)
  assert.match(hugeOut.text,/Output exceeds 64 KiB/)

  let blockedOrRefused=false
  try{
    const fsAttempt=engine('run','namespace play\npub fn main() fails { std.sys.IoError, std.Malformed } {\n    provide { std.sys.SystemFs } {\n        let _ = std.sys.Fs.read_text("/etc/passwd")?\n    }\n}')
    blockedOrRefused=fsAttempt.status!==0
  }catch(error){
    blockedOrRefused=/Blocked host operation/i.test(error.message)
  }
  assert.equal(blockedOrRefused,true)

  const recovery=engine('run',readFileSync('examples/hello.blood','utf8'))
  assert.equal(recovery.status,0)
  assert.equal(recovery.text,'Hello, Blood!\n')
})

test('CSP headers and analytics privacy guardrails',()=>{
  const headers=readFileSync('public/_headers','utf8')
  assert.match(headers,/Strict-Transport-Security: max-age=31536000; includeSubDomains/)
  assert.match(headers,/Content-Security-Policy:/)
  assert.match(headers,/object-src 'none'/)
  assert.match(headers,/frame-ancestors 'none'/)
  assert.match(headers,/X-Frame-Options: DENY/)
  assert.match(headers,/Referrer-Policy: no-referrer/)

  const analytics=readFileSync('public/analytics.js','utf8')
  assert.match(analytics,/location\.origin\+location\.pathname/)
  assert.doesNotMatch(analytics,/location\.hash|location\.search|location\.href/)
})
