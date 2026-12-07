import { start } from "./serve.mjs"
import { fileURLToPath } from "node:url"
import { readFileSync } from "node:fs"
import { parseShortlinks } from "../scripts/lib/shortlinks.mjs"
const root = fileURLToPath(new URL("../dist", import.meta.url))
const cfg = parseShortlinks(JSON.parse(readFileSync(fileURLToPath(new URL("../config/shortlinks.json", import.meta.url)), "utf8")))
const redirects = new Map(cfg.links.flatMap((l) => [[`/q/${l.code}`, l.target], [`/q/${l.code}/`, l.target]]))
start(root, Number(process.argv[2] ?? 4175), redirects)
console.log("dist servi sur", process.argv[2] ?? 4175)
