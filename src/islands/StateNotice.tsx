import { CircleAlert } from "lucide-react"

export interface NoticeAction { label: string; onClick?: () => void; href?: string; primary?: boolean }

/**
 * Composant d'etat unique (PRD S3 / pages 23-24 : "jamais d'impasse").
 * Presentatif : icone, titre, texte, boutons. Aucun texte en dur : tout vient des cles de messages par l'appelant.
 * Chaque etat garde une sortie (au moins une action).
 */
export default function StateNotice({ icon, title, text, actions, role = "status", className = "" }: {
  /** nom d'icone (pas de JSX : le composant est aussi rendu depuis une page .astro) */
  icon?: "alert"
  title: string
  text: string
  actions: NoticeAction[]
  role?: "status" | "alert"
  className?: string
}) {
  return (
    <div className={`ag-state ${className}`.trim()} role={role}>
      {icon === "alert" ? <div className="ag-state-icon" aria-hidden="true"><CircleAlert size={32} /></div> : null}
      <h2 className="ag-state-title">{title}</h2>
      <p className="ag-state-text">{text}</p>
      <div className="ag-state-actions">
        {actions.map((a) =>
          a.href ? (
            <a key={a.label} className={`ag-state-btn${a.primary ? " is-primary" : ""}`} href={a.href}>{a.label}</a>
          ) : (
            <button key={a.label} type="button" className={`ag-state-btn${a.primary ? " is-primary" : ""}`} onClick={a.onClick}>{a.label}</button>
          ),
        )}
      </div>
    </div>
  )
}
