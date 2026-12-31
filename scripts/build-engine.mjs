import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
const compiler=process.env.BLOOD || 'blood'
const root=process.env.BLOOD_STD || resolve(compiler,'../../share/blood/std-store')
for(const args of [['engine/build.mjs'],['engine/pack.mjs',root],['engine/assets.mjs']]){
  execFileSync(process.execPath,args,{stdio:'inherit'})
}
