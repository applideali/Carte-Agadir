import LanguageList from "../LanguageList"
import type { LanguageOption } from "../../lib/languageOptions"

/** Popover du selecteur de langues (7 langues de la config). */
export default function LanguagePopover({ options, label }: { options: LanguageOption[]; label: string }) {
  return <div className="ag-langpop"><LanguageList options={options} label={label} /></div>
}
