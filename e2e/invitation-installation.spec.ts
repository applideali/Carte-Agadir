import { test, expect, type Page } from "@playwright/test"

/** ADR 2026-12-09-splash-et-invitation-installation : bandeau a la 2e visite, apres 30 s, refus respectes, fr + ar, Android + iOS. */
const KEY = "agadir.install.v1"
const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"

async function open(page: Page, lang: string, visits: number, android = true) {
  await page.clock.install()
  await page.goto(`/${lang}/`)
  await page.evaluate(([k, v]) => { localStorage.setItem(k as string, JSON.stringify({ visits: v })); sessionStorage.clear() }, [KEY, visits - 1] as const)
  await page.reload()
  await page.waitForFunction(() => (window as unknown as { __map?: { loaded: () => boolean } }).__map?.loaded(), null, { timeout: 30_000 })
  if (android) await page.evaluate(() => { const e = new Event("beforeinstallprompt", { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }; e.prompt = async () => { (window as unknown as { __prompted: boolean }).__prompted = true }; e.userChoice = Promise.resolve({ outcome: "accepted" }); window.dispatchEvent(e) })
}
const banner = (page: Page) => page.locator(".ag-invite")

test.describe.configure({ timeout: 40_000 })
test.describe("Android (evenement beforeinstallprompt)", () => {
  test("1re visite : jamais de bandeau, meme apres 30 s", async ({ page }) => {
    await open(page, "fr", 1)
    await page.clock.fastForward(31_000)
    await expect(banner(page)).toHaveCount(0)
  })
  test("2e visite : rien avant 30 s, bandeau apres, texte fr, Installer appelle le prompt natif", async ({ page }) => {
    await open(page, "fr", 2)
    await page.clock.fastForward(15_000)
    await expect(banner(page)).toHaveCount(0)
    await page.clock.fastForward(20_000)
    await expect(banner(page)).toBeVisible()
    await expect(banner(page)).toContainText("Installer Carte Agadir")
    await expect(banner(page)).toContainText("Plus rapide, même hors connexion.")
    const h = await banner(page).locator("button").evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().height))
    expect(Math.min(...h)).toBeGreaterThanOrEqual(44)
    await banner(page).getByRole("button", { name: "Installer" }).click()
    await expect(banner(page)).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { __prompted?: boolean }).__prompted)).toBe(true)
    expect(JSON.parse((await page.evaluate((k) => localStorage.getItem(k), KEY))!).done).toBe(true)
  })
  test("Plus tard : masque, memorise, pas re-propose a la visite suivante", async ({ page }) => {
    await open(page, "fr", 2)
    await page.clock.fastForward(31_000)
    await banner(page).getByRole("button", { name: "Plus tard" }).click()
    await expect(banner(page)).toHaveCount(0)
    expect(JSON.parse((await page.evaluate((k) => localStorage.getItem(k), KEY))!).laterAt).toBeGreaterThan(0)
    await page.evaluate(() => sessionStorage.clear()); await page.reload()
    await page.evaluate(() => window.dispatchEvent(Object.assign(new Event("beforeinstallprompt", { cancelable: true }), { prompt: async () => {}, userChoice: Promise.resolve({ outcome: "dismissed" }) })))
    await page.clock.fastForward(31_000)
    await expect(banner(page)).toHaveCount(0)
  })
  test("croix : jamais plus", async ({ page }) => {
    await open(page, "fr", 2)
    await page.clock.fastForward(31_000)
    await banner(page).getByRole("button", { name: "Ne plus afficher" }).click()
    expect(JSON.parse((await page.evaluate((k) => localStorage.getItem(k), KEY))!).never).toBe(true)
  })
  test("arabe : RTL, textes de la maquette", async ({ page }) => {
    await open(page, "ar", 2)
    await page.clock.fastForward(31_000)
    await expect(banner(page)).toHaveAttribute("dir", "rtl")
    await expect(banner(page)).toContainText("ثبّت خريطة أكادير")
    await expect(banner(page).getByRole("button", { name: "تثبيت" })).toBeVisible()
  })
  test("langue sans traduction (en) : pas de bandeau", async ({ page }) => {
    await open(page, "en", 2)
    await page.clock.fastForward(31_000)
    await expect(banner(page)).toHaveCount(0)
  })
})

test.describe("iOS Safari (instructions, pas d'evenement)", () => {
  test.use({ userAgent: IOS })
  test("2e visite, apres 30 s : instructions fr et J'ai compris", async ({ page }) => {
    await open(page, "fr", 2, false)
    await page.clock.fastForward(31_000)
    await expect(banner(page)).toContainText("1. Touchez Partager dans Safari")
    await expect(banner(page)).toContainText("2. Puis « Sur l'écran d'accueil »")
    await banner(page).getByRole("button", { name: "J'ai compris" }).click()
    await expect(banner(page)).toHaveCount(0)
  })
  test("arabe : instructions RTL", async ({ page }) => {
    await open(page, "ar", 2, false)
    await page.clock.fastForward(31_000)
    await expect(banner(page)).toHaveAttribute("dir", "rtl")
    await expect(banner(page)).toContainText("فهمت")
  })
})

test("voile de lancement : absent hors mode installe (navigateur)", async ({ page }) => {
  await page.goto("/fr/")
  await expect(page.locator("#ag-splash")).toHaveCount(0)
})

/** Grey (9 dec.) : le bandeau ne recouvre ni Me localiser ni Legende. */
async function overlaps(page: Page) {
  return page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect()
    const i = (a: DOMRect, b: DOMRect) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
    const inv = r(".ag-invite")
    return { locate: i(inv, r(".ag-locate")), legend: i(inv, r(".ag-legend")), attrib: i(inv, r(".ag-attrib")) }
  })
}
for (const lang of ["fr", "ar"]) {
  test(`${lang} Android : le bandeau ne recouvre ni Me localiser ni Legende`, async ({ page }) => {
    await open(page, lang, 2)
    await page.clock.fastForward(31_000)
    await expect(banner(page)).toBeVisible()
    expect(await overlaps(page)).toEqual({ locate: 0, legend: 0, attrib: 0 })
  })
}
test.describe("iOS non-recouvrement", () => {
  test.use({ userAgent: IOS })
  for (const lang of ["fr", "ar"]) {
    test(`${lang} iOS : pas de recouvrement`, async ({ page }) => {
      await open(page, lang, 2, false)
      await page.clock.fastForward(31_000)
      await expect(banner(page)).toBeVisible()
      expect(await overlaps(page)).toEqual({ locate: 0, legend: 0, attrib: 0 })
    })
  }
})
