// Genere vercel.json depuis config/shortlinks.json (source unique).
// Controle de synchro : scripts/lib/shortlinks.sync.test.mjs (Vitest) est la seule voie de controle,
// pas de --check ici (decision du tech lead du 7 dec 2026).
// Usage : node scripts/sync-shortlinks.mjs
import { readFileSync, writeFileSync } from "node:fs"
import { parseShortlinks, redirectsFrom } from "./lib/shortlinks.mjs"
import { activeCodes } from "./lib/langCodes.mjs"

const cfg = parseShortlinks(JSON.parse(readFileSync(new URL("../config/shortlinks.json", import.meta.url), "utf8")))
const path = new URL("../vercel.json", import.meta.url)
let existing = {}
try { existing = JSON.parse(readFileSync(path, "utf8")) } catch { /* premier run */ }
const next = { ...existing, redirects: redirectsFrom(cfg, activeCodes()) }

writeFileSync(path, JSON.stringify(next, null, 2) + "\n")
console.log("vercel.json ecrit :", next.redirects.length, "redirection(s) 307")
