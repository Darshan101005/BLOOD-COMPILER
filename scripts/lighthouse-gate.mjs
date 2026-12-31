import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'

const url=process.argv[2]||'http://localhost:4321/'
const chromePath=chromium.executablePath()
const npxCmd=process.platform==='win32'?'cmd.exe':'npx'
const lhArgs=[
  '--yes',
  'lighthouse@13.9.1',
  url,
  '--only-categories=performance,accessibility,best-practices,seo',
  '--output=json',
  '--output-path=lighthouse.json',
  '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
  '--quiet'
]
const args=process.platform==='win32'?['/d','/s','/c','npx',...lhArgs]:lhArgs

execFileSync(npxCmd,args,{
  stdio:'inherit',
  env:{...process.env,CHROME_PATH:chromePath}
})

const report=JSON.parse(readFileSync('lighthouse.json','utf8'))
const scores={
  performance:report.categories.performance.score,
  accessibility:report.categories.accessibility.score,
  bestPractices:report.categories['best-practices'].score,
  seo:report.categories.seo.score,
  cls:report.audits['cumulative-layout-shift']?.numericValue??0,
  fcpMs:Math.round(report.audits['first-contentful-paint']?.numericValue??0),
  lcpMs:Math.round(report.audits['largest-contentful-paint']?.numericValue??0),
  tbtMs:Math.round(report.audits['total-blocking-time']?.numericValue??0)
}
console.log('Lighthouse scores:',scores)

if(scores.performance<0.95)throw Error(`Performance score below 0.95: ${scores.performance}`)
if(scores.accessibility<0.99)throw Error(`Accessibility score below 0.99: ${scores.accessibility}`)
if(scores.bestPractices<0.99)throw Error(`Best Practices score below 0.99: ${scores.bestPractices}`)
if(scores.seo<0.99)throw Error(`SEO score below 0.99: ${scores.seo}`)
if(scores.cls>0.01)throw Error(`CLS exceeded 0.01: ${scores.cls}`)
