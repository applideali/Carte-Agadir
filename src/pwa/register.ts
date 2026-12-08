/** Enregistrement du service worker, production seulement, aucun rechargement force. */
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
}
export {}
