import { ViteSSG } from "vite-ssg";
import App from "./App.vue";
import { rutas } from "./rutas.js";
import { SITIO } from "./config.js";
/* El CSS de Leaflet va primero para que nuestros estilos puedan pisarlo.
   Sin él, las teselas se colocan como imágenes normales y el mapa sale roto. */
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "./estilos/base.css";

export const createApp = ViteSSG(
  App,
  {
    routes: rutas,
    base: import.meta.env.BASE_URL,
    scrollBehavior(to, from, guardado) {
      if (guardado) return guardado;
      if (to.hash) return { el: to.hash, behavior: "smooth" };
      return { top: 0 };
    }
  },
  ({ head }) => {
    /* Datos estructurados del sitio: ayudan a que Google entienda qué es esto
       y habilitan la caja de búsqueda de sitio. */
    head?.push({
      /* vite-ssg pone lang="en" por defecto: esto es una web en español.
         Y recuperamos viewport-fit para el notch del iPhone. */
      htmlAttrs: { lang: "es" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" }
      ],
      script: [
        {
          type: "application/ld+json",
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITIO.nombre,
            alternateName: `${SITIO.nombre} · ${SITIO.lema}`,
            url: SITIO.url + "/",
            inLanguage: SITIO.idioma,
            description:
              "Mapa interactivo y gratuito de campings, zonas de acampada libre y áreas de autocaravanas en España, con la normativa de acampada de cada comunidad autónoma.",
            publisher: { "@type": "Organization", name: SITIO.nombre, url: SITIO.url + "/" }
          })
        }
      ]
    });
  }
);
