import {writeFileSync,readFileSync,mkdtempSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const programs={
  hello:['"Hello, Blood!"'],
  sum:['sum()','pub fn sum() -> u64 {\n    loop (n: u64 = 1, total: u64 = 0) {\n        if n > 10 { break total }\n        continue(n + 1, total + n)\n    }\n}','sum() == 55'],
  functions:['square(7)','pub fn square(n: u64) -> u64 { n * n }','square(3) == 9'],
  ownership:['size(move words)','pub fn size(move words: Vec<u64>) -> u64 { words.len() }','size([1u64, 2]) == 2','let words: Vec<u64> = [1, 2, 3]'],
  structs:['point.x + point.y','pub struct Point { x: u64, y: u64 }','Point { x: 1, y: 2 }.x == 1','let point = Point { x: 5, y: 8 }'],
  enums:['label(Color.Red)','pub enum Color { Red, Blue }\n\npub fn label(c: Color) -> str {\n    match c {\n        Color.Red => "red",\n        Color.Blue => "blue",\n    }\n}','label(Color.Blue) == "blue"'],
  failures:['positive(9)?','pub fn positive(n: i64) -> i64 fails { std.Malformed } {\n    if n < 0 { fail std.Malformed { at: 0 } }\n    n\n}','positive(2)? == 2'],
  collections:['items.len()','','items.len() == 3','let items: Vec<str> = ["sun", "moon", "stars"]'],
  text:['"Blood".contains("oo")','','"Blood".contains("oo")'],
  tests:['double(21)','pub fn double(n: u64) -> u64 { n + n }','double(4) == 8']
}

const cwd=mkdtempSync(join(tmpdir(),'runblood-'))
const blood=process.env.BLOOD||'blood'
const version=JSON.parse(readFileSync('blood-version.json','utf8')).version
if(!execFileSync(blood,['--version']).toString().startsWith('blood '+version+' '))throw Error('Wrong compiler')
writeFileSync(join(cwd,'package.blood'),'Package { name: "play", version: "0.1.0", entry: "play.main" }')
let failed=false
for(const [name,[expr,defs,assertion,local]] of Object.entries(programs)){
  const source='namespace play\n\n'+(defs?defs+'\n\n':'')+'pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError'+(name==='failures'?', std.Malformed':'')+' } {\n'+(local?'    '+local+'\n':'')+'    std.sys.Stdio.write_out("${'+expr+'}\\n")?\n}\n\ntest "verify '+name+'" {\n'+(local&&name==='collections'?'    '+local+'\n':'')+'    assert '+(assertion||'"Blood".len() == 5')+'\n}\n'
  writeFileSync('examples/'+name+'.blood',source)
  writeFileSync(join(cwd,'main.blood'),source)
  try{
    for(const args of [['check'],['test','--engine','vm'],...(process.argv.includes('--native')?[['run']]:[])]){
      const result=execFileSync(blood,args,{cwd,encoding:'utf8',stdio:'pipe',env:{...process.env,BLOOD_TOOLCHAIN:'local'}})
      console.log(name,args[0],result.trim().slice(-80))
    }
  }catch(error){
    console.error(name,error.stderr,error.stdout)
    failed=true
  }
}
if(failed)process.exitCode=1
