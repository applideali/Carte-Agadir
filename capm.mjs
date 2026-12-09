import { chromium } from "/home/sandbox/w/Carte-Agadir/node_modules/playwright/index.mjs"
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] })
for (const l of ["fr","ar"]) {
  const pg = await (await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true })).newPage()
  await pg.goto(`${process.argv[2]}/${l}/`); await pg.waitForFunction(() => window.__map?.loaded(), null, {timeout:60000})
  await pg.evaluate(() => window.__map.jumpTo({ zoom: 15 })); await pg.waitForSelector(".ag-marker"); await pg.waitForTimeout(1500)
  await pg.locator(".ag-marker").first().dispatchEvent("click"); await pg.waitForTimeout(1500)
  await pg.screenshot({ path:`${process.argv[3]}/marqueur-selectionne-${l}.png` })
}
await b.close()
