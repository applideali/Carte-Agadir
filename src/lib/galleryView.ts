/** AC-23 : logique pure de la galerie (ilot Gallery), testee sans navigateur. */

/** Diapo visible dans la bande defilante : position de defilement arrondie a la largeur d'une diapo. */
export function slideIndex(scrollLeft: number, width: number): number {
  if (width <= 0) return 0
  return Math.round(scrollLeft / width)
}

/** Zoom du plein ecran borne : entre 1 (taille d'origine) et 4. */
export function clampZoom(z: number): number {
  return Math.min(4, Math.max(1, z))
}
