/* Configuración global del sitio. La URL se puede cambiar sin tocar código:
   VITE_SITE_URL=https://acampamos.es npm run build */

export const SITIO = {
  nombre: "Acampamos",
  lema: "Campings y acampada libre en España",
  url: (import.meta.env.VITE_SITE_URL || "https://acampamos.onrender.com").replace(/\/$/, ""),
  idioma: "es-ES",
  autor: "byLuisMoya"
};

export const MAPA = {
  centroEspana: [40.1, -3.6],
  zoomInicial: 6,
  encuadreEspana: [[35.9, -9.6], [43.9, 4.4]],
  maxLista: 120,
  catalogo: "datos/campings.json"
};

/* Etiquetas de OpenStreetMap que enseñamos como servicios */
export const SERVICIOS = [
  { clave: "drinking_water", etiqueta: "Agua potable", icono: "💧" },
  { clave: "toilets", etiqueta: "Aseos", icono: "🚻" },
  { clave: "shower", etiqueta: "Duchas", icono: "🚿" },
  { clave: "power_supply", etiqueta: "Electricidad", icono: "🔌" },
  { clave: "internet_access", etiqueta: "Wifi", icono: "📶" },
  { clave: "swimming_pool", etiqueta: "Piscina", icono: "🏊" },
  { clave: "dog", etiqueta: "Mascotas", icono: "🐕" },
  { clave: "static_caravans", etiqueta: "Bungalows", icono: "🛖" },
  { clave: "tents", etiqueta: "Tiendas", icono: "⛺" },
  { clave: "caravans", etiqueta: "Caravanas", icono: "🚐" },
  { clave: "sanitary_dump_station", etiqueta: "Vaciado químico", icono: "🚽" },
  { clave: "openfire", etiqueta: "Fuego permitido", icono: "🔥" },
  { clave: "wheelchair", etiqueta: "Accesible", icono: "♿" },
  { clave: "washing_machine", etiqueta: "Lavandería", icono: "🧺" }
];

/* «corto» es el nombre que se ve en los filtros del móvil, donde el largo
   obligaba a apilar los tres chips y le robaba media pantalla a la lista. */
export const TIPOS = {
  pago: { nombre: "Camping de pago", corto: "De pago", icono: "⛺", color: "#2E5D3B" },
  libre: { nombre: "Acampada libre / gratuita", corto: "Libre", icono: "🌲", color: "#C2673F" },
  autocaravanas: { nombre: "Área de autocaravanas", corto: "Autocaravanas", icono: "🚐", color: "#4E7E9B" }
};

/* Buscar «avila» tiene que encontrar «Ávila»: comparamos siempre en
   minúsculas y sin tildes, separando la letra de su acento (NFD) y tirando
   el acento. La ñ queda como n, y por eso hay que normalizar los dos lados
   de la comparación, nunca solo lo que escribe la gente. */
export const sinTildes = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const etiquetaServicio = (clave) => {
  const s = SERVICIOS.find((x) => x.clave === clave);
  return s ? `${s.icono} ${s.etiqueta}` : clave;
};
