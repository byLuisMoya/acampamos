<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { MAPA, TIPOS } from "../config.js";

const props = defineProps({
  sitios: { type: Array, default: () => [] },
  objetivo: { type: Object, default: null }
});
const emit = defineEmits(["seleccionar", "mover", "listo", "toque"]);

const contenedor = ref(null);
const mapa = shallowRef(null);
const grupo = shallowRef(null);
let L = null;
let marcaUsuario = null;
let observador = null;

/* Leaflet solo se carga en el navegador: durante el prerender no existe window. */
onMounted(async () => {
  L = (await import("leaflet")).default;
  await import("leaflet.markercluster");

  const m = L.map(contenedor.value, {
    zoomControl: true,
    minZoom: 5,
    preferCanvas: false,

    /* Zoom continuo en vez de a saltos: el mapa se queda donde lo dejes, en
       7,4 o en 12,8. Los botones + / − y el doble clic siguen moviendo un
       nivel entero, que es lo que uno espera al pulsar un botón. */
    zoomSnap: 0,
    zoomDelta: 1,
    /* La rueda la llevamos nosotros, más abajo. */
    scrollWheelZoom: false
  });

  /* Encajamos la península y Baleares en la pantalla: así se ve bien tanto en
     un móvil vertical como en un monitor ancho. Canarias se alcanza buscando. */
  m.fitBounds(L.latLngBounds(MAPA.encuadreEspana), { padding: [12, 12] });

  const normal = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(m);

  const relieve = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    maxZoom: 17,
    attribution: '© OpenStreetMap · <a href="https://opentopomap.org">OpenTopoMap</a>'
  });

  /* Abajo a la izquierda: arriba a la derecha se solapaba con la ficha */
  L.control.layers({ "🗺️ Mapa normal": normal, "⛰️ Relieve y senderos": relieve }, null, {
    position: "topleft"
  }).addTo(m);
  L.control.scale({ imperial: false, position: "bottomright" }).addTo(m);

  grupo.value = L.markerClusterGroup({
    maxClusterRadius: 55,
    showCoverageOnHover: false,
    chunkedLoading: true,
    chunkInterval: 120
  });
  m.addLayer(grupo.value);

  m.on("moveend zoomend", avisarMovimiento);

  /* Un toque limpio en el mapa, para que quien escuche pueda cerrar la hoja
     de la lista. Nos apoyamos en el click de Leaflet, que ya sabe distinguir
     un toque de un arrastre y no llega desde sus controles. */
  m.on("click", (evento) => {
    if (m.dragging?.moved()) return;
    if (evento.originalEvent?.target?.closest?.(".leaflet-marker-icon")) return;
    emit("toque");
  });
  mapa.value = m;

  contenedor.value.addEventListener("wheel", alGirar, { passive: false });

  /* Si cambia el tamaño (girar el móvil, abrir la lista, ocultarse la barra
     del navegador) Leaflet tiene que recalcular o quedan huecos sin teselas. */
  observador = new ResizeObserver(() => m.invalidateSize({ animate: false }));
  observador.observe(contenedor.value);

  pintar(props.sitios);
  avisarMovimiento();
  emit("listo");
});

onBeforeUnmount(() => {
  if (fotograma !== null) cancelAnimationFrame(fotograma);
  contenedor.value?.removeEventListener("wheel", alGirar);
  observador?.disconnect();
  mapa.value?.remove();
  mapa.value = null;
});

/* --- Zoom de rueda propio ------------------------------------------------
   El de Leaflet no servía por dos motivos que se tapaban entre sí:

   · descarta cualquier giro que llegue mientras anima el anterior
     (`_tryAnimatedZoom` sale en seco si `_animatingZoom`, y la animación dura
     250 ms), así que el zoom topaba en cuatro pasos por segundo por mucho que
     girases;
   · y normaliza el giro dividiéndolo por `devicePixelRatio * 3` en macOS, o
     sea por 6 en una pantalla Retina, lo que dejaba cada muesca en la sexta
     parte de lo que parecía.

   Con `zoomSnap: 1` no se veía ninguno de los dos, porque redondeaba hacia
   arriba y cualquier resto valía un nivel entero. Aquí no se descarta nada:
   cada giro suma a un zoom objetivo y el mapa se acerca a él fotograma a
   fotograma, así que una muesca se ve fluida y un gesto largo de trackpad va
   tan rápido como lo hagas.

   Durante el gesto movemos el mapa con `_move`, que recoloca teselas y
   marcadores pero no dispara `moveend`: si no, los grupos de marcadores se
   recalcularían sesenta veces por segundo. Al parar, `_moveEnd` cierra el
   movimiento y ahí sí se cargan teselas y se reagrupan los marcadores. */
const PX_POR_NIVEL = 110;   // una muesca de ratón son ~100-120 px: un nivel
const TOPE_POR_GIRO = 2;    // ni un manotazo en el trackpad debe volar el mapa
const ACERCAMIENTO = 0.3;   // fracción del camino que se recorre por fotograma

