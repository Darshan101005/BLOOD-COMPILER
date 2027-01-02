import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
const compiler=process.env.BLOOD||'blood'
const flatStd=join(dirname(resolve(compiler)),'std-store')
const root=process.env.BLOOD_STD||(existsSync(join(flatStd,'sysroot.k2'))?flatStd:resolve(compiler,'../../share/blood/std-store'))
for(const args of [['engine/build.mjs'],['engine/pack.mjs',root],['engine/assets.mjs']]){
  execFileSync(process.execPath,args,{stdio:'inherit',env:{...process.env,BLOOD_TOOLCHAIN:'local'}})
}
