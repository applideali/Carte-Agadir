import { Image as ImageIcon } from "lucide-react"

export default function PlaceThumb({ url, label, small = false }: { url?: string; label: string; small?: boolean }) {
  return url ? (
    <img className={small ? "ag-thumb ag-thumb-sm" : "ag-thumb"} src={url} alt="" loading="lazy" />
  ) : (
    <div className={small ? "ag-thumb ag-thumb-sm" : "ag-thumb"} role="img" aria-label={label}>
      <ImageIcon size={small ? 18 : 22} aria-hidden="true" />
    </div>
  )
}
