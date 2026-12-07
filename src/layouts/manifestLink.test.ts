import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const base = readFileSync(new URL("./Base.astro", import.meta.url), "utf-8")
const lien = base.match(/<link[^>]*rel="manifest"[^>]*>/)?.[0] ?? ""

describe("Base.astro : lien du manifeste", () => {
  it("existe, vers /manifest.webmanifest", () => expect(lien).toContain('href="/manifest.webmanifest"'))
  it("envoie les cookies (crossorigin=use-credentials) : derriere une protection a cookie, le manifeste n'est pas redirige vers une page de connexion", () => {
    expect(lien).toContain('crossorigin="use-credentials"')
  })
})
