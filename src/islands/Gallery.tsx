import { useRef, useState } from "react"
import { X, ZoomIn, ZoomOut } from "lucide-react"
import { clampZoom, slideIndex } from "../lib/galleryView"

/**
 * F3.2 / AC-23 : galerie creditee (forme validee par Ali le 7 dec) : image large a faire defiler au doigt,
 * compteur "k/N" + credit sur chaque photo, plein ecran au toucher avec zoom. Premiere image chargee avec
 * la page, les autres a la demande (lazy). Sans photo : la page garde l'etat "Photo non communiquée".
 */
export interface GalleryPhoto {
  url: string
  /** version plein ecran (1600 px) */
  fullUrl?: string
  /** credit deja traduit ("Photo : auteur, licence" ou "Credit a renseigner") : une chaine, jamais une fonction (props d'ilot serialisees) */
  label: string
}

export default function Gallery(props: { photos: GalleryPhoto[]; closeLabel: string; zoomInLabel: string; zoomOutLabel: string }) {
  const [index, setIndex] = useState(0)
  const [full, setFull] = useState(false)
  const [zoom, setZoom] = useState(1)
  const strip = useRef<HTMLDivElement>(null)
  const cur = props.photos[index]

  const onScroll = () => {
    const el = strip.current
    if (!el) return
    const i = slideIndex(el.scrollLeft, el.clientWidth)
    if (i !== index) setIndex(i)
  }
  const openFull = () => {
    setZoom(1)
    setFull(true)
  }
  return (
    <>
      <div className="gal-strip" ref={strip} onScroll={onScroll} data-testid="gallery">
        {props.photos.map((p, i) => (
          <button key={p.url} type="button" className="gal-slide" aria-label={`${i + 1}/${props.photos.length}`} onClick={openFull}>
            <img src={p.url} alt="" loading={i === 0 ? "eager" : "lazy"} />
          </button>
        ))}
      </div>
      <p className="fi-credit">
        <span dir="ltr">{index + 1}/{props.photos.length}</span> · {cur.label}
      </p>
      {full && (
        <div className="gal-full" role="dialog" aria-modal="true" onClick={() => setFull(false)}>
          <img src={cur.fullUrl ?? cur.url} alt="" style={{ transform: `scale(${zoom})` }} onClick={(e) => e.stopPropagation()} />
          <div className="gal-full-bar" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label={props.zoomOutLabel} onClick={() => setZoom((z) => clampZoom(z - 0.5))}><ZoomOut size={22} aria-hidden="true" /></button>
            <span dir="ltr">{index + 1}/{props.photos.length} · {cur.label}</span>
            <button type="button" aria-label={props.zoomInLabel} onClick={() => setZoom((z) => clampZoom(z + 0.5))}><ZoomIn size={22} aria-hidden="true" /></button>
            <button type="button" aria-label={props.closeLabel} onClick={() => setFull(false)}><X size={22} aria-hidden="true" /></button>
          </div>
        </div>
      )}
    </>
  )
}
