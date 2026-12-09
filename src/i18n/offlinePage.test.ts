import { describe, expect, it } from "vitest"
import { LANGS } from "../config/languages"
import { t } from "../i18n"

describe("page hors ligne : textes dans les 7 langues", () => {
  for (const l of LANGS.map((c) => ({ code: c }))) {
    it(`${l.code}`, () => {
      for (const k of ["offlineTitle", "offlineBody", "offlineBack"]) {
        const v = t(l.code as never, k as never)
        expect(v && v !== k).toBeTruthy()
      }
    })
  }
})
