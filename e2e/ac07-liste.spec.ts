import { expect, test } from "@playwright/test"

test("AC-07 : toucher une ligne de la liste ouvre l'apercu et centre la carte, sans quitter l'ecran", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as unknown as { __map?: { loaded(): boolean } }).__map?.loaded(), null, { timeout: 60_000 })
  await page.locator(".ag-listbtn").click()
  const row = page.locator(".ag-row-link").nth(2)
  const name = (await row.locator(".ag-row-name").innerText()).trim()
  await row.click()
  await expect(page).toHaveURL(/\/fr\/$/)
  await expect(page.getByRole("link", { name: /Voir la fiche/ })).toBeVisible()
  await expect(page.locator(".ag-sheet")).toContainText(name)
  await page.waitForTimeout(600)
  const ok = await page.evaluate(() => {
    const m = (window as any).__map
    return m.getZoom() >= 14 - 0.01
  })
  expect(ok).toBe(true)
})
test("AC-07 : la liste suit la zone visible (zoom avant, moins de lieux)", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.waitForTimeout(800)
  const before = await page.locator(".ag-row").count()
  await page.evaluate(() => (window as any).__map.jumpTo({ center: [-9.5985, 30.4], zoom: 14 }))
  await page.waitForTimeout(1200)
  const after = await page.locator(".ag-row").count()
  expect(after).toBeLessThan(before)
})

for (const l of ["fr", "ar"]) {
  test(`AC-07 : le compteur de zone egale le nombre de lignes, ${l}`, async ({ page }) => {
    await page.goto(`/${l}/`)
    // jamais un nombre faux avant que la carte ait donne sa zone : soit vide, soit egal aux lignes
    await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
    await page.waitForTimeout(1500)
    const rows = await page.locator(".ag-row").count()
    const digits = (await page.locator(".ag-zone-title").innerText()).replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)).match(/\d+/)![0]
    expect(Number(digits)).toBe(rows)
  })
}
test("AC-07 : le compteur n'affiche un nombre qu'une fois la zone de la carte connue, et il egale les lignes", async ({ page }) => {
  await page.addInitScript(() => {
    const bad: string[] = []
    ;(window as any).__bad = bad
    new MutationObserver(() => {
      const t = document.querySelector(".ag-zone-title")?.textContent ?? ""
      const m = t.match(/\d+/)
      const rows = document.querySelectorAll(".ag-row").length
      const map = (window as any).__map
      if (m && (!map || !map.isStyleLoaded() || Number(m[0]) !== rows)) bad.push(`${t} / ${rows} lignes`)
    }).observe(document, { subtree: true, childList: true, characterData: true })
  })
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => (window as any).__bad)).toEqual([])
})
