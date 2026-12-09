import { expect, test } from "@playwright/test"

const size = (n: number) => (n >= 200 ? 60 : n >= 50 ? 54 : n >= 10 ? 48 : 44)

for (const lang of ["fr", "ar"]) {
  test(`lot 3 : clusters Atlantic Blue, chiffres et contour blancs, ombre, taille selon le nombre (${lang})`, async ({ page }) => {
    await page.goto(`/${lang}/`)
    await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
    await page.evaluate(() => (window as any).__map.jumpTo({ zoom: 10 }))
    await page.waitForSelector(".ag-cluster", { timeout: 20_000 })
    const cl = await page.$$eval(".ag-cluster", (els) => els.map((e) => { const c = getComputedStyle(e as HTMLElement); return { n: Number(e.textContent), w: (e as HTMLElement).getBoundingClientRect().width, bg: c.backgroundColor, color: c.color, bd: c.borderTopColor, sh: c.boxShadow } }))
    expect(cl.length).toBeGreaterThan(0)
    for (const c of cl) {
      expect(c.bg).toBe("rgb(8, 127, 156)"); expect(c.color).toBe("rgb(255, 255, 255)"); expect(c.bd).toBe("rgb(255, 255, 255)")
      expect(c.sh).not.toBe("none"); expect(Math.round(c.w)).toBe(size(c.n))
    }
  })
}
