import puppeteer from 'puppeteer-core'
import { start } from './serve.mjs'
const srv = start('/tmp/ag/carte/dist', 4130)
const B='http://localhost:4130'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist'] })
const wait=(ms)=>new Promise(r=>setTimeout(r,ms))
const mk=async()=>{const c=await b.createBrowserContext(); const p=await c.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120))); p.on('console',m=>{if(/hydrat|418|423|425|Warning/i.test(m.text())) errs.push(m.text().slice(0,120))}); return {c,p,errs}}
const ok=(n,v)=>console.log((v?'OK  ':'FAIL')+' '+n)
// 1 static pages write nothing
{ const {c,p}=await mk(); await p.goto(B+'/fr/',{waitUntil:'load'}); await p.evaluate(()=>localStorage.clear())
  for (const path of ['/fr/','/fr/lieu/osm-9/','/fr/categories/','/fr/plus/','/ar/plus/']) { await p.goto(B+path,{waitUntil:'load'}); await wait(1200); const n=await p.evaluate(()=>localStorage.length); ok('page '+path+' n ecrit rien (localStorage vide, '+n+')',n===0) }
  await c.close() }
// 2 hydration with stored values different from server render
{ const {c,p,errs}=await mk(); await p.goto(B+'/fr/plus/',{waitUntil:'load'}); await p.evaluate(()=>{localStorage.setItem('agadir.favoris.v1','["osm-9"]');localStorage.setItem('agadir.lang','ar')})
  for (const path of ['/fr/lieu/osm-9/','/fr/plus/','/fr/']) { await p.goto(B+path,{waitUntil:'load'}); await wait(path==='/fr/'?4000:1200) }
  ok('hydratation sans erreur avec stockage different du serveur ('+errs.length+' erreurs)',errs.length===0)
  await p.goto(B+'/fr/lieu/osm-9/',{waitUntil:'load'}); await wait(1000)
  ok('coeur de la fiche lu apres montage', await p.$eval('.fi-keep',e=>e.getAttribute('aria-pressed'))==='true')
  await c.close() }
// 3 language switching from Plus, from map; remembered; root redirect
{ const {c,p,errs}=await mk(); await p.goto(B+'/fr/plus/',{waitUntil:'load'}); await wait(800)
  const opts=await p.$$eval('.ag-langlist a',a=>a.map(x=>x.textContent)); ok('Plus liste '+opts.join(' · '),opts.join(' · ')==='Français · English · Deutsch · Русский · العربية · ⵜⴰⵎⴰⵣⵉⵖⵜ · Polski')
  await Promise.all([p.waitForNavigation(),p.click('.ag-langlist a[lang=ar]')]); await wait(500)
  ok('Plus -> /ar/plus/ ('+p.url()+')',p.url().endsWith('/ar/plus/')); ok('dir rtl',await p.evaluate(()=>document.documentElement.dir)==='rtl'); ok('memorise ar',await p.evaluate(()=>localStorage.getItem('agadir.lang'))==='ar')
  await p.goto(B+'/fr/lieu/osm-9/',{waitUntil:'load'}); // card page has no selector: swap path check through Plus? only map and Plus have selector
  await p.goto(B+'/fr/',{waitUntil:'load'}); await p.waitForSelector('.ag-marker',{timeout:40000}); await p.click('.ag-lang'); await wait(300)
  const mo=await p.$$eval('.ag-langpop a',a=>a.map(x=>x.getAttribute('href')+' '+x.textContent)); console.log(mo)
  await Promise.all([p.waitForNavigation(),p.click('.ag-langpop a[lang=en]')]); await wait(500)
  ok('carte -> /en/',p.url().endsWith('/en/')); ok('memorise en',await p.evaluate(()=>localStorage.getItem('agadir.lang'))==='en')
  await p.goto(B+'/',{waitUntil:'load'}); await wait(1500); ok('racine -> /en/ ('+p.url()+')',p.url().endsWith('/en/'))
  ok('0 erreur',errs.length===0); await c.close() }
// 4 favourites across pages + filters + offline
{ const {c,p,errs}=await mk(); await p.goto(B+'/fr/lieu/osm-9/',{waitUntil:'load'}); await wait(800); await p.click('.fi-keep'); await wait(300)
  ok('fiche : garde', await p.$eval('.fi-keep',e=>e.getAttribute('aria-pressed'))==='true')
  await p.goto(B+'/fr/',{waitUntil:'load'}); await p.waitForSelector('.ag-marker',{timeout:40000}); await wait(1000); await p.click('.ag-listbtn'); await wait(300)
  const hearts=await p.$$eval('.ag-row',r=>r.filter(x=>x.querySelector('a').getAttribute('href').includes('osm-9')).map(x=>x.querySelector('.ag-row-heart').getAttribute('aria-pressed'))); ok('liste : coeur de osm-9 plein '+hearts,hearts[0]==='true')
  const before=await p.$$eval('.ag-row',r=>r.length); const title0=await p.$eval('.ag-zone-title',e=>e.textContent)
  await p.evaluate(()=>[...document.querySelectorAll('.ag-chip')].find(x=>/Plages/.test(x.textContent)).click()); await wait(1500)
  const after=await p.$$eval('.ag-row',r=>r.length); const title1=await p.$eval('.ag-zone-title',e=>e.textContent)
  ok(`filtre plages : ${before} -> ${after} lieux, "${title0}" -> "${title1}"`,after===3)
  await p.evaluate(()=>[...document.querySelectorAll('.ag-chip')].find(x=>/Plages/.test(x.textContent)).click()); await wait(1200)
  ok('filtre retire : liste complete',(await p.$$eval('.ag-row',r=>r.length))===before)
  await p.emulateNetworkConditions?.(null); await p.setOfflineMode(true); await p.evaluate(()=>window.dispatchEvent(new Event('offline'))); await wait(300)
  ok('bandeau hors connexion sur la carte',!!(await p.$('.ag-offline')))
  await p.setOfflineMode(false); await p.evaluate(()=>window.dispatchEvent(new Event('online'))); await wait(300); ok('bandeau retire',!(await p.$('.ag-offline')))
  ok('0 erreur ('+errs.join('|')+')',errs.length===0); await c.close() }
await b.close(); srv.close(); process.exit(0)
