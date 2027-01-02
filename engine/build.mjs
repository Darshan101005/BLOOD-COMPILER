import {readFileSync,writeFileSync,copyFileSync,existsSync,rmSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,join} from 'node:path'
const pin=JSON.parse(readFileSync('blood-version.json','utf8'))
const defaultSource=existsSync('../clean-blood/blood-'+pin.version+'/workspace.blood')?'../clean-blood/blood-'+pin.version:'../blood-'+pin.version
const root=resolve(process.env.BLOOD_SOURCE||defaultSource)
const blood=process.env.BLOOD||'blood'
const buildEnv={...process.env,BLOOD_TOOLCHAIN:'local'}
const version=execFileSync(blood,['--version'],{env:buildEnv}).toString().split(' ')[1]
if(version!==pin.version)throw Error('Wrong release '+version)
const entry=join(root,'bench/wasm/runblood')
const workspace=join(root,'workspace.blood')
const manifest=readFileSync(workspace,'utf8')
const updatedManifest=manifest.replace('"bench/wasm/resolver-probe"','"bench/wasm/resolver-probe", "bench/wasm/runblood"')
if(updatedManifest===manifest)throw Error('Unsupported workspace')
const adapter=join(root,'compiler/drive/browser.blood')
const program=join(root,'compiler/eval/browser_program.blood')
if(existsSync(entry)||existsSync(adapter)||existsSync(program))throw Error('Use a clean release checkout')
const checkResident=`pub fn QuerySession.check_resident(mut state: ResidentState, move owner: blood.store_v2.Session, request: QueryRequest) -> QuerySession needs { std.sys.Fs, std.sys.Process } fails { QueryFault } {
    let (publication, seed_parent) = query_check_policy(owner, request)?
    let resident: Option<ResidentCache> = if query_request_reads_cache(request)
        && query_can_replay(owner, request, publication)
        && resident_state_matches(state, owner.dir(), owner.std_backing_dir())
        && resident_state_has_cache(state, request.cache_dir, request.index)
    {
        resident_state_take_cache(mut state, request.cache_dir, request.index)
    } else { .None }
    let reused = false
    let cs = try {
        query_evaluate_in(
            move owner, request, publication, seed_parent, move resident, mut reused,
        ) { _ => .None }?
    } catch {
        fault => {
            resident_state_record_cache_outcome(mut state, false)
            fail fault
        }
    }
    resident_state_record_cache_outcome(mut state, reused)
    cs
}

pub fn QuerySession.inspect_resident(`
const digestSkip=`        .DigestOnly => {
            let .Some((fd, lstat, before)) =
                open_std_table_fd("$dir/std.sources", STD_PACK_LIMIT)
            else {
                if blood_core.digest(STD_NAMES_DOMAIN, name_bytes.view_of()) != lib.catalog { return .None }
                return .Some(.Some((StdTables { catalog: lib.catalog, names: move name_bytes }, .None)))
            }`
const extra=[
  ['compiler/drive/cli/resolve.blood','    blood.drive_core.resolve_cache_root()','    "/cache"'],
  ['compiler/eval/value/str.blood','priv fn heap_str_to_owned','pub fn heap_str_to_owned'],
  ['compiler/query/session.blood','pub fn QuerySession.inspect_resident(',checkResident],
  ['compiler/drive/std_sysroot/model.blood','        .DigestOnly => {\n            let (fd, lstat, before) =\n                open_std_table_fd("$dir/std.sources", STD_PACK_LIMIT) ?? return .None',digestSkip]
].map(([name,from,to])=>{
  const path=join(root,name)
  const data=readFileSync(path,'utf8')
  const normalizedFrom=data.includes('\r\n')?from.replaceAll('\n','\r\n'):from
  if(!data.includes(normalizedFrom))throw Error('Unsupported compiler route '+name)
  return {path,data,changed:data.replace(normalizedFrom,to)}
})
mkdirSync(entry)
try{
  for(const file of ['main.blood','package.blood'])copyFileSync('engine/'+file,join(entry,file))
  copyFileSync('engine/routes.blood',adapter)
  copyFileSync('engine/program.blood',program)
  writeFileSync(workspace,updatedManifest)
  for(const file of extra)writeFileSync(file.path,file.changed)
  execFileSync(blood,['build','browser','--cdylib','--target','wasm32',process.env.RUNBLOOD_DEBUG?'--dev':'--release','--wasm-stack-size','33554432','-o',resolve(process.env.RUNBLOOD_OUT||'../browser.wasm')],{cwd:root,stdio:'inherit',env:buildEnv})
}finally{
  writeFileSync(workspace,manifest)
  for(const file of extra)writeFileSync(file.path,file.data)
  rmSync(adapter,{force:true})
  rmSync(program,{force:true})
  rmSync(entry,{recursive:true,force:true})
}
