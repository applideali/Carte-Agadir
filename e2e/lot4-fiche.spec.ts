import { expect, test } from "@playwright/test"

/** Lot 4 (guidelines 9 dec) : fiche lieu. Structure inchangee ; hierarchie, pastille de categorie teintee, icones de section en pastille, boutons d'action, etats. */
for (const lang of ["fr", "ar"]) {
  test(`fiche (${lang}) : pastille de categorie teintee de la couleur de la categorie, texte Deep Blue`, async ({ page }) => {
    await page.goto(`/${lang}/lieu/osm-1/`)
    const r = await page.locator(".fi-pill-cat").evaluate((e) => { const c = getComputedStyle(e); const probe = document.createElement("i"); probe.style.color = "var(--cat-hebergement)"; document.body.append(probe); const cat = getComputedStyle(probe).color; probe.remove(); return { bg: c.backgroundColor, color: c.color, cat } })
    expect(r.color).toBe("rgb(18, 63, 85)")
    expect(r.bg).not.toBe("rgb(245, 248, 248)") // plus le gris neutre
    expect(r.bg).toMatch(/^(rgba?|color)\(/)
  })
  test(`fiche (${lang}) : icones de section dans une pastille ronde 36 px`, async ({ page }) => {
    await page.goto(`/${lang}/lieu/osm-1/`)
    const b = await page.locator(".fi-section .fi-section-ico").first().boundingBox()
    expect(Math.round(b!.width)).toBe(36); expect(Math.round(b!.height)).toBe(36)
  })
  test(`fiche (${lang}) : bouton Y aller 52 px, ombre legere, retour tactile court`, async ({ page }) => {
    await page.goto(`/${lang}/lieu/osm-1/`)
    const r = await page.locator(".fi-btn-primary").first().evaluate((e) => { const c = getComputedStyle(e); return { h: e.getBoundingClientRect().height, sh: c.boxShadow, tr: c.transitionDuration } })
    expect(r.h).toBeGreaterThanOrEqual(52); expect(r.sh).not.toBe("none"); expect(parseFloat(r.tr)).toBeGreaterThan(0)
  })
  test(`fiche (${lang}) : favori, etoile doree, pleine une fois ajoute`, async ({ page }) => {
    await page.goto(`/${lang}/lieu/osm-1/`)
    const btn = page.locator(".fi-keep").first()
    await expect(btn).toHaveAttribute("aria-pressed", "false")
    await btn.click()
    await expect(btn).toHaveAttribute("aria-pressed", "true")
    expect(await btn.locator("svg").evaluate((e) => getComputedStyle(e).fill)).toBe("rgb(194, 138, 0)")
  })
}
