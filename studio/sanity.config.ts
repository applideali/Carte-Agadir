import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { internationalizedArray } from "sanity-plugin-internationalized-array"
import { place } from "./schemaTypes/place"

/** Le plugin n'accepte qu'une liste de langues par Studio : union des langues de nom (latin + nameField)
 *  et des langues de contenu actives, toutes issues de config/languages.json (source unique).
 *  Arbitrage : les champs texte proposent aussi "latin", sans consequence (l'adaptateur ne lit que ce qui est rempli). */
import languagesRaw from "../config/languages.json"
import sanity from "../config/sanity.json"
const langCfg = (languagesRaw as { languages: { code: string; nativeName: string; active: boolean; nameField: string | null }[] }).languages
const activeLangs = langCfg.filter((l) => l.active)
const languages = [
  { id: "latin", title: "Nom latin" },
  ...activeLangs.filter((l) => l.nameField).map((l) => ({ id: l.nameField as string, title: `${l.nativeName} (nom local)` })),
  ...activeLangs.map((l) => ({ id: l.code, title: l.nativeName })),
].filter((l, i, arr) => arr.findIndex((x) => x.id === l.id) === i)

export const contentLanguages = activeLangs.map((l) => ({ id: l.code, title: l.nativeName }))

export default defineConfig({
  name: "carte-agadir",
  title: "Carte Agadir",
  projectId: sanity.projectId,
  dataset: sanity.dataset,
  plugins: [
    structureTool(),
    internationalizedArray({ languages, fieldTypes: ["string"] }),
  ],
  schema: { types: [place] },
  // sourcemaps desactives : la machine de build locale n'a que 2 Go de RAM (le build est tue sinon)
  vite: (config: Record<string, unknown>) => ({ ...config, build: { ...((config.build ?? {}) as Record<string, unknown>), sourcemap: false, chunkSizeWarningLimit: 4000 } }),
})
