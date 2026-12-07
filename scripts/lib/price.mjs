// Lecture des tarifs de l'Excel : montant + devise, indicatif. Illisible = signale, jamais devine.
export function parsePrice(text) {
  if (!text) return { none: true }
  const m = String(text).match(/(\d[\d\s ]*[.,]?\d*)\s*(€|eur(?:os?)?|dh(?:s)?|dirhams?|mad)/i)
  if (!m) return { unreadable: true }
  const amount = Number(m[1].replace(/[\s ]/g, "").replace(",", "."))
  if (!Number.isFinite(amount) || amount <= 0) return { unreadable: true }
  const eur = /€|eur/i.test(m[2])
  return { priceFrom: { amount, currency: eur ? "EUR" : "MAD", indicative: true } }
}
