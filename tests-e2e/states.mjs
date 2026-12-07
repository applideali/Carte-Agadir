import puppeteer from 'puppeteer-core'
import { start } from './serve.mjs'
const srv = start('/tmp/ag/carte/dist', 4131)
const B='http://localhost:4131'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist'] })
const wait=(ms)=>new Promise(r=>setTimeout(r,ms))
const ok=(n,v)=>console.log((v?'OK  ':'FAIL')+' '+n)
const out='/tmp/ag/carte-send/shots'; (await import('node:fs')).mkdirSync(out,{recursive:true})
const mk=async(lang)=>{const c=await b.createBrowserContext(); const p=await c.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true}); await p.goto(B+'/fr/plus/',{waitUntil:'load'}); if(lang) await p.evaluate((l)=>localStorage.setItem('agadir.lang',l),lang); return {c,p}}
// 404
for (const lang of ['fr','ar',null]) {
  const {c,p}=await mk(lang); const before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  const r=await p.goto(B+'/fr/lieu/inconnu/',{waitUntil:'load'}); await wait(300)
  const vis=await p.$$eval('[data-nf]',n=>n.filter(x=>!x.hidden).map(x=>x.getAttribute('data-nf')+'|'+x.querySelector('h2').textContent+'|'+x.querySelector('a').getAttribute('href')))
  const after=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
  ok('404 statut '+r.status()+' langue '+(lang||'navigateur')+' -> '+vis.join(','), r.status()===404 && vis.length===1 && (!lang || vis[0].startsWith(lang+'|')))
  ok('404 n ecrit rien dans le stockage', before===after)
  if (lang) { await p.screenshot({path:`${out}/404-${lang}.png`}) }
  await c.close()
}
// map failure + retry, per language
for (const lang of ['fr','ar']) {
  const {c,p}=await mk(lang); await p.setRequestInterception(true); let block=true
  p.on('request',q=>{ if(block && q.url().includes('.pmtiles')) q.abort(); else q.continue() })
  await p.goto(B+`/${lang}/`,{waitUntil:'load'}); await p.waitForSelector('.ag-state',{timeout:30000}); await wait(300)
  const txt=await p.$eval('.ag-state',e=>e.innerText.replace(/\n/g,' | ')); console.log(lang,'erreur:',txt)
  ok('carte en echec : etat affiche '+lang, await p.$eval('.ag-state',e=>e.getAttribute('role'))==='alert')
  await p.screenshot({path:`${out}/chargement-${lang}.png`})
  block=false
  const btn=(await p.$$('.ag-state-btn'))[0]; await btn.click()
  await p.waitForSelector('.ag-marker, .ag-cluster',{timeout:45000}); await wait(500)
  ok('Reessayer relance la carte, etat disparu '+lang, (await p.$('.ag-state'))===null)
  await c.close()
}
// position refusee
for (const lang of ['fr','ar']) {
  const {c,p}=await mk(lang); await p.goto(B+`/${lang}/`,{waitUntil:'load'}); await p.waitForSelector('.ag-marker, .ag-cluster',{timeout:45000})
  await p.evaluate(()=>{ navigator.geolocation.getCurrentPosition = (ok,ko)=>ko({code:1}) ; })
  await p.click('.ag-locate'); await wait(400)
  const txt=await p.$eval('.ag-state',e=>e.innerText.replace(/\n/g,' | ')); console.log(lang,'position:',txt)
  ok('position refusee : etat '+lang, txt.length>10)
  await p.screenshot({path:`${out}/position-${lang}.png`})
  await p.click('.ag-state-btn'); await wait(300)
  await c.close()
}
// zone vide mais lieux ailleurs : PAS d'etat Aucun resultat (T2/T4). L'etat plein (jeu vide) est teste en unitaire.
for (const lang of ['fr','ar']) {
  const {c,p}=await mk(lang); await p.goto(B+`/${lang}/`,{waitUntil:'load'}); await p.waitForSelector('.ag-marker, .ag-cluster',{timeout:45000})
  await (await p.$$('.ag-chip'))[2].click(); await wait(500)
  await p.waitForFunction(()=>window.__map); await p.evaluate(()=>window.__map.jumpTo({center:[-9.9,30.1],zoom:12})); await wait(2500)
  ok('zone vide avec filtre : aucun etat "Aucun resultat" '+lang, (await p.$('.ag-state-sheet'))===null)
  console.log(lang,'compteur:',await p.$eval('.ag-zone-title',e=>e.textContent))
  await p.screenshot({path:`${out}/zone-vide-${lang}.png`})
  await c.close()
}
// bandeau hors ligne
{const {c,p}=await mk('fr'); await p.goto(B+'/fr/',{waitUntil:'load'}); await wait(1500); await p.setOfflineMode(true); await p.evaluate(()=>window.dispatchEvent(new Event('offline'))); await wait(300)
 const t=await p.$eval('.ag-offline',e=>e.textContent).catch(()=>null); ok('bandeau hors ligne "'+t+'"',t==='Hors connexion.'); await c.close()}
await b.close(); process.exit(0)
