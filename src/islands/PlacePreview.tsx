import type { MapLabels, MapPlace } from "../lib/mapContract"
import PlaceName from "./PlaceName"
import PlaceThumb from "./PlaceThumb"

/** Apercu du lieu touche (T3) : presentatif, tout vient des props. */
export default function PlacePreview({ place, categoryName, labels }: { place: MapPlace; categoryName?: string; labels: MapLabels }) {
  return (
    <div className="ag-preview">
      <div className="flex gap-3">
        <PlaceThumb url={place.photoUrl} label={labels.photoMissing} />
        <div className="min-w-0 flex-1">
          <h2 className="ag-preview-name"><PlaceName name={place.name} latin={place.nameLatin} latinLang={labels.latinLang} /></h2>
          <p className="ag-preview-cat"><span className="ag-dot" style={{ background: `var(--cat-${place.category})` }} />{categoryName}</p>
          {place.line ? <p className="ag-preview-line">{place.line}</p> : null}
        </div>
      </div>
      <a className="ag-cta" href={place.href}>{labels.seeFiche}</a>
    </div>
  )
}
