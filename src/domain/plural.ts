/** Forme de pluriel d'un nombre selon la langue (Intl.PluralRules), avec repli sur "other". Pur, utilisable cote navigateur. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
export interface PluralText { forms: PluralForms; locale: string }

const rules = new Map<string, Intl.PluralRules>()
export function selectForm(forms: PluralForms, locale: string, n: number): string {
  let r = rules.get(locale)
  if (!r) rules.set(locale, (r = new Intl.PluralRules(locale)))
  return (Number.isFinite(n) && forms[r.select(n)]) || forms.other
}
