import type { LanguageSet } from "../domain/languages"

/** Remplace la langue dans un chemin : /fr/lieu/x/ -> /ar/lieu/x/. La page courante est gardee. Routage : vit dans lib, pas dans le domaine. */
export function swapLangPath(pathname: string, to: string, set: LanguageSet): string {
  const parts = pathname.split("/")
  if (parts[1] && set.get(parts[1])) parts[1] = to
  else parts.splice(1, 0, to)
  return parts.join("/")
}
