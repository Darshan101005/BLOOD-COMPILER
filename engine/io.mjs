import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createEngine} from './bridge.mjs'

const info=JSON.parse(readFileSync('src/engine.json','utf8'))
const load=kind=>Buffer.concat(info.assets.filter(x=>x.kind===kind).map(x=>readFileSync('public/engine/'+x.name)))
const engine=createEngine(new WebAssembly.Module(load('wasm')),gunzipSync(load('bin')))
const hello=readFileSync('examples/hello.blood','utf8')
const streamProgram='namespace app\npub fn main() -> u8 needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {\n    let input = std.sys.Stdio.read_all_bytes(100)?.to_str()?\n    std.sys.Stdio.write_out(input)?\n    std.sys.Stdio.write_err_bytes("error")?\n    7u8\n}'
for(const [text,input] of [[hello,''],[streamProgram,'input data'],[readFileSync('examples/failures.blood','utf8'),'']]){
  try{console.log(engine('run',text,input))}
  catch(error){console.log(error.message)}
}
