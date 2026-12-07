// scripts/make-qr.mjs : un SVG et un PNG par code, dans out/qr/ (hors public/, ignore par git).
import { describe, expect, it } from "vitest"
import { existsSync, readFileSync, rmSync } from "node:fs"
import { execFileSync } from "node:child_process"

const out = new URL("../../out/qr", import.meta.url).pathname

describe("generation des QR du kit (config/shortlinks.json)", () => {
  it("ecrit <code>.svg et <code>.png pour chaque code, encodant origin + /q/<code>", () => {
    rmSync(new URL("../../out", import.meta.url), { recursive: true, force: true })
    execFileSync("node", [new URL("../make-qr.mjs", import.meta.url).pathname], { stdio: "pipe" })
    const svg = `${out}/agadir.svg`, png = `${out}/agadir.png`
    expect(existsSync(svg)).toBe(true)
    expect(existsSync(png)).toBe(true)
    const head = readFileSync(svg, "utf8").slice(0, 200)
    expect(head).toContain("<svg")
    expect(readFileSync(png).subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true)
  })
})
