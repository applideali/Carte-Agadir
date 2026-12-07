import demo from "../../data/demo-fiches.json"
import type { Localized, Place } from "../domain/types"
import type { PlaceRepository } from "../usecases/ports"

type Patch = Partial<Pick<Place, "phone" | "website" | "hours" | "address" | "accessibility" | "photos" | "description">> & { tags?: Localized[] }

/** Branche demo/video : applique des champs sources (data/demo-fiches.json) sur 4 lieux, avec la mention "Donnee de demo". */
export function withDemoOverlay(base: PlaceRepository): PlaceRepository {
  const patches = demo.places as Record<string, Patch>
  return {
    async all() {
      return (await base.all()).map((p) => {
        const patch = patches[p.id]
        if (!patch) return p
        return { ...p, ...patch, tags: [demo.demoTag as Localized, ...(patch.photos?.length ? [(demo as { demoPhotoTag: Localized }).demoPhotoTag] : []), ...(patch.tags ?? []), ...(p.tags ?? [])] }
      })
    },
  }
}
