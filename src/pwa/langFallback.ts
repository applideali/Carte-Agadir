/** Repli de navigation PWA : quand le reseau echoue et que la page demandee
 *  n'est pas en cache, on sert la page d'accueil de sa langue, deja en cache. */
import { LANGS } from "../config/languages"

export function langHomePath(pathname: string): string | null {
  const segments = pathname.split("/").filter((s) => s.length > 0)
  if (segments.length === 0) return null
  const premier = segments[0]
  return (LANGS as readonly string[]).includes(premier) ? `/${premier}/` : null
}
