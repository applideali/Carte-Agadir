import { useStore } from "@nanostores/react"
import { useEffect } from "react"
import { $offline, watchOffline } from "../state/offline"

/** Bandeau S3. Rien au premier rendu (en ligne par defaut) : identique au rendu serveur. */
export default function OfflineBanner({ text }: { text: string }) {
  const off = useStore($offline)
  useEffect(() => watchOffline(), [])
  return off ? <p className="ag-offline" role="status">{text}</p> : null
}
