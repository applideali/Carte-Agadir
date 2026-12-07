import { start } from "./serve.mjs"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../dist", import.meta.url))
start(root, Number(process.argv[2] ?? 4175))
console.log("dist servi sur", process.argv[2] ?? 4175)
