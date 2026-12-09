/** Premier numero d'une valeur telephone saisie librement (ex. "Téléphone: +212 528 38 84 84 Réservations: 0 528 ..."). */
export function firstPhone(raw: string): { text: string; href: string } | null {
  const m = raw.match(/\+?\d[\d .()-]{6,}\d/)
  if (!m) return null
  const text = m[0].trim()
  const href = "tel:" + text.replace(/[^\d+]/g, "")
  return { text, href }
}
