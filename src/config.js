/* Configuración global del sitio. La URL se puede cambiar sin tocar código:
   VITE_SITE_URL=https://acampamos.es npm run build */

export const SITIO = {
  nombre: "Acampamos",
  lema: "Campings y acampada libre en España",
  url: (import.meta.env.VITE_SITE_URL || "https://byluismoya.github.io/acampamos").replace(/\/$/, ""),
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

export const TIPOS = {
  pago: { nombre: "Camping de pago", icono: "⛺", color: "#2E5D3B" },
  libre: { nombre: "Acampada libre / gratuita", icono: "🌲", color: "#C2673F" },
  autocaravanas: { nombre: "Área de autocaravanas", icono: "🚐", color: "#4E7E9B" }
};

export const etiquetaServicio = (clave) => {
  const s = SERVICIOS.find((x) => x.clave === clave);
  return s ? `${s.icono} ${s.etiqueta}` : clave;
};
