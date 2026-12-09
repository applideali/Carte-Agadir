/** Lecture du theme depuis le disque, pour astro.config.mjs (contexte Node). */
import { readFileSync } from "node:fs"
import { readThemeToken } from "./pwaTheme"

const css = readFileSync(new URL("../styles/theme.css", import.meta.url), "utf-8")
export const PWA_THEME_COLOR = readThemeToken(css, "--brand")
export const PWA_BACKGROUND_COLOR = readThemeToken(css, "--brand") // splash Android = Teal (ADR splash-et-invitation)
