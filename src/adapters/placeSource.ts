import type { PlaceRepository } from "../usecases/ports"
import { jsonPlaceRepository } from "./jsonPlaces"
import { sanityPlaceRepository } from "./sanity/repository"
import { withDemoOverlay } from "./demoOverlay"

/** Point unique de composition : la source de lieux lue par les pages (ADR 2026-12-07-bascule-sanity).
    Sanity par defaut (decision d'Ali du 7 dec) ; PUBLIC_PLACE_SOURCE=file force le fichier local (developpement sans reseau). */
export const placeRepository: PlaceRepository = withDemoOverlay(
  import.meta.env.PUBLIC_PLACE_SOURCE === "file" ? jsonPlaceRepository : sanityPlaceRepository(),
)
