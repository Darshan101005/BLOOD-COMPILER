import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import site from '../site.json' with {type:'json'}

const markSvg=readFileSync('public/mark.svg','utf8')
const markDataUrl='data:image/svg+xml;base64,'+Buffer.from(markSvg).toString('base64')
const browser=await chromium.launch()

try{
  const page=await browser.newPage({viewport:{width:1200,height:630}})
  await page.goto('http://localhost:4321/')
  await page.evaluate(async ({name,origin})=>{
    await document.fonts.ready
    document.documentElement.dataset.theme='dark'
    document.body.replaceChildren()
    Object.assign(document.body.style,{
      margin:'0',
      padding:'68px 82px',
      height:'630px',
      display:'flex',
      flexDirection:'column',
      justifyContent:'space-between',
      background:'radial-gradient(circle at 88% 16%, rgba(181,30,48,0.34), transparent 48%), radial-gradient(rgba(224,72,88,0.18) 1.2px, transparent 1.2px) 0 0 / 18px 18px, #111012',
      color:'#faf5ef'
    })
    const top=document.createElement('div')
    Object.assign(top.style,{display:'flex',alignItems:'center',justifyContent:'space-between'})
    const brand=document.createElement('div')
    Object.assign(brand.style,{display:'flex',alignItems:'center',gap:'14px',fontSize:'28px',fontWeight:'700',letterSpacing:'-0.03em'})
    const icon=document.createElement('img')
    icon.src='/mark.svg'
    icon.width=44
    icon.height=48
    brand.append(icon,document.createTextNode(name))
    const pill=document.createElement('span')
    pill.textContent='Blood · Browser WebAssembly'
    Object.assign(pill.style,{padding:'8px 16px',borderRadius:'999px',border:'1px solid rgba(255,112,124,0.45)',background:'rgba(181,30,48,0.18)',color:'#ff858f',fontSize:'18px',fontFamily:'JetBrains Mono, monospace'})
    top.append(brand,pill)

    const mid=document.createElement('div')
    const h1=document.createElement('h1')
    h1.textContent='Compile, Check & Test Blood in Your Browser'
    Object.assign(h1.style,{fontSize:'60px',lineHeight:'1.08',letterSpacing:'-0.045em',margin:'0 0 20px',maxWidth:'960px'})
    const code=document.createElement('pre')
    code.textContent='pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {\n    std.sys.Stdio.write_out("Hello, Blood!\\n")?\n}'
    Object.assign(code.style,{margin:'0',padding:'22px 26px',borderRadius:'18px',background:'#171419',border:'2px solid #b51e30',boxShadow:'0 18px 48px rgba(181,30,48,0.22)',color:'#f4ede6',fontSize:'22px',lineHeight:'1.55',fontFamily:'JetBrains Mono, monospace'})
    mid.append(h1,code)

    const foot=document.createElement('div')
    Object.assign(foot.style,{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'20px',whiteSpace:'nowrap',color:'#b8afb6',fontSize:'17px',fontFamily:'JetBrains Mono, monospace'})
    const left=document.createElement('span')
    left.textContent='K2 Ownership Checker · BIR Virtual Machine · WebAssembly'
    const right=document.createElement('span')
    right.textContent=origin.replace(/^https?:\/\//,'')
    right.style.color='#ff707c'
    foot.append(left,right)

    document.body.append(top,mid,foot)
  },{name:site.name,origin:site.url})
  await page.screenshot({path:'public/og.png'})
  await page.close()

  for(const [size,outPath,radius] of [[192,'public/icon-192.png',42],[512,'public/icon-512.png',112],[180,'public/apple-touch-icon.png',38]]){
    const iconPage=await browser.newPage({viewport:{width:size,height:size}})
    await iconPage.setContent(`<!DOCTYPE html><html><body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:radial-gradient(circle at 30% 22%,#2b1318,#111012 72%);border-radius:${radius}px"><img src="${markDataUrl}" style="width:${Math.round(size*0.58)}px;height:auto;filter:drop-shadow(0 ${Math.round(size*0.04)}px ${Math.round(size*0.1)}px rgba(181,30,48,0.45))"/></body></html>`)
    await iconPage.screenshot({path:outPath,omitBackground:false})
    await iconPage.close()
  }
}finally{
  await browser.close()
}
