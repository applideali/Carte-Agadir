import { expect, test } from "@playwright/test"

/**
 * Brique liens courts / QR (spec Hicham, go d'Ali du 7 dec). AC-16 pour la langue, AC-01 pour la carte.
 * Limite honnete : le serveur de test lit config/shortlinks.json et applique les memes regles que vercel.json,
 * mais il n'est PAS Vercel. Le code 307 et l'en-tete Location reels sont verifies a la main sur le deploiement
 * (consigne dans docs/ETAT.md). La mesure de temps ici = reseau local, pas la 4G.
 */

test("QR de-DE stockage vide : chaine /q/ -> / -> /de/, aucun parametre, interface en allemand, carte chargee", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "de-DE" })
  const page = await ctx.newPage()
  const hops: string[] = []
  page.on("response", (r) => { if ([301, 302, 307, 308].includes(r.status())) hops.push(`${r.status()} ${r.url()} -> ${r.headers()["location"]}`) })
  const t0 = Date.now()
  await page.goto("/q/agadir")
  await expect(page).toHaveURL(/\/de\/$/)
  const elapsed = Date.now() - t0
  expect(page.url()).not.toContain("?")
  await expect(page.locator("html")).toHaveAttribute("lang", "de")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await expect(page.locator(".ag-marker, .ag-cluster").first()).toBeVisible({ timeout: 15_000 })
  test.info().annotations.push({ type: "mesure", description: `chaine QR locale: ${elapsed} ms ; sauts: ${hops.join(" | ")}` })
  // La redirection du serveur de test est 307 comme la regle Vercel ; on refuse un 301/308 fige.
  expect(hops.filter((h) => h.startsWith("307")).length).toBeGreaterThanOrEqual(1)
  expect(hops.some((h) => h.startsWith("301") || h.startsWith("308"))).toBe(false)
  await ctx.close()
})

test("code inconnu : 404, jamais de redirection par defaut", async ({ page }) => {
  const res = await page.goto("/q/code-inconnu")
  expect(res?.status()).toBe(404)
  await expect(page).toHaveURL(/\/q\/code-inconnu$/)
})

test("anti redirection ouverte : /q/https://evil.com ne redirige pas", async ({ page }) => {
  const res = await page.goto("/q/https:%2F%2Fevil.com")
  expect(res?.status()).toBe(404)
  await expect(page).toHaveURL(/evil\.com$/)
})

test("barre oblique finale : /q/agadir/ redirige aussi (reserve R1 de la revue)", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "de-DE" })
  const page = await ctx.newPage()
  const hops: string[] = []
  page.on("response", (r) => { if ([301, 302, 307, 308].includes(r.status())) hops.push(`${r.status()} ${r.url()} -> ${r.headers()["location"]}`) })
  await page.goto("/q/agadir/")
  await expect(page).toHaveURL(/\/de\/$/)
  expect(page.url()).not.toContain("?")
  expect(hops.filter((h) => h.startsWith("307")).length).toBeGreaterThanOrEqual(1)
  await ctx.close()
})
