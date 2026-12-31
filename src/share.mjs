import {deflateSync,inflateSync,strToU8,strFromU8} from 'fflate'

export const limit=65536

export function encode(code){
  if(typeof code!=='string')throw Error('Invalid source type')
  const bytes=strToU8(code)
  if(bytes.length>limit)throw Error('Source exceeds 64 KiB')
  const compressed=deflateSync(bytes)
  let binary=''
  for(let i=0;i<compressed.length;i++)binary+=String.fromCharCode(compressed[i])
  return btoa(binary).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}

export function decode(hash){
  if(typeof hash!=='string'||hash.length===0||hash.length>90000||!/^[\w-]+$/.test(hash)){
    throw Error('Invalid share link')
  }
  const normalized=hash.replaceAll('-','+').replaceAll('_','/')
  const padded=normalized+'='.repeat((4-(normalized.length%4))%4)
  const raw=atob(padded)
  const data=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
  const bytes=inflateSync(data,{out:new Uint8Array(limit+1)})
  if(bytes.length>limit)throw Error('Source exceeds 64 KiB')
  return strFromU8(bytes)
}
