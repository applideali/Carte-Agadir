import { test, expect } from "@playwright/test"

/** Contre un deploiement (URL dans DEPLOY_URL), pas contre dist local : le defaut vient du CDN Vercel. Ignore sans DEPLOY_URL. */
const base = process.env.DEPLOY_URL
test.skip(!base, "DEPLOY_URL non defini")

for (const lang of ["fr", "ar"]) {
  test(`${lang} : zoom 15, 0 reponse 416 sur agadir.pmtiles, pas de modale d'erreur`, async ({ page }) => {
    const bad: string[] = []
    const bypass = process.env.VERCEL_BYPASS // preview protege : en-tete ajoute aux seules requetes du deploiement
    if (bypass) await page.route(`${base}/**`, (route) => route.continue({ headers: { ...route.request().headers(), "x-vercel-protection-bypass": bypass } }))
    page.on("response", (r) => { if (r.url().includes("agadir.pmtiles") && r.status() >= 400) bad.push(`${r.status()} ${r.request().headers()["range"]}`) })
    await page.goto(`${base}/${lang}/`)
    await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
    await page.evaluate(() => (window as any).__map.jumpTo({ zoom: 15 }))
    await page.waitForTimeout(4000)
    expect(bad).toEqual([])
    expect(await page.locator("body").innerText()).not.toMatch(/Chargement impossible|تعذر التحميل/)
  })
}
