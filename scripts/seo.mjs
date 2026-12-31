import site from '../site.json' with {type:'json'}
import {writeFileSync} from 'node:fs'

const pages=['','examples/','docs/','learn/','licenses/','faq/','install/','reference/','features/','changelog/','about/']
const urls=pages.map(path=>`<url><loc>${site.url}/${path}</loc><changefreq>${path===''?'daily':'weekly'}</changefreq><priority>${path===''?'1.0':'0.8'}</priority></url>`).join('')
writeFileSync('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`)
writeFileSync('public/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`)
