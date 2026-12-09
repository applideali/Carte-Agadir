/** Service worker de la carte (PWA, strategie buildSW).
 *  Regles : origine du site seulement, jamais de route sur /q/ (liens courts),
 *  precache restreint (globs dans astro.config.mjs), aucun rechargement force. */
import { clientsClaim } from "workbox-core"
import { ExpirationPlugin } from "workbox-expiration"
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching"
import { RangeRequestsPlugin } from "workbox-range-requests"
import { NavigationRoute, registerRoute } from "workbox-routing"
import { CacheFirst, NetworkFirst } from "workbox-strategies"
import { langHomePath } from "./langFallback"
import { CACHE_POLICY } from "./cachePolicy"
import { MAP_ARCHIVE_PATH, MAP_OFFLINE, MAP_VERSION, downloadWholeMap, isMapArchiveRequest, mapCacheName, purgeOutdatedMapCaches } from "./mapCache"

/** Portee minimale du worker (la lib "webworker" entre en conflit avec "dom" dans ce projet). */
interface WorkerScope {
  __WB_MANIFEST: Array<string | { url: string; revision: string | null }>
  location: Location
  skipWaiting(): Promise<void>
  addEventListener(type: "install" | "activate", listener: (event: { waitUntil(p: Promise<unknown>): void }) => void): void
}
declare let self: WorkerScope

cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener("install", () => self.skipWaiting())
// clientsClaim() pose lui-meme son ecouteur "activate" : il doit etre appele au niveau racine.
clientsClaim()

/** Pages : reseau d'abord avec delai court ; en echec, la page demandee en cache,
 *  sinon la page d'accueil de sa langue en cache. /q/ exclu : les liens courts
 *  doivent toujours passer par le reseau (redirection gerable cote serveur). */
const pages = new NetworkFirst({
  cacheName: CACHE_POLICY.pages.cacheName,
  networkTimeoutSeconds: 3,
  plugins: [
    new ExpirationPlugin({ maxEntries: CACHE_POLICY.pages.maxEntries, maxAgeSeconds: CACHE_POLICY.pages.maxAgeSeconds }),
    {
      handlerDidError: async ({ request }) => {
        const accueil = langHomePath(new URL(request.url).pathname)
        if (!accueil) return Response.error()
        // page jamais visitee : page de repli hors ligne (precachee) de la langue, sinon l'accueil
        const repli = accueil + "hors-ligne"
        return (await matchPrecache(repli)) ?? (await caches.match(accueil)) ?? Response.error()
      },
    },
  ],
})
registerRoute(new NavigationRoute(pages, { denylist: [/^\/q\//] }))

/** Glyphes de la carte : a la demande, cache d'abord, 60 entrees au plus. */
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.startsWith("/map-assets/fonts/"),
  new CacheFirst({ cacheName: CACHE_POLICY.glyphes.cacheName, plugins: [new ExpirationPlugin({ maxEntries: CACHE_POLICY.glyphes.maxEntries })] })
)

/** Polices woff2 de /_astro/ (arabe, tifinagh) : a la demande, pas au precache. */
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.startsWith("/_astro/") && url.pathname.endsWith(".woff2"),
  new CacheFirst({ cacheName: CACHE_POLICY.polices.cacheName, plugins: [new ExpirationPlugin({ maxEntries: CACHE_POLICY.polices.maxEntries })] })
)

/** Carte hors ligne : desactive par defaut (MAP_OFFLINE). Quand actif : archive
 *  pmtiles en cache d'abord avec prise en charge des requetes Range (206). */
if (MAP_OFFLINE) {
  registerRoute(
    ({ url }) => isMapArchiveRequest(url, self.location.origin),
    new CacheFirst({ cacheName: mapCacheName(MAP_VERSION), plugins: [new RangeRequestsPlugin()] })
  )
  self.addEventListener("activate", (event) => {
    // purge des anciennes versions, puis telechargement complet (200) de l'archive si absente ; un echec reseau ne bloque pas l'activation
    event.waitUntil((async () => {
      await purgeOutdatedMapCaches()
      const cache = await caches.open(mapCacheName(MAP_VERSION))
      if (!(await cache.match(MAP_ARCHIVE_PATH))) await downloadWholeMap().catch(() => {})
    })())
  })
}

/** Photos des fiches (assets Sanity, cdn.sanity.io) : a la demande, cache d'abord, 60 entrees au plus.
 *  Origine croisee sans CORS : la reponse est opaque (statut 0), acceptee ici ; une photo jamais ouverte en ligne n'est pas disponible hors ligne. */
registerRoute(
  ({ url, request }) => url.hostname === "cdn.sanity.io" && request.destination === "image",
  new CacheFirst({
    cacheName: CACHE_POLICY.photos.cacheName,
    plugins: [
      { cacheWillUpdate: async ({ response }) => (response.status === 0 || response.status === 200 ? response : null) },
      new ExpirationPlugin({ maxEntries: CACHE_POLICY.photos.maxEntries, maxAgeSeconds: CACHE_POLICY.photos.maxAgeSeconds, purgeOnQuotaError: CACHE_POLICY.photos.purgeOnQuotaError }),
    ],
  })
)
