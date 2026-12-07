import puppeteer from 'puppeteer-core'
import { start } from './serve.mjs'
start('/tmp/ag/carte/dist', 4133)
const B='http://localhost:4133'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist'] })
const wait=(ms)=>new Promise(r=>setTimeout(r,ms))
const ok=(n,v)=>console.log((v?'OK  ':'FAIL')+' '+n)
const out='/tmp/ag/carte-send/l7'; (await import('node:fs')).mkdirSync(out,{recursive:true})
async function page(w,h){const c=await b.createBrowserContext(); const p=await c.newPage(); await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:true}); return {c,p}}
for (const [w,h] of [[390,844],[768,1024]]) for (const lang of ['fr','ar']) {
  const {c,p}=await page(w,h)
  await p.goto(`${B}/${lang}/`,{waitUntil:'load'}); await p.waitForSelector('.ag-marker, .ag-cluster',{timeout:45000}); await p.click('.ag-lang'); await wait(500)
  const info=await p.$eval('.ag-langpop',e=>({n:e.querySelectorAll('a').length,h:e.scrollHeight,vis:e.clientHeight,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,vh:innerHeight}))
  console.log(w,lang,JSON.stringify(info)); ok(`selecteur ${info.n} langues, dans l'ecran (${w})`, info.n===7 && info.bottom<=info.vh)
  await p.screenshot({path:`${out}/carte-popover-${w}-${lang}.png`})
  await p.goto(`${B}/${lang}/plus/`,{waitUntil:'load'}); await wait(500)
  await p.screenshot({path:`${out}/plus-${w}-${lang}.png`})
  await c.close()
}
// nouvelles langues
for (const lang of ['de','ru','zgh']) {
  const {c,p}=await page(390,844)
  await p.goto(`${B}/${lang}/`,{waitUntil:'load'}); await p.waitForSelector('.ag-marker, .ag-cluster',{timeout:45000}); await wait(800)
  const d=await p.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,ff:getComputedStyle(document.body).fontFamily.slice(0,40),zone:document.querySelector('.ag-zone-title').textContent,code:document.querySelector('.ag-lang').textContent.trim(),chips:[...document.querySelectorAll('.ag-chip')].map(x=>x.textContent).join('|'),over:document.documentElement.scrollWidth>innerWidth}))
  console.log(lang,JSON.stringify(d)); ok(lang+' sans debordement horizontal',!d.over)
  if(lang==='zgh') ok('police Tifinagh chargee', await p.evaluate(async()=>{await document.fonts.ready; return [...document.fonts].some(f=>f.family.includes('Tifinagh')&&f.status==='loaded')}))
  await p.screenshot({path:`${out}/carte-${lang}.png`})
  await p.goto(`${B}/${lang}/lieu/osm-9/`,{waitUntil:'load'}); await wait(500); await p.screenshot({path:`${out}/fiche-${lang}.png`})
  await c.close()
}
{const {c,p}=await page(390,844); await p.goto(B+'/fr/plus/'); await p.evaluate(()=>localStorage.setItem('agadir.lang','ru')); const r=await p.goto(B+'/fr/lieu/xx/'); await wait(300); ok('404 en russe', (await p.$$eval('[data-nf]',n=>n.filter(x=>!x.hidden).map(x=>x.getAttribute('data-nf'))))[0]==='ru'); await p.screenshot({path:`${out}/404-ru.png`}); await c.close()}
await b.close(); process.exit(0)
