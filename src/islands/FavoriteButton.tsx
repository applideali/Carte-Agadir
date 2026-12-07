import { useStore } from "@nanostores/react"
import { useEffect } from "react"
import { $favorites, hydrateFavorites, toggleFavorite } from "../state/favorites"
import HeartToggle from "./HeartToggle"

/** Coeur de la fiche (AC-14). Premier rendu : non garde, comme au serveur ; l'etat reel est lu apres le montage. */
export default function FavoriteButton({ id, keep, kept }: { id: string; keep: string; kept: string }) {
  const on = useStore($favorites).includes(id)
  useEffect(() => hydrateFavorites(), [])
  return <HeartToggle on={on} onToggle={() => toggleFavorite(id)} keep={keep} kept={kept} className="fi-roundbtn fi-keep" />
}
