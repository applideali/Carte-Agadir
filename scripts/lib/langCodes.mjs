// Codes des langues actives (config/languages.json, source unique), pour les regles de liens courts.
import { readFileSync } from "node:fs"
export function activeCodes() {
  const raw = JSON.parse(readFileSync(new URL("../../config/languages.json", import.meta.url), "utf8"))
  return raw.languages.filter((l) => l.active).map((l) => l.code)
}
