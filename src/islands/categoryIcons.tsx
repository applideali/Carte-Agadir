import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { iconComponent } from "./iconRegistry"

const svgCache = new Map<string, string>()
/** SVG en chaine, sans react-dom/server (204 Ko decodes) : rendu client dans un noeud detache, mis en cache par icone/taille. */
export function iconSvg(icon: string, size: number, strokeWidth = 2): string {
  const key = `${icon}|${size}|${strokeWidth}`
  const hit = svgCache.get(key)
  if (hit !== undefined) return hit
  const Icon = iconComponent(icon)
  const host = document.createElement("div")
  const root = createRoot(host)
  flushSync(() => root.render(<Icon size={size} strokeWidth={strokeWidth} style={{ color: "var(--on-color)" }} aria-hidden="true" />))
  const html = host.innerHTML
  root.unmount()
  svgCache.set(key, html)
  return html
}

/** Pastille ronde : couleur --cat-<id> injectee depuis la config, pictogramme par nom. */
export function CategoryDot({ id, icon, size = 24 }: { id: string; icon: string; size?: number }) {
  const Icon = iconComponent(icon)
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full" style={{ width: size, height: size, background: `var(--cat-${id})` }}>
      <Icon size={Math.round(size * 0.58)} strokeWidth={2.2} style={{ color: "var(--on-color)" }} aria-hidden="true" />
    </span>
  )
}
