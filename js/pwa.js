// Registers the service worker (production web builds only; not inside the Capacitor app)
if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.Capacitor) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
