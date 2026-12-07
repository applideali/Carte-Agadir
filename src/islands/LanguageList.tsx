import { useEffect } from "react"
import type { LanguageOption } from "../lib/languageOptions"
import { changeLanguage, syncLang } from "../state/lang"

/** Liste des langues actives (A2 menu de langue, P1 Plus). Liens normaux : ils marchent aussi sans JavaScript. */
export default function LanguageList({ options, label }: { options: LanguageOption[]; label: string }) {
  const current = options.find((o) => o.current)?.code
  useEffect(() => { if (current) syncLang(current) }, [current])
  return (
    <ul className="ag-langlist" aria-label={label}>
      {options.map((o) => (
        <li key={o.code}>
          <a href={o.href} lang={o.code} hrefLang={o.code} aria-current={o.current ? "true" : undefined} onClick={() => changeLanguage(o.code)}>
            {o.nativeName}
          </a>
        </li>
      ))}
    </ul>
  )
}
