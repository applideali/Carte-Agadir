import type { PlaceRepository } from "../../usecases/ports"
import { SANITY_CONFIG, type SanityConfig } from "./config"
import { queryUrl } from "./query"
import { parseDocs } from "./parse"

export type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>

/** Adaptateur Sanity derriere PlaceRepository. Lecture publique au build ; toute panne ou quota = erreur nette, jamais une liste vide. */
export function sanityPlaceRepository(cfg: SanityConfig = SANITY_CONFIG, fetchFn?: FetchLike): PlaceRepository {
  const f: FetchLike = fetchFn ?? ((url) => fetch(url) as Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>)
  return {
    async all() {
      let res
      try {
        res = await f(queryUrl(cfg))
      } catch (e) {
        throw new Error(`Sanity injoignable : ${(e as Error).message}`)
      }
      if (!res.ok) throw new Error(`Sanity : erreur HTTP ${res.status}${res.status === 402 ? " (quota du plan atteint)" : ""}`)
      return parseDocs(await res.json())
    },
  }
}
