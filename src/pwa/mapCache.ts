/** Cache de la carte hors ligne (PWA). Reglage MAP_OFFLINE : ACTIVE le 8 dec sur ordre d'Ali (la carte doit s'ouvrir hors ligne).
 *  Le nom du cache est versionne par MAP_VERSION : a chaque nouveau fond de carte,
 *  incrementer MAP_VERSION, les anciens caches sont purges (purgeOutdatedMapCaches).
 *  L'archive garde son nom agadir.pmtiles ; la renommer changerait le chemin lu par la carte
 *  (a faire seulement au prochain changement de carte, voir ADR versioning de la carte). */
export const MAP_OFFLINE = true
export const MAP_VERSION = 1
export const MAP_ARCHIVE_PATH = "/agadir.pmtiles"

const CACHE_PREFIX = "agadir-map-v"

export function mapCacheName(version: number): string {
  return `${CACHE_PREFIX}${version}`
}

/** L'archive pmtiles, sur l'origine du site seulement : le SW ne gere rien d'autre. */
export function isMapArchiveRequest(url: URL, siteOrigin: string): boolean {
  return url.origin === siteOrigin && url.pathname === MAP_ARCHIVE_PATH
}

/** Anciens caches de carte a purger : meme prefixe, version differente. Jamais les autres caches. */
export function outdatedMapCaches(cacheNames: string[], currentVersion: number): string[] {
  const current = mapCacheName(currentVersion)
  return cacheNames.filter((name) => name.startsWith(CACHE_PREFIX) && name !== current)
}

/** Telechargement complet non Range de l'archive dans le cache (contexte SW). */
export async function downloadWholeMap(url: string = MAP_ARCHIVE_PATH): Promise<void> {
  const reponse = await fetch(url)
  if (!reponse.ok) throw new Error(`telechargement carte en echec : ${reponse.status}`)
  const cache = await caches.open(mapCacheName(MAP_VERSION))
  await cache.put(url, reponse)
}

/** Purge des anciens caches de carte (contexte SW). Renvoie les noms supprimes. */
export async function purgeOutdatedMapCaches(currentVersion: number = MAP_VERSION): Promise<string[]> {
  const noms = outdatedMapCaches(await caches.keys(), currentVersion)
  await Promise.all(noms.map((nom) => caches.delete(nom)))
  return noms
}
