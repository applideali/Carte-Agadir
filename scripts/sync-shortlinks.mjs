// Genere vercel.json depuis config/shortlinks.json (source unique). --check : compare sans ecrire (CI).
// Usage : node scripts/sync-shortlinks.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs"
import { parseShortlinks, redirectsFrom } from "./lib/shortlinks.mjs"

const cfg = parseShortlinks(JSON.parse(readFileSync(new URL("../config/shortlinks.json", import.meta.url), "utf8")))
const path = new URL("../vercel.json", import.meta.url)
let existing = {}
try { existing = JSON.parse(readFileSync(path, "utf8")) } catch { /* premier run */ }
const next = { ...existing, redirects: redirectsFrom(cfg) }

if (process.argv.includes("--check")) {
  const cur = JSON.stringify(existing.redirects ?? null)
  const want = JSON.stringify(next.redirects)
  if (cur !== want) { console.error("vercel.json n'est pas a jour : lancer node scripts/sync-shortlinks.mjs"); process.exit(1) }
  console.log("vercel.json conforme a config/shortlinks.json")
} else {
  writeFileSync(path, JSON.stringify(next, null, 2) + "\n")
  console.log("vercel.json ecrit :", next.redirects.length, "redirection(s) 307")
}
