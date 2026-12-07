import { expect, test } from "@playwright/test"

for (const [l, w] of [["fr", 390], ["fr", 360], ["de", 360], ["ru", 360], ["pl", 360], ["ar", 360], ["en", 360]] as const) {
  test(`AC-06 : le texte d'aide de la recherche tient en entier (2 lignes au plus, rien de coupe), ${l} a ${w} px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 740 })
    await page.goto(`/${l}/`)
    // hauteur reelle du texte sans la coupe a 2 lignes : doit tenir en 2 lignes au plus
    const lines = await page.locator(".ag-search-hint").evaluate((el: HTMLElement) => {
      el.style.webkitLineClamp = "unset"; el.style.display = "block"; el.style.overflow = "visible"
      return el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)
    })
    expect(lines).toBeLessThanOrEqual(2.05)
  })
}

test("accessibilite : cibles tactiles d'au moins 44 px sur la carte (boutons, pastilles, onglets)", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.waitForTimeout(1000)
  const small = await page.evaluate(() => {
    const sel = ".ag-top button, .ag-chip, .ag-nav a, .ag-locate, .ag-listbtn, .ag-row-link, .ag-row-heart"
    return [...document.querySelectorAll<HTMLElement>(sel)].map((e) => ({ c: e.className, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })).filter((r) => r.w > 0 && (r.w < 44 || r.h < 44))
  })
  expect(small).toEqual([])
})
test("accessibilite : ordre de tabulation, recherche puis langue puis pastilles puis liste", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  const seen: string[] = []
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab")
    seen.push(await page.evaluate(() => { const a = document.activeElement as HTMLElement; return a.className.split(" ")[0] || a.tagName }))
  }
  expect(seen[0]).toBe("ag-search-input")
  expect(seen[1]).toBe("ag-lang")
  expect(seen[2]).toBe("ag-chip")
})

/** U-17 : cibles tactiles 44 px etendues aux ecrans Favoris, Plus et au panneau Recents. */
test("U-17 : cibles tactiles d'au moins 44 px sur Favoris et Plus", async ({ page }) => {
  await page.goto("/fr/lieu/osm-10/")
  await page.waitForTimeout(1000)
  await page.getByRole("button", { name: "Garder" }).first().tap()
  await page.waitForTimeout(400)
  for (const [url, sel] of [["/fr/favoris/", ".fav-map, .ag-nav a, .fav-row a, .fav-row button"], ["/fr/plus/", ".pl-clear, .ag-nav a, .ag-langlist a"]] as const) {
    await page.goto(url)
    await page.waitForTimeout(1200)
    const small = await page.evaluate((s) => [...document.querySelectorAll<HTMLElement>(s)].map((e) => ({ c: e.className, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })).filter((r) => r.w > 0 && (r.w < 44 || r.h < 44)), sel)
    expect(small, url).toEqual([])
  }
})

test("U-17 : cibles tactiles d'au moins 44 px dans le panneau Recents", async ({ page }) => {
  await page.goto("/fr/")
  await page.evaluate(() => localStorage.setItem("agadir.recherches.v1", JSON.stringify([{ kind: "place", id: "osm-10", label: "Agadir Marina" }])))
  await page.reload()
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.locator(".ag-search-input").tap()
  await page.waitForTimeout(600)
  const small = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".ag-suggest-item")].map((e) => ({ c: e.className, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })).filter((r) => r.w > 0 && (r.w < 44 || r.h < 44)))
  expect(small).toEqual([])
})

/** U-07 : sur Plus, le texte de l'etat vide Favoris part du meme bord que le titre de section au-dessus. */
test("U-07 : sur Plus, l'etat vide Favoris aligne sur le titre de section, fr et ar", async ({ page }) => {
  for (const l of ["fr", "ar"] as const) {
    await page.goto(`/${l}/plus/`)
    await expect(page.locator(".pl-clear-empty")).toBeVisible()
    const h2 = await page.locator(".pl h2").last().evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return { x: b.x, right: b.x + b.width } })
    const empty = await page.locator(".pl-clear-empty").evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return { x: b.x, right: b.x + b.width } })
    if (l === "ar") expect(Math.abs(h2.right - empty.right)).toBeLessThanOrEqual(1)
    else expect(Math.abs(h2.x - empty.x)).toBeLessThanOrEqual(1)
  }
})
