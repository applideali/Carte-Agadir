import { expect, test } from "@playwright/test"

test("AC-01 : apres le scan, la carte s'affiche avec des marqueurs, sans compte", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await expect(page.locator(".ag-marker, .ag-cluster").first()).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole("textbox", { name: /mot de passe|password/i })).toHaveCount(0)
})

for (const [locale, lang] of [["de-DE", "de"], ["ar-MA", "ar"], ["pl-PL", "pl"], ["fr-FR", "fr"]] as const) {
  test(`AC-16 : la racine mene a la langue du telephone (${locale} -> ${lang})`, async ({ browser }) => {
    const ctx = await browser.newContext({ locale })
    const page = await ctx.newPage()
    await page.goto("/")
    await expect(page).toHaveURL(new RegExp(`/${lang}/$`))
    await ctx.close()
  })
}
test("AC-16 : une langue inconnue du telephone mene a la langue par defaut", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "ja-JP" })
  const page = await ctx.newPage()
  await page.goto("/")
  await expect(page).toHaveURL(/\/fr\/$/)
  await ctx.close()
})
test("AC-16 : la langue choisie est gardee, la racine y retourne", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "de-DE" })
  const page = await ctx.newPage()
  await page.goto("/de/")
  await page.getByRole("button", { name: /Sprache|langue|language/i }).tap()
  await page.getByRole("link", { name: /العربية/ }).tap()
  await expect(page).toHaveURL(/\/ar\//)
  await page.goto("/")
  await expect(page).toHaveURL(/\/ar\/$/)
  await ctx.close()
})

test("AC-05 : la position n'est jamais demandee au chargement, seulement au toucher du bouton", async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as any).__geo = 0
    const g = navigator.geolocation
    const orig = g.getCurrentPosition.bind(g)
    g.getCurrentPosition = (...a: Parameters<typeof orig>) => { (window as any).__geo++; return orig(...a) }
  })
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => (window as any).__geo)).toBe(0)
  await page.getByRole("button", { name: "Me localiser" }).tap()
  expect(await page.evaluate(() => (window as any).__geo)).toBe(1)
})
test("AC-05 : position acceptee, la carte se centre sur l'utilisateur et la liste donne les distances", async ({ browser }) => {
  const ctx = await browser.newContext({ geolocation: { latitude: 30.4155, longitude: -9.615 }, permissions: ["geolocation"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.getByRole("button", { name: "Me localiser" }).tap()
  await page.waitForTimeout(1200)
  const c = await page.evaluate(() => (window as any).__map.getCenter())
  expect(Math.abs(c.lat - 30.4155)).toBeLessThan(0.01)
  await expect(page.locator(".ag-hint-sort")).toContainText("distance")
  await ctx.close()
})
test("AC-05 : position refusee, un message, la carte et la liste restent utilisables", async ({ browser }) => {
  const ctx = await browser.newContext({ permissions: [], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_ok, err) => err?.({ code: 1, message: "denied", PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError)
  })
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.getByRole("button", { name: "Me localiser" }).tap()
  await expect(page.getByRole("button", { name: "Réessayer" })).toBeVisible()
  expect(await page.locator(".ag-row").count()).toBeGreaterThan(0)
  await page.getByRole("searchbox").fill("jardin")
  await expect(page.getByRole("region", { name: "Résultats de recherche" })).toBeVisible()
  await ctx.close()
})

test("AC-16 : arrivee sans langue choisie, le message de langue detectee s'affiche (ecran A2 du PRD)", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "fr-FR", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.goto("/")
  await expect(page).toHaveURL(/\/fr\/$/)
  await expect(page.getByText("Bienvenue. Langue détectée : Français · touchez FR en haut pour changer.")).toBeVisible()
  await ctx.close()
})
test("AC-16 : langue du telephone allemande, message en allemand", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "de-DE" })
  const page = await ctx.newPage()
  await page.goto("/")
  await expect(page.getByText(/^Willkommen\. Erkannte Sprache: Deutsch/)).toBeVisible()
  await ctx.close()
})
test("AC-16 : une fois la langue choisie, plus de message de bienvenue", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "fr-FR" })
  const page = await ctx.newPage()
  await page.addInitScript(() => localStorage.setItem("agadir.lang", "fr"))
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await expect(page.getByText(/Langue détectée/)).toHaveCount(0)
  await ctx.close()
})
test("AC-16 : lien direct dans une autre langue que celle du telephone, pas de faux message de detection", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "fr-FR" })
  const page = await ctx.newPage()
  await page.goto("/de/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await expect(page.getByText(/Erkannte Sprache/)).toHaveCount(0)
  await ctx.close()
})
