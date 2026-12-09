import { sanityImageUrl } from "./sanityImage"
import { t } from "../i18n"
import type { Lang, Photo } from "../domain/types"

/**
 * Props de l'ilot Gallery : DONNEES SEULEMENT. Astro serialise les props d'un ilot client en JSON ;
 * une fonction (ancien creditLabel) disparait a l'hydratation et la galerie plantait des qu'une photo existait.
 */
export interface GalleryIslandProps {
  photos: { url: string; fullUrl: string; label: string }[]
  closeLabel: string
  zoomInLabel: string
  zoomOutLabel: string
}

export function galleryIslandProps(photos: readonly Photo[], lang: Lang): GalleryIslandProps {
  return {
    photos: photos.map((g) => ({ url: sanityImageUrl(g.url as string, 800), fullUrl: sanityImageUrl(g.url as string, 1600), label: g.credit ? t(lang, "photoCredit", { credit: g.credit }) : t(lang, "creditMissing") })),
    closeLabel: t(lang, "close"),
    zoomInLabel: t(lang, "zoomIn"),
    zoomOutLabel: t(lang, "zoomOut"),
  }
}
