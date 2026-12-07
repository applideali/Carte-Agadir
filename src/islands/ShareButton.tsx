import { useState } from "react"
import { Share2 } from "lucide-react"

/**
 * AC-15 / F3.7 "Partager un lieu" : feuille systeme native (navigator.share) ; repli = copie du lien
 * avec retour "Lien copié". Le lien rouvre la fiche, sans compte. Le chemin est relatif ; l'URL absolue
 * est construite cote navigateur (l'origine n'est pas connue au build).
 */
export default function ShareButton(props: { path: string; title: string; label: string; copied: string; variant: "round" | "outline" }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = window.location.origin + props.path
    if (navigator.share) {
      try {
        await navigator.share({ title: props.title, url })
      } catch {
        /* partage annule : rien a faire */
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard refuse : le lien reste dans la barre d'adresse */
    }
  }
  const cls = props.variant === "round" ? "fi-roundbtn fi-share" : "fi-btn fi-btn-outline"
  return (
    <button type="button" className={cls} aria-label={props.label} onClick={share}>
      <Share2 size={props.variant === "round" ? 22 : 20} aria-hidden="true" />
      {props.variant === "outline" && <span>{copied ? props.copied : props.label}</span>}
    </button>
  )
}
