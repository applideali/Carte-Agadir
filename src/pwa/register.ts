/** Enregistrement du service worker, production seulement. Mise a jour : le nouveau SW prend la main (skipWaiting + clientsClaim) et le plugin recharge l'onglet ouvert. */
import { registerSW } from "virtual:pwa-register"

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  registerSW({ immediate: true })
}
