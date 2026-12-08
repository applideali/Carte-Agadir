/** Garde-fou du precache PWA : lit dist/sw.js apres build, echoue si le precache est vide,
 *  depasse le plafond, contient la carte, les glyphes, /q/, des .map ou des doublons. */
export const PRECACHE_CEILING_BYTES = 3 * 1024 * 1024

export function parsePrecacheUrls(swText) {
  const urls = []
  for (const m of swText.matchAll(/\burl["']?\s*:\s*[`"']([^`"']+)[`"']/g)) urls.push(m[1])
  return urls
}

const norm = (u) => u.replace(/^\/+/, "")

export function checkPrecache(urls, sizeOf) {
  const errors = []
  if (urls.length === 0) errors.push("precache vide : aucune entree injectee dans sw.js")
  const seen = new Set()
  for (const u of urls) {
    const n = norm(u)
    if (seen.has(n)) errors.push(`doublon dans le precache : ${n}`)
    seen.add(n)
    if (n.endsWith(".pmtiles")) errors.push(`archive de carte dans le precache : ${n}`)
    if (n.startsWith("q/")) errors.push(`lien court /q/ dans le precache : ${n}`)
    if (n.startsWith("map-assets/fonts/")) errors.push(`glyphes dans le precache : ${n}`)
    if (n.endsWith(".map")) errors.push(`source map dans le precache : ${n}`)
  }
  const totalBytes = [...seen].reduce((s, n) => s + sizeOf(n), 0)
  if (totalBytes > PRECACHE_CEILING_BYTES) errors.push(`precache ${totalBytes} octets au-dessus du plafond ${PRECACHE_CEILING_BYTES}`)
  return { errors, count: urls.length, totalBytes }
}
