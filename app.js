/* =========================================================
   Acampamos — lógica de la aplicación
   Mapa: Leaflet + teselas de OpenStreetMap (gratis, sin clave)
   Datos: Overpass API (OpenStreetMap) con caché local de 7 días
   Búsqueda de lugares y comunidad autónoma: Nominatim
   ========================================================= */

const CONFIG = {
  centroEspana: [40.1, -3.6],
  zoomInicial: 6,
  clave: "acampamos-datos-v1",
  caducidadDias: 7,
  maxLista: 120,
  overpass: [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter"
  ]
};

/* Consulta: campings y áreas de autocaravanas de toda España */
const CONSULTA_OVERPASS = `
[out:json][timeout:180];
area["ISO3166-1"="ES"][admin_level=2]->.es;
(
  nwr["tourism"="camp_site"](area.es);
  nwr["tourism"="caravan_site"](area.es);
);
out center tags;`;

/* Servicios que mostramos como filtro y como chips en la ficha */
const SERVICIOS = [
  { clave:"drinking_water",       etiqueta:"💧 Agua potable" },
  { clave:"toilets",              etiqueta:"🚻 Aseos" },
  { clave:"shower",               etiqueta:"🚿 Duchas" },
  { clave:"power_supply",         etiqueta:"🔌 Electricidad" },
  { clave:"internet_access",      etiqueta:"📶 Wifi" },
  { clave:"swimming_pool",        etiqueta:"🏊 Piscina" },
  { clave:"dog",                  etiqueta:"🐕 Mascotas" },
  { clave:"static_caravans",      etiqueta:"🛖 Bungalows" },
  { clave:"tents",                etiqueta:"⛺ Tiendas" },
  { clave:"caravans",             etiqueta:"🚐 Caravanas" },
  { clave:"sanitary_dump_station",etiqueta:"🚽 Vaciado químico" },
  { clave:"openfire",             etiqueta:"🔥 Fuego permitido" },
  { clave:"wheelchair",           etiqueta:"♿ Accesible" },
  { clave:"washing_machine",      etiqueta:"🧺 Lavandería" }
];

const EMOJI_TIPO = { pago:"⛺", libre:"🌲", autocaravanas:"🚐" };
const NOMBRE_TIPO = { pago:"Camping de pago", libre:"Acampada libre / gratuita", autocaravanas:"Área de autocaravanas" };

/* ---------------------------------------------------------
   Estado
   --------------------------------------------------------- */
const estado = {
  todos: [],
  visibles: [],
  tipos: new Set(["pago", "libre", "autocaravanas"]),
  servicios: new Set(),
  texto: "",
  posicionUsuario: null,
  seleccionado: null,
  esMuestra: false
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* ---------------------------------------------------------
   Mapa
   --------------------------------------------------------- */
const mapa = L.map("mapa", { zoomControl: true, minZoom: 5 })
  .setView(CONFIG.centroEspana, CONFIG.zoomInicial);

const capaMapa = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(mapa);

const capaRelieve = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
  maxZoom: 17,
  attribution: '© OpenStreetMap · <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)'
});

L.control.layers(
  { "🗺️ Mapa normal": capaMapa, "⛰️ Relieve y senderos": capaRelieve },
  null,
  { position: "topright" }
).addTo(mapa);

L.control.scale({ imperial: false, position: "bottomright" }).addTo(mapa);

const grupo = L.markerClusterGroup({
  maxClusterRadius: 55,
  showCoverageOnHover: false,
  spiderfyOnMaxZoom: true
});
mapa.addLayer(grupo);

