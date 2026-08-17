/* Cada comunidad autónoma tiene su propia URL: son 18 páginas con contenido
   único, que es lo que de verdad posiciona en buscadores. */
export const rutas = [
  {
    path: "/",
    name: "mapa",
    component: () => import("./paginas/PaginaMapa.vue")
  },
  {
    path: "/normativa",
    name: "normativa",
    component: () => import("./paginas/PaginaNormativa.vue")
  },
  {
    path: "/normativa/:comunidad",
    name: "comunidad",
    component: () => import("./paginas/PaginaComunidad.vue")
  },
  {
    path: "/guia",
    name: "guia",
    component: () => import("./paginas/PaginaGuia.vue")
  },
  {
    path: "/:resto(.*)*",
    name: "noEncontrada",
    component: () => import("./paginas/PaginaNoEncontrada.vue")
  }
];

export { rutasEstaticas } from "./datos/rutas-estaticas.js";
