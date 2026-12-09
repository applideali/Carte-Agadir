import { expect, test } from "@playwright/test"

/** Lot 7 (Atlantic Modern + maquettes boutons validees par Ali) : pastilles filtres, pastille fiche, Y aller, Partager. Typographie non touchee. */
const INK: Record<string, string> = { hebergement: "rgb(143, 58, 109)", plages: "rgb(6, 112, 143)" }
const COL: Record<string, string> = { hebergement: "rgb(179, 75, 137)", plages: "rgb(7, 155, 196)" }
for (const lang of ["fr", "ar"]) {
  test(`pastilles filtres (${lang}) : pill blanc 44 px, disque teinte, picto encre, libelle Navy 700 ; actif = fond teinte + disque plein + picto blanc`, async ({ page }) => {
    await page.goto(`/${lang}/`)
    await page.waitForSelector(".ag-chip")
    const chip = page.locator(".ag-chip").first()
    const q = (el: any) => el.evaluate((e: HTMLElement) => {
      const c = getComputedStyle(e), dot = e.querySelector(".ag-dot") as HTMLElement, ico = dot.querySelector("svg") as SVGElement, lab = e.querySelector("span:not(.ag-dot)") as HTMLElement
      return { bg: c.backgroundColor, h: e.getBoundingClientRect().height, dot: getComputedStyle(dot).backgroundColor, ico: getComputedStyle(ico).color, lab: getComputedStyle(lab).color, w: getComputedStyle(lab).fontWeight }
    })
    const a = await q(chip)
    expect(a.bg).toBe("rgb(255, 255, 255)"); expect(a.h).toBeGreaterThanOrEqual(44)
    expect(a.dot).not.toBe(COL.hebergement); expect(a.dot).not.toBe("rgba(0, 0, 0, 0)")
    expect(a.ico).toBe(INK.hebergement); expect(a.lab).toBe("rgb(18, 43, 58)"); expect(Number(a.w)).toBeGreaterThanOrEqual(700)
    await chip.click(); await page.waitForTimeout(400)
    const b = await q(page.locator(".ag-chip").first())
    expect(b.bg).not.toBe("rgb(255, 255, 255)"); expect(b.dot).toBe(COL.hebergement); expect(b.ico).toBe("rgb(255, 255, 255)")
  })
  test(`fiche (${lang}) : Y aller bleu Google 52 px rayon 14 ombre bleue ; Partager contour Navy 2 px fond blanc ; pastille = style des filtres`, async ({ page }) => {
    await page.goto(`/${lang}/lieu/osm-10/`)
    const go = await page.locator(".fi-btn-primary").first().evaluate((e) => { const c = getComputedStyle(e); return { bg: c.backgroundColor, h: e.getBoundingClientRect().height, r: c.borderTopLeftRadius, sh: c.boxShadow } })
    expect(go.bg).toBe("rgb(66, 133, 244)"); expect(go.h).toBeGreaterThanOrEqual(52); expect(go.r).toBe("14px"); expect(go.sh).toContain("66, 133, 244")
    const sh = await page.locator(".fi-btn-outline").first().evaluate((e) => { const c = getComputedStyle(e); return { bg: c.backgroundColor, bw: c.borderTopWidth, bc: c.borderTopColor, col: c.color } })
    expect(sh.bg).toBe("rgb(255, 255, 255)"); expect(sh.bw).toBe("2px"); expect(sh.bc).toBe("rgb(18, 43, 58)"); expect(sh.col).toBe("rgb(18, 43, 58)")
    const pill = await page.locator(".fi-pill-cat").evaluate((e) => { const c = getComputedStyle(e), d = e.querySelector(".ag-dot") as HTMLElement; return { bg: c.backgroundColor, dot: d ? getComputedStyle(d).backgroundColor : "", ico: d ? getComputedStyle(d.querySelector("svg")!).color : "", col: c.color } })
    expect(pill.bg).toBe("rgb(255, 255, 255)"); expect(pill.dot).not.toBe(""); expect(pill.col).toBe("rgb(18, 43, 58)")
  })
}
