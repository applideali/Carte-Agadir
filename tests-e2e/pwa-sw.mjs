/** Verification reelle du SW dans Chrome. Usage : node tests-e2e/pwa-sw.mjs <origine>
 *  Enregistre le SW, attend l'activation, liste les caches, coupe le reseau, recharge. */
import { chromium } from "@playwright/test"
const origin = process.argv[2] ?? "http://localhost:4175"
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
const ctx = await browser.newContext()
const page = await ctx.newPage()
// Previsualisation protegee : le secret vient de l'environnement (PWA_BYPASS), jamais du depot.
if (process.env.PWA_BYPASS) await page.goto(origin + "/?x-vercel-protection-bypass=" + process.env.PWA_BYPASS + "&x-vercel-set-bypass-cookie=samesitenone", { waitUntil: "load" })
await page.goto(origin + "/fr/", { waitUntil: "load" })
const reg = await page.evaluate(async () => {
  const r = await navigator.serviceWorker.ready
  return { scope: r.scope, active: r.active?.state, script: r.active?.scriptURL }
})
console.log("registration", JSON.stringify(reg))
await page.reload({ waitUntil: "load" })
console.log("controller apres reload", await page.evaluate(() => !!navigator.serviceWorker.controller))
const caches = await page.evaluate(async () => Object.fromEntries(await Promise.all((await caches.keys()).map(async (k) => [k, (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname)]))))
for (const [k, v] of Object.entries(caches)) console.log("cache", k, v.length, "entrees")
const all = Object.values(caches).flat()
console.log("pmtiles en cache :", all.some((p) => p.endsWith(".pmtiles")), "| /q/ en cache :", all.some((p) => p.startsWith("/q/")))
await ctx.setOffline(true)
await page.goto(origin + "/fr/", { waitUntil: "load" }).then(() => console.log("hors ligne /fr/ : OK")).catch((e) => console.log("hors ligne /fr/ : ECHEC", e.message.split("\n")[0]))
console.log("titre hors ligne :", await page.title().catch(() => "?"))
await page.goto(origin + "/fr/lieu-inconnu/", { waitUntil: "load" }).then(async (r) => console.log("hors ligne page non visitee (repli langue) :", r?.status(), "titre =", await page.title())).catch((e) => console.log("repli : ECHEC", e.message.split("\n")[0]))
await browser.close()
