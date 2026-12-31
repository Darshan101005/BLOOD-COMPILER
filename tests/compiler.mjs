import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const page=await browser.newPage({viewport:{width:1280,height:900}})
page.on('pageerror',e=>console.error(e))
page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
page.setDefaultTimeout(90000)
try{
  await page.goto('http://localhost:4321/')
  await page.getByText('Engine ready').waitFor()
  console.log(await page.locator('#state').innerText())
  for(const mode of ['run','test','check']){
    await page.locator('#'+mode).click()
    await page.getByText('Exit 0').waitFor()
    const output=await page.locator('#result').textContent()
    console.log(mode,JSON.stringify(output),await page.locator('#state').innerText())
    if(mode==='run')assert.equal(output,'Hello, Blood!\n')
    if(mode==='test')assert.match(output,/PASS play.verify hello/)
  }
  await page.locator('.cm-content').fill('namespace play\npub fn main() -> u64 { "wrong" }')
  await page.locator('#check').click()
  await page.getByText('Exit 1').waitFor()
  const diagnostic=page.locator('#result button').first()
  assert.match(await diagnostic.innerText(),/main.blood:2:24/)
  await diagnostic.click()
  console.log(await page.locator('#result').innerText())
  await page.locator('#check').click()
  await page.locator('#cancel').click()
  await page.getByText('Engine ready').waitFor()
  await page.locator('#check').click()
  await page.getByText('Exit 1').waitFor()
  console.log('Cancellation recovered')
  await page.evaluate(()=>{
    const schedule=window.setTimeout.bind(window)
    window.setTimeout=(callback,delay,...args)=>schedule(callback,delay===60000?50:delay,...args)
  })
  await page.locator('#run').click()
  await page.getByText('Execution timed out').waitFor()
  await page.getByText('Engine ready').waitFor()
  console.log('Shortened timeout recovered')
  await page.reload()
  await page.getByText('Engine ready').waitFor()
  const inputProgram='namespace play\npub fn main() -> u8 needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {\n    let input = std.sys.Stdio.read_all_bytes(100)?.to_str()?\n    std.sys.Stdio.write_out(input)?\n    std.sys.Stdio.write_err_bytes("error")?\n    7u8\n}'
  await page.locator('.cm-content').fill(inputProgram)
  await page.locator('summary').click()
  await page.locator('#stdin').fill('input data')
  await page.locator('#run').click()
  await page.getByText('Exit 7').waitFor()
  assert.equal(await page.locator('#result').textContent(),'input data')
  assert.equal(await page.locator('#stderr').textContent(),'stderr\nerror')
  console.log('Verified stdin, stdout, stderr and exit 7')
}finally{await browser.close()}


