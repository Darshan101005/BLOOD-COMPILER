import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {encode} from '../src/share.mjs'

const allowedHosts=new Set([
  'localhost:4321',
  'www.googletagmanager.com',
  'www.google-analytics.com',
  'region1.google-analytics.com'
])

const browser=await chromium.launch()
try{
  for(const width of [1280,390]){
    const page=await browser.newPage({viewport:{width,height:900}})
    const errors=[]
    const requests=[]

    await page.route('https://**/*',route=>{
      const url=new URL(route.request().url())
      requests.push(route.request().url())
      if(allowedHosts.has(url.host))return route.fulfill({status:204,body:''})
      return route.abort()
    })
    page.on('request',req=>requests.push(req.url()))
    page.on('pageerror',error=>errors.push(error.message))
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})

    await page.goto('http://localhost:4321/')
    await page.waitForSelector('.cm-content')
    await page.getByText('Engine ready').waitFor({timeout:60000})
    console.log(width,await page.locator('#state').innerText())

    for(const theme of ['light','dark']){
      const currentTheme=await page.locator('html').getAttribute('data-theme')
      if(currentTheme!==theme)await page.click('#theme')
      await page.reload()
      await page.waitForSelector('.cm-content')
      assert.equal(await page.locator('html').getAttribute('data-theme'),theme)
      await page.getByText('Engine ready').waitFor({timeout:60000})
      await page.evaluate(()=>document.fonts.ready)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow at ${width} ${theme}`)
      await page.screenshot({path:`screenshots/${width}-${theme}.png`})
    }

    assert.equal(await page.locator('#run').isEnabled(),true)
    if(width===390){
      await page.locator('#output-panel').click()
      assert(await page.locator('#result').isVisible())
      await page.locator('#edit-panel').click()
      assert(await page.locator('.cm-content').isVisible())
    }else{
      const firstDrop=page.locator('[data-dropdown] .drop-trigger').first()
      await firstDrop.click()
      assert.equal(await firstDrop.getAttribute('aria-expanded'),'true')
      await page.keyboard.press('Escape')
      assert.equal(await firstDrop.getAttribute('aria-expanded'),'false')
    }

    const codeSecret='PRIVATE_USER_BLOOD_TOKEN_9941'
    const querySecret='PRIVATE_QUERY_PARAM_9941'
    const xssPayload=`namespace play\npub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {\n    let tag = "${codeSecret}"\n    std.sys.Stdio.write_out("<img src=x onerror=window.__xss=1>\\n")?\n    let _ = tag\n}`
    await page.goto(`http://localhost:4321/?queryLeak=${querySecret}#code=${encode(xssPayload)}`)
    await page.waitForSelector('.cm-content')
    assert.match(await page.locator('.cm-content').innerText(),/PRIVATE_USER_BLOOD_TOKEN_9941/)
    await page.getByText('Engine ready').waitFor({timeout:60000})
    await page.locator('#run').click()
    await page.getByText('Exit 0').waitFor({timeout:60000})
    assert.equal(await page.locator('#result').textContent(),'<img src=x onerror=window.__xss=1>\n')
    assert.equal(await page.evaluate(()=>window.__xss),undefined)

    const serializedDataLayer=await page.evaluate(()=>JSON.stringify(window.dataLayer||[]))
    assert.equal(serializedDataLayer.includes(codeSecret),false,'GA4 dataLayer leaked user code')
    assert.equal(serializedDataLayer.includes(querySecret),false,'GA4 dataLayer leaked query string')

    for(const rawUrl of requests){
      const parsed=new URL(rawUrl)
      assert(allowedHosts.has(parsed.host),`Unexpected network host: ${parsed.host}`)
      assert.equal(rawUrl.includes(codeSecret),false,`Network URL leaked user code: ${rawUrl}`)
      if(parsed.host!=='localhost:4321'){
        assert.equal(rawUrl.includes(querySecret),false,`External URL leaked query param: ${rawUrl}`)
      }
    }

    page.on('dialog',dialog=>dialog.accept())
    await page.selectOption('#examples',{label:'Loop sum'})
    await page.goto('http://localhost:4321/learn/')
    await page.evaluate(()=>document.fonts.ready)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Tutorial overflow at ${width}`)
    if(width===1280){
      await page.screenshot({path:'screenshots/learn-1280.png'})
      await page.goto('http://localhost:4321/install/')
      await page.evaluate(()=>document.fonts.ready)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await page.screenshot({path:'screenshots/install-1280.png'})
    }

    assert.deepEqual(errors,[])
    await page.close()
  }
}finally{
  await browser.close()
}
