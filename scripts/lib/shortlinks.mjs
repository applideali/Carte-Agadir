// Liens courts QR (brique 1, spec Hicham validee par Ali le 7 dec) : config/shortlinks.json est la source unique
// pour les regles Vercel (vercel.json), le script QR (make-qr.mjs) et les tests.
// Cibles : chemins relatifs du site, JAMAIS d'URL externe (redirection ouverte = faille classique).
export class ShortlinkConfigError extends Error {}

const CODE = /^[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])?$/

export function parseShortlinks(raw) {
  const cfg = raw ?? {}
  if (typeof cfg.origin !== "string" || !/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(cfg.origin)) {
    throw new ShortlinkConfigError("config des liens courts : origine https://<domaine> attendue, sans chemin")
  }
  if (!Array.isArray(cfg.links) || !cfg.links.length) throw new ShortlinkConfigError('config des liens courts : liste "links" manquante')
  const seen = new Set()
  const links = cfg.links.map((l, i) => {
    const where = `lien ${i + 1}${l?.code ? ` (${l.code})` : ""}`
    if (!l || typeof l.code !== "string" || !CODE.test(l.code)) throw new ShortlinkConfigError(`${where} : code invalide (minuscules, chiffres, tirets, 2 a 32 caracteres, sans tiret au bord)`)
    if (seen.has(l.code)) throw new ShortlinkConfigError(`${where} : code en double`)
    seen.add(l.code)
    const t = l.target
    if (typeof t !== "string" || !t.startsWith("/") || t.startsWith("//") || t.includes(":")) {
      throw new ShortlinkConfigError(`${where} : cible relative du site attendue (commence par /, jamais d'URL externe)`)
    }
    return { code: l.code, target: t }
  })
  return { origin: cfg.origin, links }
}

// Regles Vercel : une par code, exacte (aucun joker), temporaire (permanent false = 307 ; 308 figerait le QR imprime).
// Deux regles exactes par code : avec et sans barre oblique finale (verifie le 7 dec 2026 :
// Vercel ne couvre pas /q/agadir/ avec la seule regle /q/agadir ; le joker reste interdit).
export function redirectsFrom(cfg) {
  return cfg.links.flatMap((l) => [
    { source: `/q/${l.code}`, destination: l.target, permanent: false },
    { source: `/q/${l.code}/`, destination: l.target, permanent: false },
  ])
}
