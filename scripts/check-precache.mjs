/** Apres build : verifie dist/sw.js. Sortie 1 si le precache est vide ou hors regles. */
import { readFileSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { checkPrecache, parsePrecacheUrls } from "./lib/precacheCheck.mjs"

const dist = fileURLToPath(new URL("../dist/", import.meta.url))
const urls = parsePrecacheUrls(readFileSync(dist + "sw.js", "utf8"))
const sizeOf = (n) => { try { return statSync(dist + n).size } catch { return 0 } }
const r = checkPrecache(urls, sizeOf)
const rows = [...new Set(urls.map((u) => u.replace(/^\/+/, "")))].map((n) => [sizeOf(n), n]).sort((a, b) => b[0] - a[0])
if (process.argv.includes("--list")) for (const [s, n] of rows) console.log(String(s).padStart(9), n)
console.log(`precache : ${r.count} entrees, ${(r.totalBytes / 1024).toFixed(2)} Ko`)
if (r.errors.length) { for (const e of r.errors) console.error("ECHEC :", e); process.exit(1) }
