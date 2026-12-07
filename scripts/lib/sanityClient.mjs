// Acces Sanity partagee : lecture publique et ecriture une mutation par transaction
// (verdict Hicham : jamais createOrReplace en rejeu, 50 ms entre appels, limite officielle 25/s).
import { readFileSync } from "node:fs"

export async function sanityQuery(cfg, groq) {
  const q = encodeURIComponent(groq)
  const res = await fetch(`https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/query/${cfg.dataset}?query=${q}`)
  if (!res.ok) { console.error("ECHEC lecture", res.status); process.exit(1) }
  return (await res.json()).result ?? []
}

export async function mutateOneByOne(cfg, mutations, onProgress) {
  const tokenFile = process.env.SANITY_TOKEN_FILE
  if (!tokenFile) { console.error("SANITY_TOKEN_FILE manquant"); process.exit(1) }
  const token = readFileSync(tokenFile, "utf8").trim()
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  for (let i = 0; i < mutations.length; i++) {
    const res = await fetch(`https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/mutate/${cfg.dataset}`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ mutations: [mutations[i]] }),
    })
    const json = await res.json()
    if (!res.ok) { console.error("ECHEC a la mutation", i, res.status, JSON.stringify(json).slice(0, 400)); process.exit(1) }
    if (onProgress) onProgress(i, mutations.length)
    await sleep(50)
  }
}
