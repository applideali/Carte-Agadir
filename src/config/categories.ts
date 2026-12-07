import base from "../../config/categories.json"
import provisional from "../../config/categories.provisional.json"
import { activeCategories, parseCategories } from "../domain/categories"
import { LANGUAGES } from "./languages"
import { iconNames } from "../islands/iconRegistry"

/** Libelles provisoires (fichier a part) fusionnes sous ceux de categories.json. */
const raw = {
  ...base,
  categories: base.categories.map((c) => {
    const merge = (kind: "short" | "full") => {
      const extra: Record<string, string> = {}
      for (const [lang, byId] of Object.entries(provisional.labels)) { const v = (byId as Record<string, { short: string; full: string }>)[c.id]?.[kind]; if (v) extra[lang] = v }
      return { ...extra, ...c[kind] }
    }
    return { ...c, short: merge("short"), full: merge("full") }
  }),
}

/** Toutes les categories de config/categories.json (actives ou non), validees au chargement. */
export const CATEGORY_DEFS = parseCategories(raw, { langs: LANGUAGES.active.filter((l) => !l.fallback).map((l) => l.code), icons: iconNames() })
export const ACTIVE_CATEGORIES = activeCategories(CATEGORY_DEFS)
