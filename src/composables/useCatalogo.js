import { ref, shallowRef } from "vue";
import { MAPA } from "../config.js";
import { ZONAS_LIBRES } from "../datos/zonas-libres.js";
import { DATOS_MUESTRA } from "../datos/muestra.js";

/*
  Carga el catálogo de campings una sola vez y lo comparte entre componentes.

  Los datos son un JSON estático generado por scripts/actualizar_datos.py:
  la web NO llama a Overpass en tiempo real porque es lento y falla a menudo.
*/
const sitios = shallowRef([]);
const cargando = ref(false);
const error = ref("");
const meta = ref({ generado: "", total: 0 });
let promesa = null;

/* Las zonas oficiales de acampada gratuita apenas están en OpenStreetMap,
   así que las mantenemos a mano y se añaden siempre. */
function zonasCuradas() {
  return ZONAS_LIBRES.map((z) => ({
    id: "curado/" + z.id,
    tipo: "libre",
    nombre: z.nombre,
    lat: z.lat,
    lon: z.lon,
    municipio: z.municipio || "",
    ccaa: z.ccaa || "",
    gestor: z.gestor || "",
    nota: z.nota || "",
    tarifa: "Gratuito o muy económico · permiso previo",
    servicios: z.servicios || [],
    curado: true
  }));
}

function deMuestra() {
  return DATOS_MUESTRA.map((d) => ({
    ...d,
    servicios: [],
    tarifa: d.tipo === "libre" ? "Gratuito" : ""
  }));
}

export function useCatalogo() {
  function cargar() {
    if (promesa) return promesa;
    cargando.value = true;
    error.value = "";

    const url = import.meta.env.BASE_URL + MAPA.catalogo;
    promesa = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((catalogo) => {
        meta.value = { generado: catalogo.generado, total: catalogo.total };
        sitios.value = catalogo.sitios.concat(zonasCuradas());
      })
      .catch((e) => {
        // Último recurso: unos pocos sitios conocidos para que la web sirva de algo.
        error.value = e.message;
        sitios.value = deMuestra().concat(zonasCuradas());
      })
      .finally(() => {
        cargando.value = false;
      });

    return promesa;
  }

  return { sitios, cargando, error, meta, cargar };
}
