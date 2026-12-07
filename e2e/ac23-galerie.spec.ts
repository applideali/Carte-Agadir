import { expect, test } from "@playwright/test"

/**
 * AC-23 / F3.2 : galerie creditee. Limite honnete : osm-11 (lieu non surcharge par la demo) n a pas de photo
 * (0 photo dans Sanity au 7 dec 2026), donc le defilement et le plein ecran sont prouves en tests unitaires
 * (domain/gallery, lib/galleryView) et le rendu reel attendra les photos du client. Ce fichier prouve
 * que l'etat sans photo reste exactement celui du PRD ("Photo non communiquée", aucune galerie).
 */

test("AC-23 : sans photo, l'etat 'Photo non communiquée' reste affiche, aucune galerie vide", async ({ page }) => {
  await page.goto("/fr/lieu/osm-11/")
  await expect(page.getByText("Photo non communiquée")).toBeVisible()
  await expect(page.locator("[data-testid=gallery]")).toHaveCount(0)
  await expect(page.locator(".fi-credit")).toHaveCount(0)
})
