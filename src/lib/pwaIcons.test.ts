import { readFileSync } from "node:fs"
import { inflateSync } from "node:zlib"
import { describe, expect, it } from "vitest"

/** Lot 6 : les 4 icones PNG PWA portent la couleur de marque actuelle (--brand, Atlantic Blue), pas l'ancienne. */
function px(file: string, x: number, y: number) {
  const b = readFileSync(file)
  const w = b.readUInt32BE(16), ct = b[25], bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0
  expect(bpp, `${file} : RGB/RGBA 8 bits attendu`).toBeGreaterThan(0)
  let o = 8; const idat: Buffer[] = []
  while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString("ascii", o + 4, o + 8); if (t === "IDAT") idat.push(b.subarray(o + 8, o + 8 + n)); o += 12 + n }
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(stride * (raw.length / (stride + 1)))
  for (let r = 0; r < out.length / stride; r++) {
    const f = raw[r * (stride + 1)]
    for (let i = 0; i < stride; i++) {
      const v = raw[r * (stride + 1) + 1 + i], a = i >= bpp ? out[r * stride + i - bpp] : 0, u = r ? out[(r - 1) * stride + i] : 0, c = r && i >= bpp ? out[(r - 1) * stride + i - bpp] : 0
      const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c)
      out[r * stride + i] = (v + (f === 0 ? 0 : f === 1 ? a : f === 2 ? u : f === 3 ? (a + u) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? u : c)) & 255
    }
  }
  const k = y * stride + x * bpp
  return [out[k], out[k + 1], out[k + 2]]
}
const brand = (() => { const m = readFileSync("src/styles/theme.css", "utf-8").match(/--brand:\s*#([0-9a-f]{6})/i)!; return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) })()

describe("icones PWA", () => {
  for (const f of ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]) {
    it(`${f} : fond = --brand (${brand.join(",")})`, () => { expect(px(`public/icons/${f}`, 2, 2)).toEqual(brand) })
  }
  it("--brand = Atlantic Blue #087F9C", () => { expect(brand).toEqual([8, 127, 156]) })
})