let objetivo = null;
let ancla = null;
let fotograma = null;

/* Nos saltamos el getWheelDelta de Leaflet a propósito: en píxeles de CSS los
   navegadores son razonablemente parecidos, y así el zoom no depende de la
   densidad de la pantalla. */
function nivelesDeGiro(evento) {
  const px =
    /* Firefox mide en líneas: tres por muesca. A 33 px la línea, una muesca
       suya vale lo mismo que la de Chrome, que informa ~100 px. */
    evento.deltaMode === 1 ? evento.deltaY * 33 :
    evento.deltaMode === 2 ? evento.deltaY * 400 :  // páginas
    evento.deltaY;                                  // píxeles
  const niveles = -px / PX_POR_NIVEL;
  return Math.max(-TOPE_POR_GIRO, Math.min(TOPE_POR_GIRO, niveles));
}

function alGirar(evento) {
  const m = mapa.value;
  if (!m) return;
  evento.preventDefault();
  /* Mientras arrastras, manda el arrastre */
  if (m.dragging?.moving?.()) return;

  const niveles = nivelesDeGiro(evento);
  if (!niveles) return;

  /* El punto bajo el cursor es el que se queda quieto */
  ancla = m.mouseEventToContainerPoint(evento);
  objetivo = Math.max(
    m.getMinZoom(),
    Math.min(m.getMaxZoom(), (objetivo ?? m.getZoom()) + niveles)
  );

  if (fotograma === null) {
    m._moveStart(true, false);
    fotograma = requestAnimationFrame(acercarse);
  }
}

/* Centro que deja el punto de anclaje donde está al cambiar de zoom: es la
   misma cuenta que hace setZoomAround, que aquí no podemos usar porque cierra
   el movimiento en cada llamada. */
function centroAnclado(m, zoom) {
  const escala = m.getZoomScale(zoom);
  const mitad = m.getSize().divideBy(2);
  const desvio = ancla.subtract(mitad).multiplyBy(1 - 1 / escala);
  return m.containerPointToLatLng(mitad.add(desvio));
}

function acercarse() {
  const m = mapa.value;
  if (!m || objetivo === null) return pararGesto();

  /* Si te pones a arrastrar en mitad del gesto, manda el arrastre: soltamos el
     fotograma y ya lo cierra él, que su dragend acaba disparando moveend.

     Preguntamos por `moving()`, que es lo que está pasando ahora, y no por
     `moved()`, que se queda en true hasta el siguiente mousedown. Como la
     rueda no trae mousedown, con `moved()` la rueda se quedaba muerta después
     de cualquier arrastre: el primer fotograma del gesto veía un arrastre que
     ya había terminado y se iba sin mover el mapa. */
  if (m.dragging?.moving?.()) {
    fotograma = null;
    objetivo = null;
    return;
  }

  const queda = objetivo - m.getZoom();
  if (Math.abs(queda) < 0.005) {
    m._move(centroAnclado(m, objetivo), objetivo);
    return pararGesto();
  }

  const zoom = m.getZoom() + queda * ACERCAMIENTO;
  m._move(centroAnclado(m, zoom), zoom);
  fotograma = requestAnimationFrame(acercarse);
}

function pararGesto() {
  fotograma = null;
  objetivo = null;
  mapa.value?._moveEnd(true);
}

function avisarMovimiento() {
  const m = mapa.value;
  if (!m) return;
  const c = m.getCenter();
  emit("mover", { centro: [c.lat, c.lng], limites: m.getBounds(), zoom: m.getZoom() });
}

function icono(tipo) {
  return L.divIcon({
    className: "",
    html: `<div class="marcador ${tipo}"><span>${TIPOS[tipo]?.icono || "⛺"}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 32],
    popupAnchor: [0, -30]
  });
}

function pintar(sitios) {
  if (!grupo.value || !L) return;
  grupo.value.clearLayers();

  const marcadores = sitios.map((s) => {
    const marca = L.marker([s.lat, s.lon], { icon: icono(s.tipo), title: s.nombre });
    marca.on("click", () => emit("seleccionar", s));
    return marca;
  });

  grupo.value.addLayers(marcadores);
}

watch(() => props.sitios, (nuevos) => pintar(nuevos));

/* El panel pide volar a un sitio o a un lugar buscado */
watch(
  () => props.objetivo,
  (destino) => {
    const m = mapa.value;
    if (!m || !destino) return;

    m.flyTo([destino.lat, destino.lon], destino.zoom || Math.max(m.getZoom(), 14), { duration: 0.8 });

    if (destino.marcarUsuario) {
      marcaUsuario?.remove();
      marcaUsuario = L.circleMarker([destino.lat, destino.lon], {
        radius: 9,
        color: "#C2673F",
        fillColor: "#E0A32E",
        fillOpacity: 0.9,
        weight: 3
      })
        .addTo(m)
        .bindPopup("Estás aquí 📍");
    }
  }
);
</script>

<template>
  <div ref="contenedor" id="mapa" role="application" aria-label="Mapa de campings y zonas de acampada de España"></div>
</template>
