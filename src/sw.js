/// <reference lib="webworker" />
/*
  Service worker de Acampamos
  ---------------------------
  Hace que la web funcione sin cobertura, que es justo lo que pasa cuando
  estás buscando un camping en mitad de la sierra:

  · la interfaz y las 21 páginas se guardan al instalar,
  · el catálogo de campings y las teselas del mapa se guardan según se usan.
*/
import { cacheNames, clientsClaim } from "workbox-core";
import { createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { CacheFirst, StaleWhileRevalidate } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

const sw = /** @type {ServiceWorkerGlobalScope} */ (self);

/* La lista la inyecta vite-plugin-pwa al compilar.
   Tiene que escribirse literalmente `self.__WB_MANIFEST`: es el marcador que
   busca Workbox en el fichero ya compilado. */
precacheAndRoute(self.__WB_MANIFEST);

/* Navegación: si la página no está en caché, servimos el index prerenderizado */
const base = sw.registration.scope.replace(sw.location.origin, "");
registerRoute(
  new NavigationRoute(createHandlerBoundToURL(base + "index.html"), {
    denylist: [/\/datos\//, /\/sw\.js$/, /\/manifest\.webmanifest$/]
  })
);

/* Catálogo de campings (~700 KB): se sirve de caché y se refresca por detrás */
registerRoute(
  ({ url }) => url.pathname.endsWith("/datos/campings.json"),
  new StaleWhileRevalidate({
    cacheName: "acampamos-catalogo",
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 2, maxAgeSeconds: 60 * 60 * 24 * 30 })
    ]
  })
);

/* Teselas del mapa: lo que ya has mirado sigue viéndose sin cobertura */
registerRoute(
  ({ url }) =>
    url.hostname === "tile.openstreetmap.org" || url.hostname.endsWith("tile.opentopomap.org"),
  new CacheFirst({
    cacheName: "acampamos-teselas",
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 900, maxAgeSeconds: 60 * 60 * 24 * 30, purgeOnQuotaError: true })
    ]
  })
);

/* Tipografías de Google */
registerRoute(
  ({ url }) => url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com",
  new CacheFirst({
    cacheName: "acampamos-fuentes",
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 })
    ]
  })
);

/* Limpieza de cachés de versiones antiguas */
sw.addEventListener("activate", (evento) => {
  const validas = new Set([
    cacheNames.precache,
    cacheNames.runtime,
    "acampamos-catalogo",
    "acampamos-teselas",
    "acampamos-fuentes"
  ]);
  evento.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(claves.filter((c) => !validas.has(c)).map((c) => caches.delete(c)))
    )
  );
});

/* La web avisa de que hay versión nueva y actualiza cuando el usuario acepta */
sw.addEventListener("message", (evento) => {
  if (evento.data?.type === "SKIP_WAITING") sw.skipWaiting();
});

clientsClaim();
