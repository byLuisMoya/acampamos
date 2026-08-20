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

    /* Zoom continuo en vez de a saltos.
       Leaflet solo se para en niveles enteros (zoomSnap: 1), así que con la
       rueda o pellizcando pegaba un brinco de golpe. Con zoomSnap a 0 se queda
       donde lo dejes, en 7,4 o en 12,8, y el movimiento acompaña al gesto.
       Los botones + / − y el doble clic siguen moviendo un nivel entero, que
       es lo que uno espera al pulsar un botón. */
    zoomSnap: 0,
    zoomDelta: 1,
    /* Suave no es lento. Con zoomSnap a 1, Leaflet redondeaba hacia arriba lo
       que pedía la rueda, así que cualquier muesca subía un nivel entero: de
       ahí venían el escalón y la sensación de velocidad. Sin redondeo queda el
       valor real, que es más pequeño, y hay que compensarlo pidiendo menos
       píxeles de rueda por nivel. Con 45, una muesca mueve ~1,4 niveles: algo
       más que el salto entero de antes, pero repartido. */
    wheelPxPerZoomLevel: 45,
    wheelDebounceTime: 20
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

  /* Si cambia el tamaño (girar el móvil, abrir la lista, ocultarse la barra
     del navegador) Leaflet tiene que recalcular o quedan huecos sin teselas. */
  observador = new ResizeObserver(() => m.invalidateSize({ animate: false }));
  observador.observe(contenedor.value);

  pintar(props.sitios);
  avisarMovimiento();
  emit("listo");
});

onBeforeUnmount(() => {
  observador?.disconnect();
  mapa.value?.remove();
  mapa.value = null;
});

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
