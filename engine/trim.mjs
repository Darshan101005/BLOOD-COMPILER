import {readFileSync} from 'node:fs'
import {createEngine} from './bridge.mjs'

const bytes=readFileSync('../std.bin')
let at=0
const parts=[]
while(at<bytes.length){
  const size=bytes.readUInt32LE(at)
  const end=at+8+size+bytes.readUInt32LE(at+4)
  const name=bytes.subarray(at+8,at+8+size).toString().split('/').pop()
  if(!process.argv.includes(name))parts.push(bytes.subarray(at,end))
  at=end
}
const archive=Buffer.concat(parts)
console.log(archive.length)
const engine=createEngine(new WebAssembly.Module(readFileSync('../browser.wasm')),archive)
console.log(engine('run',readFileSync('examples/hello.blood','utf8')))
