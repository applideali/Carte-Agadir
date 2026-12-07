import { expect, test } from "@playwright/test"

/** Lot front 1 : Partager (AC-15), champs propres a la categorie (F3.12/AC-32), "Voir N <categorie>". */

test("AC-15 : Partager ouvre la feuille systeme avec le lien qui rouvre la fiche", async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as any).__shared = []
    Object.defineProperty(navigator, "share", { configurable: true, value: async (d: ShareData) => { (window as any).__shared.push(d) } })
  })
  await page.goto("/fr/lieu/osm-10/")
  await page.waitForTimeout(1000)
  await page.getByRole("button", { name: "Partager" }).first().tap()
  await expect.poll(async () => (await page.evaluate(() => (window as any).__shared)).length).toBe(1)
  const data = (await page.evaluate(() => (window as any).__shared))[0]
  expect(data.url).toMatch(/\/fr\/lieu\/osm-10\/$/)
  expect(data.title).toBeTruthy()
})

test("AC-15 : sans feuille systeme, repli copie du lien + retour 'Lien copié'", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.addInitScript(() => {
    ;(window as any).__copied = []
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t: string) => { (window as any).__copied.push(t) } } })
  })
  await page.goto("/fr/lieu/osm-10/")
  await page.waitForTimeout(1000)
  const outline = page.locator(".fi-actions").getByRole("button", { name: "Partager" })
  await outline.tap()
  await expect(outline).toContainText("Lien copié")
  const copied = await page.evaluate(() => (window as any).__copied)
  expect(copied[0]).toMatch(/\/fr\/lieu\/osm-10\/$/)
})

test("AC-32 : fiche hotel, etoiles et prix sous le titre (maquette PRD), services en champ propre", async ({ page }) => {
  await page.goto("/fr/lieu/osm-2/")
  await expect(page.locator("h1")).toBeVisible()
  await expect(page.locator(".fi-sub")).toContainText("★")
  await expect(page.locator(".fi-sub")).toContainText("dès")
  const fields = page.locator(".fi-fields")
  await expect(fields).toBeVisible()
  await expect(fields).toContainText("Services")
  // etoiles/prix deja sous le titre : jamais affiches deux fois
  await expect(fields).not.toContainText("Étoiles")
})

test("AC-32/AC-09 : fiche sans champs de categorie, aucune ligne affichee", async ({ page }) => {
  await page.goto("/fr/lieu/osm-10/")
  await expect(page.locator("h1")).toBeVisible()
  await expect(page.locator(".fi-fields")).toHaveCount(0)
})

test("F2.5 : 'Voir N plages' quand un seul filtre categorie est actif, 'lieux' sinon", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.waitForTimeout(1200)
  await page.locator(".ag-chip", { hasText: "Plages" }).tap()
  await expect(page.locator(".ag-filter-btn").first()).toHaveText(/^Voir \d+ plages$/)
  await page.locator(".ag-chip", { hasText: "Hébergement" }).tap()
  await expect(page.locator(".ag-filter-btn").first()).toHaveText(/^Voir \d+ lieux$/)
})
