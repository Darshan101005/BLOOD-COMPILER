import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const root=process.argv[2]||'../release/share/blood/std-store'
const base=join(root,'k2-std')
const key=readdirSync(base)[0]
const excluded=new Set(['std.pack','std.catalog.index','std.paths','std.sources'])
const files=['sysroot.k2',...readdirSync(join(base,key),{withFileTypes:true}).filter(item=>item.isFile()&&!excluded.has(item.name)).map(item=>'k2-std/'+key+'/'+item.name)]
if(process.argv.includes('--proofs')){
  for(const path of readdirSync(join(base,key,'proofs'),{recursive:true,withFileTypes:true})){
    if(path.isFile())files.push('k2-std/'+key+'/proofs/'+path.parentPath.slice(join(base,key,'proofs').length).replaceAll('\\','/').replace(/^\//,'')+'/'+path.name)
  }
}
const blocks=[]
for(const path of files){
  const data=readFileSync(join(root,path))
  const name=Buffer.from('/std/'+path)
  const header=Buffer.alloc(8)
  header.writeUInt32LE(name.length)
  header.writeUInt32LE(data.length,4)
  blocks.push(header,name,data)
}
const archive=Buffer.concat(blocks)
writeFileSync('../std.bin',archive)
console.log({files:files.length,bytes:archive.length})
