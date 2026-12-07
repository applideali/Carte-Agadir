import { defineCliConfig } from "sanity/cli"
// source unique de l'identifiant projet : config/sanity.json
import sanity from "../config/sanity.json"

export default defineCliConfig({
  api: { projectId: sanity.projectId, dataset: sanity.dataset },
  studioHost: "carteagadir",
})
