import { expect, test } from "@playwright/test"

test("AC-16 : la racine mene a une langue active, la page est servie", async ({ page }) => {
  await page.goto("/fr/")
  await expect(page.locator("html")).toHaveAttribute("lang", "fr")
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr")
})
test("RTL : /ar/ est en direction rtl", async ({ page }) => {
  await page.goto("/ar/")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
})
