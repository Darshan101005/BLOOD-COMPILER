import test from 'node:test'
import assert from 'node:assert/strict'
import {encode,decode,limit} from '../src/share.mjs'
import {readFileSync,readdirSync} from 'node:fs'
test('share round trip',()=>{
  for(const value of ['','Blood 🩸','x'.repeat(limit)])assert.equal(decode(encode(value)),value)
  assert.throws(()=>encode('a'.repeat(limit+1)))
  assert.throws(()=>decode('!'))
})
test('release and examples',()=>{
  assert.match(JSON.parse(readFileSync('blood-version.json')).version,/^\d+\.\d+\.\d+$/)
  assert.equal(readdirSync('examples').length,10)
})
