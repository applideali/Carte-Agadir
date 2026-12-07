import { useStore } from "@nanostores/react"
import { useEffect } from "react"
import { $favorites, clearFavorites, hydrateFavorites } from "../state/favorites"

/** F4.5 / AC-13 : "retirer ses favoris" depuis les reglages. Un toucher vide la liste gardee sur l'appareil. */
export default function ClearFavorites(props: { template: string; empty: string }) {
  const ids = useStore($favorites)
  useEffect(() => hydrateFavorites(), [])
  if (ids.length === 0) return <p className="pl-clear pl-clear-empty">{props.empty}</p>
  return (
    <button type="button" className="fi-btn fi-btn-outline pl-clear" onClick={() => clearFavorites()}>
      {props.template.replace("{n}", String(ids.length))}
    </button>
  )
}
