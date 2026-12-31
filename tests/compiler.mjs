import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch()
const page=await browser.newPage({viewport:{width:1280,height:900}})
page.on('pageerror',e=>console.error(e))
page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
page.setDefaultTimeout(90000)

try{
  let failOnce=true
  await page.route('**/engine/*.wasm',async route=>{
    if(failOnce){
      failOnce=false
      return route.abort('failed')
    }
    await new Promise(r=>setTimeout(r,60))
    return route.continue()
  })

  const engineReady=page.locator('#state',{hasText:'Engine ready'})
  const exitZero=page.locator('#exit',{hasText:'Exit 0'})
  const exitOne=page.locator('#exit',{hasText:'Exit 1'})
  const exitTwo=page.locator('#exit',{hasText:'Exit 2'})
  const exitSeven=page.locator('#exit',{hasText:'Exit 7'})

  await page.goto('http://localhost:4321/')
  await page.locator('#state',{hasText:'Engine unavailable'}).waitFor()
  assert.equal(await page.locator('#retry').isVisible(),true)
  await page.locator('#retry').click()
  await engineReady.waitFor()
  console.log('WASM fail retry & throttled network recovered:',await page.locator('#state').innerText())

  for(const mode of ['run','test','check']){
    await page.locator('#'+mode).click()
    await exitZero.waitFor()
    const output=await page.locator('#result').textContent()
    console.log(mode,JSON.stringify(output),await page.locator('#state').innerText())
    if(mode==='run')assert.equal(output,'Hello, Blood!\n')
    if(mode==='test')assert.match(output,/PASS play.verify hello/)
  }

  await page.locator('.cm-content').fill('   ')
  await page.locator('#run').click()
  await exitOne.waitFor()
  assert.match(await page.locator('#result').textContent(),/main\.blood is empty/)

  const hugeCode='namespace play\npub fn main() {\n'+'    let a: u64 = 1\n'.repeat(4500)+'}\n'
  await page.evaluate(src=>{
    localStorage.setItem('code',src)
  },hugeCode)
  await page.reload()
  await engineReady.waitFor()
  await page.locator('#run').click()
  await exitTwo.waitFor()
  assert.match(await page.locator('#result').textContent(),/Source exceeds 64 KiB limit/)

  await page.locator('.cm-content').fill('namespace play\npub fn main() -> u64 { "wrong" }')
  await page.locator('#check').click()
  await exitOne.waitFor()
  const diagnostic=page.locator('#result button').first()
  assert.match(await diagnostic.innerText(),/main.blood:2:24/)
  await diagnostic.click()
  console.log(await page.locator('#result').innerText())

  await page.locator('#check').click()
  await page.locator('#cancel').click()
  await engineReady.waitFor()
  await page.locator('#check').click()
  await exitOne.waitFor()
  console.log('Cancellation recovered')

  await page.locator('.cm-content').fill('namespace play\npub fn main() {\n    while true {}\n}')
  await page.locator('#run').click()
  await exitOne.waitFor()
  assert.match(await page.locator('#result').textContent(),/step|budget|trap/i)
  console.log('Infinite loop step-budget halted cleanly')

  await page.evaluate(()=>{
    const schedule=window.setTimeout.bind(window)
    window.setTimeout=(callback,delay,...args)=>schedule(callback,delay===60000?40:delay,...args)
  })
  await page.locator('#run').click()
  await page.locator('#result',{hasText:'Execution timed out'}).waitFor()
  await engineReady.waitFor()
  console.log('Shortened timeout recovered')

  await page.reload()
  await engineReady.waitFor()
  const inputProgram='namespace play\npub fn main() -> u8 needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {\n    let input = std.sys.Stdio.read_all_bytes(100)?.to_str()?\n    std.sys.Stdio.write_out("len=\${input.len()}:\${input}")?\n    std.sys.Stdio.write_err_bytes("error")?\n    7u8\n}'
  await page.locator('.cm-content').fill(inputProgram)
  await page.locator('details.stdin-drawer summary').click()
  await page.locator('#stdin').fill('')
  await page.locator('#run').click()
  await exitSeven.waitFor()
  assert.equal(await page.locator('#result').textContent(),'len=0:')

  await page.locator('#stdin').fill('input data')
  await page.locator('#run').click()
  await exitSeven.waitFor()
  assert.equal(await page.locator('#result').textContent(),'len=10:input data')
  assert.equal(await page.locator('#stderr').textContent(),'stderr\nerror')
  console.log('Verified stdin EOF, stdin payload, stdout, stderr and exit 7')
}finally{
  await browser.close()
}
