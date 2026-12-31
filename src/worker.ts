import info from './engine.json'
import {createEngine} from '../engine/bridge.mjs'

let engine:ReturnType<typeof createEngine>
const start=performance.now()
const total=info.bytes+info.compressed
let progress=0
let lastPercent=-1
let lastReport=0

async function download(kind:string,length:number){
  const bytes=new Uint8Array(length)
  let offset=0
  for(const asset of info.assets.filter(asset=>asset.kind===kind)){
    const response=await fetch('/engine/'+asset.name)
    if(!response.ok||!response.body)throw Error('Engine download failed')
    const reader=response.body.getReader()
    const initial=offset
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      bytes.set(value,offset)
      offset+=value.length
      progress+=value.length
      const percent=Math.min(92,Math.round((progress/total)*92))
      const now=performance.now()
      if(percent>=lastPercent+4&&now-lastReport>=80){
        lastPercent=percent
        lastReport=now
        postMessage({
          progress:percent,
          phase:'download',
          state:'Loading engine ('+percent+'% · '+(progress/1048576).toFixed(1)+' / '+(total/1048576).toFixed(1)+' MiB)'
        })
      }
    }
    if(offset-initial!==asset.bytes)throw Error('Incomplete engine asset')
  }
  return bytes
}

async function load(){
  postMessage({progress:2,phase:'download',state:'Loading engine'})
  const [module,archive]=await Promise.all([
    download('wasm',info.bytes).then(bytes=>{
      postMessage({progress:95,phase:'compile',state:'Compiling WebAssembly runtime'})
      return WebAssembly.compile(bytes)
    }),
    download('bin',info.compressed).then(async bytes=>{
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
      const unpacked=new Uint8Array(await new Response(stream).arrayBuffer())
      if(unpacked.byteLength!==info.archive)throw Error('Invalid standard library')
      return unpacked
    })
  ])
  postMessage({progress:98,phase:'mount',state:'Mounting resident standard library'})
  engine=createEngine(module,archive)
  const elapsed=Math.round(performance.now()-start)
  postMessage({ready:true,progress:100,phase:'ready',elapsed,state:'Engine ready in '+elapsed+' ms'})
}

load().catch(error=>postMessage({failed:true,message:error.message}))

onmessage=({data})=>{
  if(!engine){
    postMessage({failed:true,message:'Engine is still loading'})
    return
  }
  const t0=performance.now()
  try{
    const result=engine(data.mode,data.source,data.stdin)
    const ms=Math.round(performance.now()-t0)
    postMessage({
      result:result.text,
      stderr:result.stderr,
      exit:result.status,
      ms,
      memory:result.memory,
      state:ms+' ms · '+(result.memory/1048576).toFixed(1)+' MiB'
    })
  }catch(error){
    postMessage({failed:true,message:(error as Error).message})
  }
}
