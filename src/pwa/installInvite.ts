/** Invitation a installer la PWA : logique pure (ADR 2026-12-09-splash-et-invitation-installation). */
export const DAY_MS = 86_400_000
export const MIN_DELAY_MS = 30_000
export const LATER_MS = 7 * DAY_MS
export const STORAGE_KEY = "agadir.install.v1"

export type InviteState = { visits: number; laterAt?: number; never?: boolean; done?: boolean }
export type InstallKind = "android" | "ios" | "none"
export const EMPTY: InviteState = { visits: 0 }

export function parseState(raw: string | null): InviteState {
  try {
    const v = JSON.parse(raw ?? "null")
    if (!v || typeof v.visits !== "number") return EMPTY
    return { visits: v.visits, ...(typeof v.laterAt === "number" ? { laterAt: v.laterAt } : {}), ...(v.never ? { never: true } : {}), ...(v.done ? { done: true } : {}) }
  } catch {
    return EMPTY
  }
}
/** Une visite = une session (newSession vrai une seule fois par session). */
export const withVisit = (s: InviteState, newSession: boolean): InviteState => (newSession ? { ...s, visits: s.visits + 1 } : s)
export const dismissLater = (s: InviteState, now: number): InviteState => ({ ...s, laterAt: now })
export const dismissForever = (s: InviteState): InviteState => ({ ...s, never: true })
export const markInstalled = (s: InviteState): InviteState => ({ ...s, done: true })

export function detectKind(ua: string, hasPrompt: boolean): InstallKind {
  if (/iPhone|iPad|iPod/.test(ua)) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) ? "none" : "ios"
  return hasPrompt ? "android" : "none"
}

export function shouldShow(s: InviteState, c: { standalone: boolean; kind: InstallKind; openedForMs: number; now: number }): boolean {
  if (c.standalone || c.kind === "none" || s.never || s.done) return false
  if (s.visits < 2 || c.openedForMs < MIN_DELAY_MS) return false
  if (s.laterAt !== undefined && c.now - s.laterAt < LATER_MS) return false
  return true
}
