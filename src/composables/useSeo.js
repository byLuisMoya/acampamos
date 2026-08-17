import { useHead } from "@unhead/vue";
import { SITIO } from "../config.js";

/*
  Centraliza todo lo que necesita cada página para posicionar:
  título, descripción, canónica, Open Graph, Twitter y datos estructurados.
*/
export function useSeo({ titulo, descripcion, ruta = "/", imagen = "/og-acampamos.png", datos = [] }) {
  const tituloCompleto = ruta === "/" ? titulo : `${titulo} | ${SITIO.nombre}`;
  const canonica = SITIO.url + (ruta === "/" ? "/" : ruta);
  const urlImagen = SITIO.url + imagen;

  const scripts = (Array.isArray(datos) ? datos : [datos])
    .filter(Boolean)
    .map((bloque) => ({
      type: "application/ld+json",
      innerHTML: JSON.stringify(bloque)
    }));

  useHead({
    title: tituloCompleto,
    link: [{ rel: "canonical", href: canonica }],
    meta: [
      { name: "description", content: descripcion },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
      { name: "author", content: SITIO.autor },

      { property: "og:site_name", content: SITIO.nombre },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_ES" },
      { property: "og:title", content: tituloCompleto },
      { property: "og:description", content: descripcion },
      { property: "og:url", content: canonica },
      { property: "og:image", content: urlImagen },
      { property: "og:image:alt", content: `${SITIO.nombre} · ${SITIO.lema}` },

      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: tituloCompleto },
      { name: "twitter:description", content: descripcion },
      { name: "twitter:image", content: urlImagen }
    ],
    script: scripts
  });
}

/* Migas de pan en formato que entienden los buscadores */
export function migasJsonLd(pasos) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: pasos.map((paso, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: paso.nombre,
      item: SITIO.url + paso.ruta
    }))
  };
}
