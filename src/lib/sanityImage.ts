/** Taille + format negocie (avif/webp selon Accept) pour les images cdn.sanity.io seulement ; autres hotes inchanges. */
export function sanityImageUrl(url: string, width: number): string {
  let u: URL
  try { u = new URL(url) } catch { return url }
  if (u.hostname !== "cdn.sanity.io" || u.search) return url
  return `${url}?w=${width}&auto=format`
}
