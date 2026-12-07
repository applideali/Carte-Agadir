import type { Photo } from "./types"

/**
 * F3.2 / AC-23 : la galerie ne montre que des photos avec une URL, plafond 6 par fiche.
 * Le plafond est la proposition du PM du 7 dec (le PRD ne fixe aucun nombre), validee par Ali (voice 08:46 UTC).
 */
export const GALLERY_MAX = 6

export function galleryPhotos(photos: readonly Photo[]): Photo[] {
  return photos.filter((p) => p.url && p.url.trim()).slice(0, GALLERY_MAX)
}
