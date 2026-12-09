import { renderToStaticMarkup } from "react-dom/server"
import { iconComponent } from "./iconRegistry"

export function iconSvg(icon: string, size: number, strokeWidth = 2, categoryId?: string): string {
  const Icon = iconComponent(icon)
  return renderToStaticMarkup(<Icon size={size} strokeWidth={strokeWidth} style={{ color: categoryId ? `var(--cat-${categoryId}-fg, var(--on-color))` : "var(--on-color)" }} aria-hidden="true" />)
}

/** Pastille ronde : couleur --cat-<id> injectee depuis la config, pictogramme par nom. */
export function CategoryDot({ id, icon, size = 24 }: { id: string; icon: string; size?: number }) {
  const Icon = iconComponent(icon)
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full" style={{ width: size, height: size, background: `var(--cat-${id})` }}>
      <Icon size={Math.round(size * 0.58)} strokeWidth={2.2} style={{ color: `var(--cat-${id}-fg, var(--on-color))` }} aria-hidden="true" />
    </span>
  )
}
