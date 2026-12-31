export const modes={check:0,run:1,test:2}
export function createEngine(module,archive){
  const imports={}
  for(const {module:namespace,name} of WebAssembly.Module.imports(module)){
    imports[namespace]??={}
    imports[namespace][name]=()=>{throw Error('Blocked host operation '+name)}
  }
  const instance=new WebAssembly.Instance(module,imports)
  const engine=instance.exports
  if(typeof engine.__wasm_call_ctors==='function')engine.__wasm_call_ctors()
  const allocate=length=>{
    const address=engine.blood_alloc(length,1)>>>0
    if(!address)throw Error('WASM memory limit reached')
    return address
  }
  const base=allocate(archive.byteLength||1)
  let handle=0n
  try{
    new Uint8Array(engine.memory.buffer).set(archive,base)
    handle=engine.browser_init(base,archive.byteLength)
  }finally{
    engine.blood_free(base,archive.byteLength||1)
  }
  if(!handle)throw Error('Compiler initialization failed')
  const capacity=65536
  const output=allocate(capacity)
  return (mode,source,stdin='')=>{
    if(!Object.hasOwn(modes,mode))throw Error('Invalid mode')
    const bytes=new TextEncoder().encode(source)
    if(bytes.length>capacity)throw Error('Source exceeds 64 KiB')
    const feed=new TextEncoder().encode(stdin)
    if(feed.length>capacity)throw Error('Input exceeds 64 KiB')
    const total=bytes.length+feed.length||1
    const input=allocate(total)
    try{
      new Uint8Array(engine.memory.buffer).set(bytes,input)
      new Uint8Array(engine.memory.buffer).set(feed,input+bytes.length)
      const result=engine.browser_compile(handle,modes[mode],input,bytes.length,input+bytes.length,feed.length,output,capacity)
      const size=Number(result>>8n)
      const status=Number(result&255n)
      const decoder=new TextDecoder()
      const data=new Uint8Array(engine.memory.buffer,output,size)
      const memory=engine.memory.buffer.byteLength
      if(status===3)return {status,text:'Output exceeds 64 KiB',memory}
      if(mode==='run'&&status===0){
        const header=data.indexOf(10)
        if(header<0)throw Error('Invalid capture response')
        const [exit,length]=decoder.decode(data.subarray(0,header)).split(':').map(Number)
        if(!Number.isInteger(exit)||!Number.isInteger(length)||length>size-header-1)throw Error('Invalid capture response')
        const stdout=decoder.decode(data.subarray(header+1,header+1+length))
        const stderr=decoder.decode(data.subarray(header+1+length))
        return {status:exit,text:stdout,stderr,memory}
      }
      const decoded=decoder.decode(data)
      if(mode==='run'&&status===1&&!decoded){
        return {status,text:'Execution stopped: VM runtime trap or 1,000,000-step budget exceeded\n',memory}
      }
      return {status,text:decoded,memory}
    }finally{
      engine.blood_free(input,total)
    }
  }
}
