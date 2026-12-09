import { useEffect, useRef, useState } from "react"
import type { InviteTexts } from "../config/inviteTexts"
import { STORAGE_KEY, detectKind, dismissForever, dismissLater, markInstalled, parseState, shouldShow, withVisit, MIN_DELAY_MS, type InstallKind, type InviteState } from "../pwa/installInvite"

type Deferred = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }
const SESSION_KEY = "agadir.install.session"

/** Bandeau d'invitation a installer (ADR splash-et-invitation). Rien au rendu serveur ni au premier rendu. */
export default function InstallInvite({ texts, dir }: { texts: InviteTexts; dir: "ltr" | "rtl" }) {
  const [kind, setKind] = useState<InstallKind>("none")
  const state = useRef<InviteState>({ visits: 0 })
  const deferred = useRef<Deferred | null>(null)
  const opened = useRef(Date.now())

  const save = (s: InviteState) => { state.current = s; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)) } catch { /* stockage indisponible : pas de memoire */ } }

  useEffect(() => {
    let s = parseState(localStorage.getItem(STORAGE_KEY))
    let fresh = false
    try { fresh = !sessionStorage.getItem(SESSION_KEY); sessionStorage.setItem(SESSION_KEY, "1") } catch { /* session indisponible */ }
    save(withVisit(s, fresh)); s = state.current
    deferred.current = ((window as unknown as { __installEvent?: Deferred }).__installEvent) ?? null
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true
    const evaluate = () => {
      const k = detectKind(navigator.userAgent, deferred.current !== null)
      if (shouldShow(state.current, { standalone, kind: k, openedForMs: Date.now() - opened.current, now: Date.now() })) setKind(k)
    }
    const onPrompt = (e: Event) => { e.preventDefault(); (window as unknown as { __installEvent?: Event }).__installEvent = e; deferred.current = e as Deferred; evaluate() }
    const onInstalled = () => { save(markInstalled(state.current)); setKind("none") }
    window.addEventListener("beforeinstallprompt", onPrompt)
    window.addEventListener("appinstalled", onInstalled)
    const timer = setTimeout(evaluate, MIN_DELAY_MS)
    if (deferred.current) evaluate()
    return () => { clearTimeout(timer); window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled) }
  }, [])

  const box = useRef<HTMLElement | null>(null)
  useEffect(() => {
    // Les boutons flottants (Legende, Me localiser, attribution) passent au-dessus du bandeau : --invite-h = hauteur + marge basse.
    const root = document.documentElement
    if (kind === "none" || !box.current) { root.style.removeProperty("--invite-h"); return }
    const el = box.current
    const set = () => root.style.setProperty("--invite-h", `${Math.ceil(el.getBoundingClientRect().height) + 12}px`)
    set()
    const ro = new ResizeObserver(set); ro.observe(el)
    return () => { ro.disconnect(); root.style.removeProperty("--invite-h") }
  }, [kind])
  if (kind === "none") return null
  const hide = (s: InviteState) => { save(s); setKind("none") }
  const install = async () => {
    const d = deferred.current
    if (!d) return
    await d.prompt()
    const { outcome } = await d.userChoice
    deferred.current = null
    hide(outcome === "accepted" ? markInstalled(state.current) : dismissLater(state.current, Date.now()))
  }
  return (
    <section ref={box} className="ag-invite" dir={dir} role="region" aria-label={texts.title}>
      <img className="ag-invite-logo" src="/icons/pictogramme-v9-1.svg" alt="" width="32" height="45" />
      <div className="ag-invite-body">
        <p className="ag-invite-title">{texts.title}</p>
        {kind === "android" ? <p className="ag-invite-sub">{texts.sub}</p> : <><p className="ag-invite-sub">{texts.iosStep1}</p><p className="ag-invite-sub">{texts.iosStep2}</p></>}
        <div className="ag-invite-actions">
          {kind === "android" ? (
            <>
              <button type="button" className="ag-invite-primary" onClick={install}>{texts.install}</button>
              <button type="button" className="ag-invite-link" onClick={() => hide(dismissLater(state.current, Date.now()))}>{texts.later}</button>
            </>
          ) : (
            <button type="button" className="ag-invite-primary" onClick={() => hide(markInstalled(state.current))}>{texts.iosOk}</button>
          )}
        </div>
      </div>
      <button type="button" className="ag-invite-close" aria-label={texts.close} onClick={() => hide(dismissForever(state.current))}>✕</button>
    </section>
  )
}
