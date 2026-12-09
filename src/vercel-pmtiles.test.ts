import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"

/** ADR 2026-12-09-pmtiles-range-vercel : le CDN ne doit pas recompresser les tuiles (Range casse, 416). */
describe("vercel.json : en-tetes de agadir.pmtiles", () => {
  const cfg = JSON.parse(readFileSync("vercel.json", "utf8")) as { headers?: { source: string; headers: { key: string; value: string }[] }[] }
  const rule = cfg.headers?.find((h) => h.source === "/agadir.pmtiles")
  const get = (k: string) => rule?.headers.find((h) => h.key.toLowerCase() === k)?.value ?? ""

  it("a une regle dediee", () => expect(rule).toBeDefined())
  it("interdit la transformation (no-transform)", () => expect(get("cache-control")).toContain("no-transform"))
  it("declare Content-Encoding identity", () => expect(get("content-encoding")).toBe("identity"))
})
