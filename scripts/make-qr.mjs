// Kit QR (brique 1) : un SVG + un PNG par code de config/shortlinks.json, encodant origin + /q/<code>.
// Le QR encode l'URL COURTE du domaine, jamais la cible : reimprimer n'est jamais necessaire quand la cible change.
// Sortie : out/qr/ (hors public/, ignoree par git). Lib : qrcode (MIT), devDependency.
// Usage : node scripts/make-qr.mjs
import { readFileSync, mkdirSync, writeFileSync } from "node:fs"
import QRCode from "qrcode"
import { parseShortlinks } from "./lib/shortlinks.mjs"

const raw = JSON.parse(readFileSync(new URL("../config/shortlinks.json", import.meta.url), "utf8"))
const cfg = parseShortlinks(raw)
// Garde-fou (revue tech lead 7 dec 2026) : sur le domaine de demo, les QR sont des tests, jamais pour impression.
if (cfg.origin.endsWith("vercel.app")) console.warn(`AVERTISSEMENT : origine ${cfg.origin} (vercel.app) -> QR de test, non imprimable.`)
// Valeurs de travail A VALIDER AVEC L'IMPRIMEUR (PRD F5.7 : 6 cm, zone de silence 4 modules).
const qr = raw.qr ?? {}
const ECC = qr.errorCorrection ?? "M"
const QUIET = qr.quietModules ?? 4
const PX = Math.round(((qr.sizeCm ?? 6) / 2.54) * (qr.dpiPrint ?? 300))

const outDir = new URL("../out/qr/", import.meta.url)
mkdirSync(outDir, { recursive: true })
for (const l of cfg.links) {
  const url = `${cfg.origin}/q/${l.code}`
  const svg = await QRCode.toString(url, { type: "svg", errorCorrectionLevel: ECC, margin: QUIET })
  writeFileSync(new URL(`./${l.code}.svg`, outDir), svg)
  const png = await QRCode.toBuffer(url, { type: "png", errorCorrectionLevel: ECC, margin: QUIET, width: PX })
  writeFileSync(new URL(`./${l.code}.png`, outDir), png)
  console.log(`${l.code} -> ${url} (svg + png ${PX}px)`)
}
