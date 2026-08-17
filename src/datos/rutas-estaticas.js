import { NORMATIVA_CCAA } from "./normativa.js";

/* Todas las URLs que se generan como HTML estático.
   Lo usan el prerender (vite.config.js) y el generador del sitemap.
   Vive en datos/ y sin dependencias de Vue para que Node pueda importarlo. */
export const rutasEstaticas = [
  "/",
  "/normativa",
  "/guia",
  ...Object.keys(NORMATIVA_CCAA).map((clave) => `/normativa/${clave}`)
];
