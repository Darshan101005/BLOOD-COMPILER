import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {encode} from '../src/share.mjs'

const engineInfo=JSON.parse(readFileSync('src/engine.json','utf8'))

const allowedHosts=new Set([
  'localhost:4321',
  'api.github.com',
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

    let mockUpstreamTag=engineInfo.version
    await page.route('https://**/*',route=>{
      const url=new URL(route.request().url())
      requests.push(route.request().url())
      if(url.host==='api.github.com'){
        return route.fulfill({
          status:200,
          contentType:'application/json',
          body:JSON.stringify([
            {tag_name:'bwc-v0.1.0',draft:false,prerelease:false},
            {tag_name:mockUpstreamTag,draft:false,prerelease:false}
          ])
        })
      }
      if(allowedHosts.has(url.host))return route.fulfill({status:204,body:''})
      return route.abort()
    })
    page.on('request',req=>requests.push(req.url()))
    page.on('pageerror',error=>errors.push(error.message))
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})

    const engineReady=page.locator('#state',{hasText:'Engine ready'})
    await page.goto('http://localhost:4321/')
    await page.waitForSelector('.cm-content')
    await engineReady.waitFor({timeout:60000})
    console.log(width,'Compiler root:',await page.locator('#state').innerText())

    for(const theme of ['light','dark']){
      const currentTheme=await page.locator('html').getAttribute('data-theme')
      if(currentTheme!==theme)await page.click('#theme')
      await page.reload()
      await page.waitForSelector('.cm-content')
      assert.equal(await page.locator('html').getAttribute('data-theme'),theme)
      await engineReady.waitFor({timeout:60000})
      await page.evaluate(()=>document.fonts.ready)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow at / ${width} ${theme}`)
      await page.screenshot({path:`screenshots/${width}-${theme}.png`})
    }

    assert.equal(await page.locator('#run').isEnabled(),true)
    assert.equal(await page.locator('#engine-ver-text').innerText(),engineInfo.version)
    await page.waitForFunction(()=>!document.getElementById('engine-latest')?.hidden,{timeout:5000})
    assert.equal(await page.locator('#engine-latest').isHidden(),false)

    mockUpstreamTag='v99.0.0'
    await page.evaluate(()=>localStorage.removeItem('blood_upstream_latest_v1'))
    await page.reload()
    await page.waitForSelector('.cm-content')
    await engineReady.waitFor({timeout:60000})
    await page.waitForFunction(()=>document.getElementById('engine-badge')?.dataset.stale==='true',{timeout:5000})
    assert.equal(await page.locator('#engine-latest').isHidden(),true)
    mockUpstreamTag=engineInfo.version
    await page.evaluate(()=>localStorage.removeItem('blood_upstream_latest_v1'))
    await page.reload()
    await page.waitForSelector('.cm-content')
    await engineReady.waitFor({timeout:60000})
    if(width===390){
      await page.locator('#output-panel').click()
      assert(await page.locator('#result').isVisible())
      await page.locator('#edit-panel').click()
      assert(await page.locator('.cm-content').isVisible())
    }else{
      await page.locator('#open-search').click()
      assert.equal(await page.locator('#search-modal').isHidden(),false)
      await page.locator('#search-input').fill('Stdio')
      assert(await page.locator('.search-hit').count()>=1)
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('#search-modal').isHidden(),true)

      await page.locator('#open-shortcuts').click()
      assert.equal(await page.locator('#shortcuts-modal').isHidden(),false)
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('#shortcuts-modal').isHidden(),true)

      await page.locator('#focus').click()
      assert.equal(await page.locator('html').getAttribute('data-fullscreen'),'true')
      const fsCheck=await page.evaluate(()=>{
        const runRect=document.getElementById('run').getBoundingClientRect()
        const focusRect=document.getElementById('focus').getBoundingClientRect()
        const runHit=document.elementFromPoint(runRect.left+runRect.width/2,runRect.top+runRect.height/2)
        const focusHit=document.elementFromPoint(focusRect.left+focusRect.width/2,focusRect.top+focusRect.height/2)
        const headerVis=getComputedStyle(document.querySelector('header')).display
        const footerVis=getComputedStyle(document.querySelector('footer')).display
        return {
          runVisible:Boolean(runHit&&document.getElementById('run').contains(runHit)),
          focusVisible:Boolean(focusHit&&document.getElementById('focus').contains(focusHit)),
          headerHidden:headerVis==='none',
          footerHidden:footerVis==='none',
          noPageScroll:document.documentElement.scrollHeight<=window.innerHeight
        }
      })
      assert.deepEqual(fsCheck,{runVisible:true,focusVisible:true,headerHidden:true,footerHidden:true,noPageScroll:true})
      await page.locator('.cm-content').click()
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('html').getAttribute('data-fullscreen'),'false')
    }

    await page.goto('http://localhost:4321/#code=%3Cscript%3Ewindow.__xss%3D1%3C%2Fscript%3E!!corrupt')
    await page.waitForSelector('.cm-content')
    assert.match(await page.locator('#result').textContent(),/Invalid or oversized share link/)
    assert.equal(await page.evaluate(()=>window.__xss),undefined)

    const codeSecret='PRIVATE_USER_BLOOD_TOKEN_9941'
    const querySecret='PRIVATE_QUERY_PARAM_9941'
    const xssPayload=`namespace play\npub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {\n    let tag = "${codeSecret}"\n    std.sys.Stdio.write_out("<script>window.__xss=1</script><img src=x onerror=window.__xss=1>\\n")?\n    let _ = tag\n}`
    await page.goto(`http://localhost:4321/?queryLeak=${querySecret}#code=${encode(xssPayload)}`)
    await page.waitForSelector('.cm-content')
    assert.match(await page.locator('.cm-content').innerText(),/PRIVATE_USER_BLOOD_TOKEN_9941/)
    await engineReady.waitFor({timeout:60000})
    await page.locator('#run').click()
    await page.locator('#exit',{hasText:'Exit 0'}).waitFor({timeout:60000})
    assert.equal(await page.locator('#result').textContent(),'<script>window.__xss=1</script><img src=x onerror=window.__xss=1>\n')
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

    let nativeDialogs=0
    page.on('dialog',dialog=>{nativeDialogs++;dialog.dismiss()})
    await page.locator('#examples-trigger').click()
    assert.equal(await page.locator('#examples-list').isHidden(),false)
    if(width===1280){
      await page.screenshot({path:'screenshots/compiler-dropdown-1280.png'})
    }
    await page.locator('.custom-select-opt[data-example-name="sum"]').click()
    assert.equal(await page.locator('#confirm-modal').isHidden(),false)
    if(width===1280){
      await page.screenshot({path:'screenshots/compiler-confirm-1280.png'})
    }
    await page.locator('#confirm-ok').click()
    assert.equal(await page.locator('#confirm-modal').isHidden(),true)
    assert.match(await page.locator('.cm-content').innerText(),/loop/)
    assert.equal(nativeDialogs,0,'Native browser dialog fired instead of custom studio modal')

    await page.goto('http://localhost:4321/home/')
    await page.evaluate(async()=>{
      await document.fonts.ready
      for(const el of document.querySelectorAll('[data-reveal]'))el.classList.add('is-visible')
    })
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Home overflow at ${width}`)

    if(width===1280){
      const currentTheme=await page.locator('html').getAttribute('data-theme')
      if(currentTheme!=='light'){
        await page.click('#theme')
        await page.waitForTimeout(240)
      }
      await page.mouse.move(1160,340)
      await page.waitForTimeout(100)
      await page.screenshot({path:'screenshots/home-1280-light.png'})

      const platformTrigger=page.locator('[data-dropdown] .drop-trigger').nth(1)
      await platformTrigger.click()
      await page.waitForTimeout(220)
      assert.equal(await platformTrigger.getAttribute('aria-expanded'),'true')
      const topMostInDrop=await page.evaluate(()=>{
        const panel=document.querySelectorAll('.drop-panel')[1]
        const rect=panel.getBoundingClientRect()
        const hit=document.elementFromPoint(rect.left+rect.width*0.75,rect.top+rect.height*0.55)
        return Boolean(hit&&panel.contains(hit))
      })
      assert.equal(topMostInDrop,true,'Dropdown panel was covered by hero elements')
      await page.screenshot({path:'screenshots/home-dropdown-1280.png'})
      await page.keyboard.press('Escape')
      assert.equal(await platformTrigger.getAttribute('aria-expanded'),'false')

      await page.evaluate(()=>window.scrollTo({top:180,behavior:'instant'}))
      await page.waitForTimeout(120)
      assert.equal(await page.evaluate(()=>document.getElementById('announce-bar')?.classList.contains('is-scrolled-away')),true)
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await page.waitForTimeout(120)

      await page.click('#theme')
      await page.waitForTimeout(240)
      await page.evaluate(async()=>{
        await document.fonts.ready
        for(const el of document.querySelectorAll('[data-reveal]'))el.classList.add('is-visible')
      })
      await page.mouse.move(1150,360)
      await page.waitForTimeout(80)
      await page.screenshot({path:'screenshots/home-1280-dark.png'})
      await page.screenshot({path:'screenshots/home-1280-full-dark.png',fullPage:true})

      await page.locator('[data-stage-btn="stage-check"]').click()
      assert.equal(await page.locator('[data-stage-panel="stage-check"]').isHidden(),false)
      await page.locator('[data-mechanic-tab="concurrency"]').click()
      assert.equal(await page.locator('[data-mechanic-panel="concurrency"]').isHidden(),false)
      await page.locator('[data-os-tab="os-windows"]').click()
      assert.equal(await page.locator('[data-os-pane="os-windows"]').isHidden(),false)

      await page.locator('#close-announce').click()
      assert.equal(await page.locator('#announce-bar').isHidden(),true)

      await page.goto('http://localhost:4321/learn/')
      await page.evaluate(()=>document.fonts.ready)
      assert.equal(await page.locator('#announce-bar').isHidden(),true)
      await page.screenshot({path:'screenshots/learn-1280.png'})

      await page.goto('http://localhost:4321/exercises/')
      await page.evaluate(()=>document.fonts.ready)
      await page.locator('[data-quiz-idx="0"] [data-opt-idx="0"]').click()
      assert.match(await page.locator('#quiz-score-text').innerText(),/1 \/ 10 correct/)
      await page.reload()
      assert.match(await page.locator('#quiz-score-text').innerText(),/1 \/ 10 correct/)
      await page.screenshot({path:'screenshots/exercises-1280.png'})

      await page.goto('http://localhost:4321/install/')
      await page.evaluate(()=>document.fonts.ready)
      await page.screenshot({path:'screenshots/install-1280.png'})

      await page.goto('http://localhost:4321/404.html')
      await page.evaluate(()=>document.fonts.ready)
      assert.match(await page.locator('h1').innerText(),/Route Not Found/)
    }else{
      await page.screenshot({path:'screenshots/home-390-dark.png'})
    }

    assert.deepEqual(errors,[])
    await page.close()
  }
}finally{
  await browser.close()
}
