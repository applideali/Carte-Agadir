// Le vercel.json commite doit etre exactement ce que la config genere : pas de regle editee a la main.
import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { parseShortlinks, redirectsFrom } from "./shortlinks.mjs"
import { activeCodes } from "./langCodes.mjs"

describe("vercel.json = config/shortlinks.json (sync-shortlinks.mjs --check)", () => {
  it("les redirections committees sont celles generees depuis la config", () => {
    const cfg = parseShortlinks(JSON.parse(readFileSync(new URL("../../config/shortlinks.json", import.meta.url), "utf8")))
    const vercel = JSON.parse(readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"))
    expect(vercel.redirects).toEqual(redirectsFrom(cfg, activeCodes()))
  })
})
