/** Bornes des caches d'execution du SW (aucun cache ne grossit sans limite). */
export const CACHE_POLICY = {
  pages: { cacheName: "pages-v1", maxEntries: 50, maxAgeSeconds: 30 * 24 * 3600 },
  glyphes: { cacheName: "glyphes-v1", maxEntries: 60 },
  photos: { cacheName: "photos-sanity-v1", maxEntries: 60, maxAgeSeconds: 30 * 24 * 3600, purgeOnQuotaError: true },
  polices: { cacheName: "polices-v1", maxEntries: 10 },
} as const
