import { useStore } from "@nanostores/react"
import { useEffect } from "react"
import { $favorites, hydrateFavorites } from "../state/favorites"
import { CategoryDot } from "./categoryIcons"

/**
 * Ecran Favoris (G1, F4.1/AC-14) : la liste des lieux gardes sur l'appareil, sans compte.
 * La liste est lue apres le montage (stockage local), le titre compte les favoris.
 */
export interface FavoriteRow {
  id: string
  name: string
  cat: string
  catId: string
  catIcon: string
  href: string
}

export default function FavoritesScreen(props: { rows: FavoriteRow[]; title: string; emptyTitle: string; emptyText: string; seeOnMap: string; mapHref: string }) {
  const ids = useStore($favorites)
  useEffect(() => hydrateFavorites(), [])
  const kept = props.rows.filter((r) => ids.includes(r.id))
  return (
    <div className="fav-wrap">
      <h1>{props.title.replace("{n}", String(kept.length))}</h1>
      {kept.length === 0 ? (
        <div className="fav-empty">
          <h2>{props.emptyTitle}</h2>
          <p>{props.emptyText}</p>
        </div>
      ) : (
        <>
          <ul className="fav-list">
            {kept.map((r) => (
              <li key={r.id}>
                <a className="fav-row" href={r.href}>
                  <CategoryDot id={r.catId} icon={r.catIcon} size={22} />
                  <span className="fav-name">{r.name}</span>
                  <span className="fav-cat">{r.cat}</span>
                </a>
              </li>
            ))}
          </ul>
          <a className="fi-btn fi-btn-outline fav-map" href={props.mapHref}>{props.seeOnMap}</a>
        </>
      )}
    </div>
  )
}
