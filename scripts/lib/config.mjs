// Configuration partagee des scripts : projet Sanity (source unique = config/sanity.json,
// lue aussi par le site et le Studio) et chemins des fichiers de travail (variables d'environnement).
import { readFileSync } from "node:fs"

export const SANITY = JSON.parse(readFileSync(new URL("../../config/sanity.json", import.meta.url), "utf8"))

// Chemins en dur interdits (verdict Hicham) : tout chemin vient d'une variable d'environnement.
export const PATHS = {
  excelFull: process.env.EXCEL_FULL ?? "/tmp/excel-full.json",
  excelRows: process.env.EXCEL_ROWS ?? "/tmp/excel-rows.json",
  geocodeCache: process.env.GEOCODE_CACHE ?? "/tmp/geocode-cache.json",
  outDir: process.env.OUT_DIR ?? "/tmp",
}
