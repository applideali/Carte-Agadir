import { MapPin, Navigation } from "lucide-react"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "../components/ui/drawer"
import { directionsLinks } from "../usecases/directions"

interface Props { lat: number; lng: number; label: string; chooseApp: string; appSystem: string }

/** AC-12 : "Y aller" ouvre le choix d'application. */
export default function GoButton({ lat, lng, label, chooseApp, appSystem }: Props) {
  const names: Record<string, string> = { geo: appSystem, google: "Google Maps", waze: "Waze" }
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button type="button" className="fi-btn fi-btn-primary fi-btn-go"><Navigation size={20} aria-hidden="true" />{label}</button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader><DrawerTitle>{chooseApp}</DrawerTitle></DrawerHeader>
        <ul className="m-0 list-none p-4 pt-0">
          {directionsLinks({ lat, lng }).map((l) => (
            <li key={l.id}><a className="fi-btn fi-btn-outline mb-2" href={l.url} rel="noopener">{l.id === "google" && <MapPin className="fi-gmaps-icon" size={20} fill="currentColor" aria-hidden="true" />}{names[l.id]}</a></li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  )
}