function iconoDe(tipo) {
  return L.divIcon({
    className: "",
    html: `<div class="marcador ${tipo}"><span>${EMOJI_TIPO[tipo]}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 32],
    popupAnchor: [0, -30]
  });
}

/* ---------------------------------------------------------
   Carga de datos
   --------------------------------------------------------- */
function mostrarEstado(texto, cargando = false) {
  const el = $("#estado");
  el.textContent = texto;
  el.classList.toggle("cargando", cargando);
}

function leerCache() {
  try {
    const bruto = localStorage.getItem(CONFIG.clave);
    if (!bruto) return null;
    const { fecha, datos } = JSON.parse(bruto);
    const dias = (Date.now() - fecha) / 86400000;
    if (dias > CONFIG.caducidadDias || !Array.isArray(datos) || !datos.length) return null;
    return datos;
  } catch { return null; }
}

function guardarCache(datos) {
  try {
    localStorage.setItem(CONFIG.clave, JSON.stringify({ fecha: Date.now(), datos }));
  } catch { /* si no cabe, seguimos sin caché */ }
}

async function pedirOverpass() {
  let ultimoError;
  for (const url of CONFIG.overpass) {
    try {
      const respuesta = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(CONSULTA_OVERPASS)
      });
      if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
      const json = await respuesta.json();
      if (json.elements && json.elements.length) return json.elements;
      throw new Error("respuesta vacía");
    } catch (e) {
      ultimoError = e;
    }
  }
  throw ultimoError || new Error("Sin servidores disponibles");
}

/* Convierte un elemento de OpenStreetMap a nuestro formato interno */
function normalizar(el) {
  const t = el.tags || {};
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) return null;

  let tipo = "pago";
  if (t.tourism === "caravan_site") tipo = "autocaravanas";
  else if (t.fee === "no" || t.backcountry === "yes") tipo = "libre";

  const municipio = [t["addr:city"], t["addr:province"]].filter(Boolean).join(" · ");

  const servicios = SERVICIOS.filter(s => {
    const v = t[s.clave];
    return v && v !== "no" && v !== "none";
  }).map(s => s.etiqueta);

  return {
    id: el.type + "/" + el.id,
    tipo,
    nombre: t.name || t.operator || (tipo === "autocaravanas" ? "Área de autocaravanas sin nombre" : "Camping sin nombre"),
    lat, lon,
    municipio,
    direccion: [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" "),
    cp: t["addr:postcode"] || "",
    telefono: t.phone || t["contact:phone"] || "",
    web: t.website || t["contact:website"] || "",
    email: t.email || t["contact:email"] || "",
    estrellas: t.stars || "",
    horario: t.opening_hours || "",
    capacidad: t.capacity || "",
    tarifa: t.fee === "no" ? "Gratuito" : (t.fee === "yes" ? "De pago" : ""),
    nota: t.description || "",
    servicios
  };
}

/* Zonas de acampada gratuita curadas a mano: OSM apenas las tiene mapeadas,
   así que se añaden siempre encima de los datos de OpenStreetMap. */
function zonasCuradas() {
  return ZONAS_LIBRES.map(z => ({
    id: "curado/" + z.id,
    tipo: "libre",
    nombre: z.nombre,
    lat: z.lat, lon: z.lon,
    municipio: z.municipio || "",
    direccion: "", cp: "", telefono: "", web: "", email: "",
    estrellas: "", horario: "", capacidad: "",
    tarifa: "Gratuito o muy económico · permiso previo",
    nota: z.nota || "",
    gestor: z.gestor || "",
    servicios: z.servicios || [],
    curado: true
  }));
}

async function cargarDatos() {
  mostrarEstado("Buscando campings en toda España…", true);

  const cache = leerCache();
  if (cache) {
    estado.todos = cache.concat(zonasCuradas());
    mostrarEstado(`${estado.todos.length} sitios cargados (datos guardados en tu navegador).`);
    refrescar();
    return;
  }

  try {
    const elementos = await pedirOverpass();
    const datos = elementos.map(normalizar).filter(Boolean);
    // Fuera duplicados por nombre + coordenada redondeada
    const vistos = new Set();
    const limpios = datos.filter(d => {
      const clave = `${d.nombre}|${d.lat.toFixed(3)}|${d.lon.toFixed(3)}`;
      if (vistos.has(clave)) return false;
      vistos.add(clave);
      return true;
    });
    guardarCache(limpios);
    estado.todos = limpios.concat(zonasCuradas());
    mostrarEstado(`${estado.todos.length} campings y zonas encontrados en España.`);
  } catch (e) {
    estado.esMuestra = true;
    estado.todos = DATOS_MUESTRA.map(d => ({
      ...d, servicios: [],
      municipio: d.municipio || "", direccion: "", telefono: "", web: "",
      tarifa: d.tipo === "libre" ? "Gratuito" : "", horario: "", capacidad: "", estrellas: ""
    }));
    mostrarEstado("Sin conexión con OpenStreetMap: mostrando datos de muestra.");
  }
  refrescar();
}

/* ---------------------------------------------------------
   Filtrado y pintado
   --------------------------------------------------------- */
function distanciaKm(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
  const x = Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function pasaFiltros(d) {
  if (!estado.tipos.has(d.tipo)) return false;
  if (estado.texto) {
    const texto = (d.nombre + " " + d.municipio).toLowerCase();
    if (!texto.includes(estado.texto)) return false;
  }
  for (const s of estado.servicios) {
    if (!d.servicios.includes(s)) return false;
  }
  return true;
}

function refrescar() {
  estado.visibles = estado.todos.filter(pasaFiltros);

  grupo.clearLayers();
  const marcadores = estado.visibles.map(d => {
    const m = L.marker([d.lat, d.lon], { icon: iconoDe(d.tipo), title: d.nombre });
    m.bindPopup(`
      <h4>${escapar(d.nombre)}</h4>
      <div><span class="tag ${d.tipo}">${NOMBRE_TIPO[d.tipo]}</span></div>
      ${d.municipio ? `<p style="margin:6px 0 0;font-size:.85rem">📍 ${escapar(d.municipio)}</p>` : ""}
      <a class="mini-boton" href="#" data-abrir="${d.id}">Ver ficha completa →</a>
    `);
    m.on("popupopen", (ev) => {
      const enlace = ev.popup.getElement().querySelector("[data-abrir]");
      if (enlace) enlace.addEventListener("click", (e) => { e.preventDefault(); abrirFicha(d); });
    });
    d._marcador = m;
    return m;
  });
  grupo.addLayers(marcadores);

  pintarLista();
}

function pintarLista() {
  const lista = $("#lista");
  const centro = estado.posicionUsuario || [mapa.getCenter().lat, mapa.getCenter().lng];
  const limites = mapa.getBounds();

  let enPantalla = estado.visibles.filter(d => limites.contains([d.lat, d.lon]));
  if (!enPantalla.length) enPantalla = estado.visibles;

  const ordenados = enPantalla
    .map(d => ({ d, km: distanciaKm(centro, [d.lat, d.lon]) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, CONFIG.maxLista);

  lista.innerHTML = ordenados.map(({ d, km }) => `
    <li data-id="${d.id}">
      <span class="emoji">${EMOJI_TIPO[d.tipo]}</span>
      <div>
        <h4>${escapar(d.nombre)}</h4>
        <p>
          <span class="tag ${d.tipo}">${NOMBRE_TIPO[d.tipo]}</span>
          ${d.municipio ? " · " + escapar(d.municipio) : ""}
        </p>
        <p class="dist">${km < 1 ? Math.round(km * 1000) + " m" : km.toFixed(1) + " km"} desde el centro del mapa</p>
      </div>
    </li>
  `).join("") || `<li style="cursor:default"><span class="emoji">🤷</span><div><h4>Nada por aquí</h4><p>Prueba a mover el mapa, alejar el zoom o quitar filtros.</p></div></li>`;

  lista.querySelectorAll("li[data-id]").forEach(li => {
    li.addEventListener("click", () => {
      const d = estado.todos.find(x => x.id === li.dataset.id);
      if (!d) return;
      mapa.flyTo([d.lat, d.lon], Math.max(mapa.getZoom(), 14), { duration: .8 });
      abrirFicha(d);
      $("#panel").classList.remove("abierto");
    });
  });

  const total = estado.visibles.length;
  $("#listaPie").textContent = estado.esMuestra
    ? "Datos de muestra sin conexión · mueve el mapa para ver otros sitios"
    : `Mostrando ${ordenados.length} de ${total} sitios que cumplen tus filtros`;
}

/* ---------------------------------------------------------
   Ficha de detalle
   --------------------------------------------------------- */
function escapar(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fila(dt, dd) { return dd ? `<dt>${dt}</dt><dd>${dd}</dd>` : ""; }

async function abrirFicha(d) {
  estado.seleccionado = d;
  const ficha = $("#ficha");
  const web = d.web ? (d.web.startsWith("http") ? d.web : "https://" + d.web) : "";

  $("#fichaContenido").innerHTML = `
    <h2>${EMOJI_TIPO[d.tipo]} ${escapar(d.nombre)}</h2>
    <p class="sub"><span class="tag ${d.tipo}">${NOMBRE_TIPO[d.tipo]}</span>
      ${d.municipio ? " · " + escapar(d.municipio) : ""}</p>

    ${d.nota ? `<p style="font-size:.92rem;line-height:1.5">${escapar(d.nota)}</p>` : ""}

    ${d.curado ? `<p style="font-size:.84rem;background:#FBF0D6;border:2px solid var(--mostaza);
      border-radius:12px;padding:9px 11px;line-height:1.45;margin:10px 0 0">
      📌 Zona oficial añadida a mano por Acampamos. <strong>Ubicación aproximada</strong> y condiciones
      orientativas: confirma plazas, fechas y permiso en la web del organismo gestor antes de ir.</p>` : ""}

    <div class="bloque">
      <h3>Información</h3>
      <dl>
        ${fila("Gestiona", escapar(d.gestor || ""))}
        ${fila("Dirección", escapar([d.direccion, d.cp].filter(Boolean).join(", ")))}
        ${fila("Teléfono", d.telefono ? `<a href="tel:${escapar(d.telefono)}">${escapar(d.telefono)}</a>` : "")}
        ${fila("Web", web ? `<a href="${escapar(web)}" target="_blank" rel="noopener">${escapar(web.replace(/^https?:\/\//, "").slice(0, 34))}</a>` : "")}
        ${fila("Email", d.email ? `<a href="mailto:${escapar(d.email)}">${escapar(d.email)}</a>` : "")}
        ${fila("Categoría", d.estrellas ? escapar(d.estrellas) + " ⭐" : "")}
        ${fila("Plazas", escapar(d.capacidad))}
        ${fila("Apertura", escapar(d.horario))}
        ${fila("Tarifa", escapar(d.tarifa))}
        ${fila("Coordenadas", `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`)}
      </dl>
      ${(!d.telefono && !web && !d.direccion) ? `<p style="font-size:.85rem;color:var(--tinta-suave);margin:8px 0 0">
        ℹ️ OpenStreetMap no tiene más datos de este sitio. Búscalo por su nombre para confirmar precios y horarios.</p>` : ""}
    </div>

    ${d.servicios.length ? `
    <div class="bloque">
      <h3>Servicios</h3>
      <div class="servicios">${d.servicios.map(s => `<span class="servicio">${s}</span>`).join("")}</div>
    </div>` : ""}

    <div class="acciones">
      <a class="accion" target="_blank" rel="noopener"
         href="https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lon}">🚗 Cómo llegar</a>
      <a class="accion secundaria" target="_blank" rel="noopener"
         href="https://www.google.com/search?q=${encodeURIComponent(d.nombre + " camping " + (d.municipio || "España"))}">🔎 Precios y opiniones</a>
      <a class="accion terciaria" target="_blank" rel="noopener"
         href="https://www.openstreetmap.org/?mlat=${d.lat}&mlon=${d.lon}#map=16/${d.lat}/${d.lon}">🗺️ Ver en OSM</a>
    </div>

    <div class="caja-normativa" id="cajaNormativa">
      <h3>📜 Normativa de acampada en esta zona</h3>
      <p id="textoNormativa">Comprobando la comunidad autónoma…</p>
    </div>
  `;
  ficha.hidden = false;

  // ¿En qué comunidad autónoma está? Lo preguntamos a Nominatim solo al abrir la ficha.
  const clave = await comunidadDe(d.lat, d.lon);
  const caja = $("#textoNormativa");
  if (!caja) return;
  if (clave && NORMATIVA_CCAA[clave]) {
    const n = NORMATIVA_CCAA[clave];
    caja.innerHTML = `<strong>${escapar(n.nombre)}:</strong> ${escapar(n.resumen)}
      <br><a href="#" data-ccaa="${clave}">Ver la normativa completa de ${escapar(n.nombre)} →</a>`;
    caja.querySelector("a").addEventListener("click", (e) => {
      e.preventDefault();
      cambiarVista("normativa");
      $("#selectorCCAA").value = clave;
      pintarNormativa(clave);
    });
  } else {
    caja.innerHTML = `No hemos podido identificar la comunidad autónoma.
      <a href="#" id="irNormativa">Consulta la pestaña Normativa →</a>`;
    caja.querySelector("#irNormativa")?.addEventListener("click", (e) => {
      e.preventDefault(); cambiarVista("normativa");
    });
  }
}

const cacheCCAA = new Map();
async function comunidadDe(lat, lon) {
  const clave = lat.toFixed(2) + "," + lon.toFixed(2);
  if (cacheCCAA.has(clave)) return cacheCCAA.get(clave);
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=8&addressdetails=1&accept-language=es&lat=${lat}&lon=${lon}`;
    const r = await fetch(url);
    const j = await r.json();
    const estadoNombre = j.address?.state || j.address?.region || j.address?.["ISO3166-2-lvl4"] || "";
    const normal = estadoNombre.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    const resultado = ALIAS_CCAA[normal] || null;
    cacheCCAA.set(clave, resultado);
    return resultado;
  } catch {
    return null;
  }
}

$("#fichaCerrar").addEventListener("click", () => { $("#ficha").hidden = true; });

/* ---------------------------------------------------------
   Buscador
   --------------------------------------------------------- */
let temporizador;
$("#busqueda").addEventListener("input", (e) => {
  estado.texto = e.target.value.trim().toLowerCase();
  clearTimeout(temporizador);
  temporizador = setTimeout(refrescar, 220);
});

$("#busqueda").addEventListener("keydown", async (e) => {
  if (e.key !== "Enter") return;
  const consulta = e.target.value.trim();
  if (consulta.length < 3) return;
  // Si el texto no encuentra campings, lo tratamos como un lugar y volamos allí
  mostrarEstado(`Buscando «${consulta}» en el mapa…`, true);
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=es&accept-language=es&q=${encodeURIComponent(consulta)}`;
    const r = await fetch(url);
    const [lugar] = await r.json();
    if (lugar) {
      mapa.flyTo([+lugar.lat, +lugar.lon], 11, { duration: 1 });
      mostrarEstado(`📍 ${lugar.display_name.split(",").slice(0, 2).join(",")}`);
    } else {
      mostrarEstado("No hemos encontrado ese lugar. Prueba con otro nombre.");
    }
  } catch {
    mostrarEstado("No se ha podido buscar el lugar (sin conexión).");
  }
});

/* Cerca de mí */
$("#btnCerca").addEventListener("click", () => {
  if (!navigator.geolocation) {
    mostrarEstado("Tu navegador no permite geolocalización.");
    return;
  }
  mostrarEstado("Buscando tu posición…", true);
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const p = [pos.coords.latitude, pos.coords.longitude];
      estado.posicionUsuario = p;
      mapa.flyTo(p, 11, { duration: 1 });
      L.circleMarker(p, { radius: 9, color: "#C2673F", fillColor: "#E0A32E", fillOpacity: .9, weight: 3 })
        .addTo(mapa).bindPopup("Estás aquí 📍");
      mostrarEstado("Mostrando lo que tienes más cerca.");
    },
    () => mostrarEstado("No has dado permiso de ubicación. Puedes buscar por nombre."),
    { enableHighAccuracy: true, timeout: 8000 }
  );
});

/* ---------------------------------------------------------
   Filtros
   --------------------------------------------------------- */
$$(".chips-tipo input").forEach(input => {
  input.addEventListener("change", () => {
    const tipo = input.dataset.tipo;
    input.checked ? estado.tipos.add(tipo) : estado.tipos.delete(tipo);
    refrescar();
  });
});

const contenedorServicios = $("#chipsServicios");
contenedorServicios.innerHTML = SERVICIOS
  .map(s => `<button class="chip-mini" data-servicio="${s.etiqueta}">${s.etiqueta}</button>`).join("");

contenedorServicios.addEventListener("click", (e) => {
  const boton = e.target.closest(".chip-mini");
  if (!boton) return;
  const servicio = boton.dataset.servicio;
  boton.classList.toggle("activo");
  boton.classList.contains("activo") ? estado.servicios.add(servicio) : estado.servicios.delete(servicio);
  refrescar();
});

$("#btnLimpiar").addEventListener("click", () => {
  estado.servicios.clear();
  estado.texto = "";
  $("#busqueda").value = "";
  $$(".chip-mini").forEach(b => b.classList.remove("activo"));
  $$(".chips-tipo input").forEach(i => { i.checked = true; estado.tipos.add(i.dataset.tipo); });
  refrescar();
});

/* La lista se recalcula al mover el mapa */
let temporizadorMapa;
mapa.on("moveend zoomend", () => {
  clearTimeout(temporizadorMapa);
  temporizadorMapa = setTimeout(pintarLista, 180);
});

/* Panel deslizante en móvil */
$("#btnListaMovil").addEventListener("click", () => {
  const panel = $("#panel");
  const abierto = panel.classList.toggle("abierto");
  $("#btnListaMovil").textContent = abierto ? "🗺️ Ver mapa" : "📋 Ver lista";
});

/* ---------------------------------------------------------
   Vistas (pestañas)
   --------------------------------------------------------- */
function cambiarVista(nombre) {
  $$(".vista").forEach(v => v.classList.toggle("activa", v.id === "vista-" + nombre));
  $$(".pestana").forEach(p => p.classList.toggle("activa", p.dataset.vista === nombre));
  if (nombre === "mapa") setTimeout(() => mapa.invalidateSize(), 60);
  window.scrollTo(0, 0);
}

$$(".pestana").forEach(p => p.addEventListener("click", () => cambiarVista(p.dataset.vista)));
$("#btnInicio").addEventListener("click", (e) => { e.preventDefault(); cambiarVista("mapa"); });

/* ---------------------------------------------------------
   Sección de normativa
   --------------------------------------------------------- */
$("#reglasGenerales").innerHTML = NORMATIVA_GENERAL.map((r, i) => `
  <article class="tarjeta ${["", "roja", "amarilla", "azul"][i % 4]}">
    <h3>${r.icono} ${escapar(r.titulo)}</h3>
    <p>${escapar(r.texto)}</p>
  </article>`).join("");

const selector = $("#selectorCCAA");
selector.innerHTML = `<option value="">— Selecciona —</option>` + Object.entries(NORMATIVA_CCAA)
  .sort((a, b) => a[1].nombre.localeCompare(b[1].nombre, "es"))
  .map(([clave, n]) => `<option value="${clave}">${n.nombre}</option>`).join("");

selector.addEventListener("change", () => pintarNormativa(selector.value));

const ETIQUETA_ESTADO = {
  prohibida: "🚫 Acampada libre prohibida",
  regulada: "⚠️ Prohibida, con excepciones reguladas",
  permitida: "✅ Zonas gratuitas con permiso previo"
};

function pintarNormativa(clave) {
  const destino = $("#fichaNormativa");
  if (!clave || !NORMATIVA_CCAA[clave]) { destino.innerHTML = ""; return; }
  const n = NORMATIVA_CCAA[clave];
  const busqueda = `https://www.google.com/search?q=${encodeURIComponent(n.norma)}`;
  const permisos = PERMISOS_CCAA[clave] || [];

  destino.innerHTML = `
    <article class="ficha-ccaa">
      <h2>${escapar(n.nombre)}</h2>
      <span class="semaforo ${n.estado}">${ETIQUETA_ESTADO[n.estado]}</span>
      <p style="font-size:1rem;line-height:1.6;margin-top:0">${escapar(n.resumen)}</p>
      <div class="filas-normativa">
        ${n.filas.map(([ico, titulo, texto]) => `
          <div class="fila">
            <div class="ico">${ico}</div>
            <div><h4>${escapar(titulo)}</h4><p>${escapar(texto)}</p></div>
          </div>`).join("")}
      </div>
      ${permisos.length ? `
      <div class="bloque" style="border-top:2px dashed var(--borde);padding-top:12px;margin-top:14px">
        <h3 style="font-family:var(--fuente-titulo);font-size:1.05rem;margin:0 0 8px">🎫 Dónde pedir permiso</h3>
        <div class="servicios">
          ${permisos.map(p => `<a class="servicio" style="text-decoration:none"
             href="https://www.google.com/search?q=${encodeURIComponent(p.busqueda)}"
             target="_blank" rel="noopener">${escapar(p.texto)} →</a>`).join("")}
        </div>
      </div>` : ""}

      <div class="bloque" style="border-top:2px dashed var(--borde);padding-top:12px;margin-top:14px">
        <p style="margin:0 0 8px;font-size:.9rem"><strong>Norma de referencia:</strong> ${escapar(n.norma)}</p>
        <a class="accion" style="display:inline-block" href="${busqueda}" target="_blank" rel="noopener">
          🔎 Comprobar la normativa vigente</a>
      </div>
    </article>`;
  destino.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------------------------------------------------------
   Arranque
   --------------------------------------------------------- */
cargarDatos();
