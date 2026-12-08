import { SANITY_CONFIG, type SanityConfig } from "./config"

// La carte Agadir ne lit que la zone agadir et les lieux positionnes (decisions Ali/Hicham 7 dec) ; email volontairement hors projection (stocke, jamais transmis).
const GROQ = `*[_type == "place" && zone == "agadir" && defined(location)] | order(id asc){_id,_type,id,category,zone,name,area,location,status,stars,priceFrom,hours,price,visitDuration,accessibility,howToGet,description,tags,services,capacity,cuisine,address,phone,website,photos,model3d,verifiedAt,example,mockData,source,sourceUrl,licence,extractionDate}`

/** api.sanity.io (pas le CDN) : le build lit toujours la donnee publiee la plus fraiche. */
export function queryUrl(cfg: SanityConfig = SANITY_CONFIG): string {
  return `https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/query/${cfg.dataset}?query=${encodeURIComponent(GROQ)}`
}
