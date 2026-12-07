import { useEffect, useState } from "react"
import { localLanguage } from "../adapters/localLanguage"
import { showWelcome } from "../domain/language"

/** Ecran A2 du PRD : "Bienvenue. Langue detectee : ... touchez FR en haut pour changer." Lecture seule : rien n'est ecrit ici (le choix est garde seulement par une action de l'utilisateur). Lu apres le montage (hydratation). */
export default function WelcomeNotice({ text, lang }: { text: string; lang: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => { setOn(showWelcome(localLanguage.read(), navigator.languages ?? [navigator.language], lang)) }, [lang])
  return on ? <p className="ag-welcome" role="status">{text}</p> : null
}
