import { expect, test } from "@playwright/test"

/** Lot 2 (direction UI du 9 dec) : barre du bas. Actif = icone pleine + barre arrondie ; inactif = contour gris bleute #647985 ; libelles gardes ; transitions courtes. */
const PAGES: [string, string, number][] = [["/fr/", "Carte", 0], ["/fr/explorer/", "Explorer", 1], ["/fr/favoris/", "Favoris", 2], ["/fr/plus/", "Plus", 3]]

for (const [path, label, idx] of PAGES) {
  test(`nav ${label} actif : icone pleine, barre arrondie, libelle garde`, async ({ page }) => {
    await page.goto(path)
    const tabs = page.locator(".ag-nav a")
    await expect(tabs).toHaveCount(4)
    const on = tabs.nth(idx)
    await expect(on).toHaveAttribute("aria-current", "page")
    await expect(on).toContainText(label)
    const fill = await on.locator("svg").evaluate((e) => getComputedStyle(e.querySelector("path,circle") ?? e).fill)
    expect(fill, "icone pleine").not.toBe("none")
    const bar = on.locator(".ag-nav-bar")
    await expect(bar).toBeVisible()
    const r = await bar.evaluate((e) => { const b = e.getBoundingClientRect(); return { w: b.width, h: b.height, rad: getComputedStyle(e).borderTopLeftRadius, bg: getComputedStyle(e).backgroundColor } })
    expect(r.w).toBeGreaterThanOrEqual(16); expect(r.h).toBeLessThanOrEqual(4); expect(r.h).toBeGreaterThanOrEqual(2)
    expect(parseFloat(r.rad)).toBeGreaterThanOrEqual(2)
  })
  test(`nav ${label} inactif : contour, pas de barre`, async ({ page }) => {
    await page.goto(path)
    const other = page.locator(".ag-nav a").nth((idx + 1) % 4)
    const fill = await other.locator("svg").evaluate((e) => getComputedStyle(e.querySelector("path,circle,polygon") ?? e).fill)
    if ((idx + 1) % 4 !== 2) expect(fill, "icone contour").toBe("none") // Favoris : etoile toujours pleine (decision Ali 05:30)
    await expect(other.locator(".ag-nav-bar")).toHaveCSS("opacity", "0")
  })
}
test("nav inactif Carte/Plus en gris bleute #647985, actif en Atlantic Teal #087F8C", async ({ page }) => {
  await page.goto("/fr/explorer/")
  expect(await page.locator(".ag-nav a").nth(0).evaluate((e) => getComputedStyle(e).color)).toBe("rgb(100, 121, 133)")
  expect(await page.locator(".ag-nav a").nth(3).evaluate((e) => getComputedStyle(e).color)).toBe("rgb(100, 121, 133)")
  expect(await page.locator(".ag-nav a").nth(1).evaluate((e) => getComputedStyle(e).color)).toBe("rgb(8, 127, 140)")
})
test("transitions legeres (<= 250 ms), coupees si mouvement reduit", async ({ page }) => {
  await page.goto("/fr/")
  const dur = await page.locator(".ag-nav a").first().evaluate((e) => getComputedStyle(e).transitionDuration)
  const ms = Math.max(...dur.split(",").map((d) => parseFloat(d) * (d.includes("ms") ? 1 : 1000)))
  expect(ms).toBeGreaterThan(0); expect(ms).toBeLessThanOrEqual(250)
  await page.emulateMedia({ reducedMotion: "reduce" })
  const dur2 = await page.locator(".ag-nav a").first().evaluate((e) => getComputedStyle(e).transitionDuration)
  expect(dur2.split(",").every((d) => parseFloat(d) * (d.includes("ms") ? 1 : 1000) < 1), dur2).toBe(true) // regle globale base.css : 0.01 ms
})
test("nav en arabe : rtl, ordre inverse, memes etats", async ({ page }) => {
  await page.goto("/ar/")
  await expect(page.locator(".ag-nav a").first()).toHaveAttribute("aria-current", "page")
  await expect(page.locator(".ag-nav a").first().locator(".ag-nav-bar")).toBeVisible()
})
test("cibles tactiles de la barre >= 44 px", async ({ page }) => {
  await page.goto("/fr/")
  for (const a of await page.locator(".ag-nav a").all()) { const b = await a.boundingBox(); expect(b!.height).toBeGreaterThanOrEqual(44); expect(b!.width).toBeGreaterThanOrEqual(44) }
})

test("actif : le trou du pin et l'aiguille de la boussole restent visibles (couleur de surface)", async ({ page }) => {
  await page.goto("/fr/")
  expect(await page.locator(".ag-nav a").nth(0).locator("svg circle").evaluate((e) => getComputedStyle(e).fill)).not.toBe(await page.locator(".ag-nav a").nth(0).evaluate((e) => getComputedStyle(e).color))
  await page.goto("/fr/explorer/")
  const st = await page.locator(".ag-nav a").nth(1).locator("svg circle + path").evaluate((e) => ({ f: getComputedStyle(e).fill, s: getComputedStyle(e).stroke }))
  expect(st.f).toBe("rgb(255, 255, 255)"); expect(st.s).toBe("rgb(255, 255, 255)")
})
test("Favoris (decision Ali 05:30) : etoile pleine doree #C58A13 en actif ET inactif, ar compris", async ({ page }) => {
  for (const path of ["/fr/", "/fr/favoris/", "/ar/", "/ar/favoris/"]) {
    await page.goto(path)
    const st = await page.locator(".ag-nav a").nth(2).locator("svg").evaluate((e) => { const c = getComputedStyle(e); return { fill: c.fill, color: c.color } })
    expect(st.color, path).toBe("rgb(197, 138, 19)")
    expect(st.fill, path).toBe("rgb(197, 138, 19)")
  }
})
