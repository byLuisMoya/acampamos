<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import MapaLeaflet from "../componentes/MapaLeaflet.vue";
import PanelBusqueda from "../componentes/PanelBusqueda.vue";
import FichaSitio from "../componentes/FichaSitio.vue";
import { useCatalogo } from "../composables/useCatalogo.js";
import { migasJsonLd, useSeo } from "../composables/useSeo.js";
import { MAPA, SITIO, sinTildes, TIPOS } from "../config.js";

const { sitios, cargando, error, cargar } = useCatalogo();

const tipos = ref({ pago: true, libre: true, autocaravanas: true });
const servicios = ref([]);
const texto = ref("");
const seleccionado = shallowRef(null);
const objetivo = shallowRef(null);
const centro = ref(MAPA.centroEspana);
const limites = shallowRef(null);
const panelAbierto = ref(false);
const panelExpandido = ref(false);
const mensaje = ref("Cargando el mapa de España…");

/* --- Botón atrás del móvil ---------------------------------------------
   En móvil la lista y la ficha son hojas que tapan el mapa. Lo natural es
   que el botón atrás las cierre en vez de sacarte de la web, así que al
   abrir una añadimos una entrada al historial y la consumimos al cerrar. */
const esMovil = () => window.matchMedia("(max-width: 900px)").matches;
let entradaEnHistorial = false;
let ignorarVuelta = false;

function abrirCapa() {
  if (entradaEnHistorial || !esMovil()) return;
  entradaEnHistorial = true;
  history.pushState({ acampamosCapa: true }, "");
}

function soltarCapa() {
  if (!entradaEnHistorial) return;
  entradaEnHistorial = false;
  ignorarVuelta = true;
  history.back();
}

function alVolverAtras() {
  if (ignorarVuelta) {
    ignorarVuelta = false;
    return;
  }
  entradaEnHistorial = false;
  panelAbierto.value = false;
  seleccionado.value = null;
}

onMounted(() => {
  window.addEventListener("popstate", alVolverAtras);
  cargar().then(() => {
    mensaje.value = error.value
      ? "No se ha podido cargar el catálogo: mostrando unos pocos sitios de ejemplo."
      : `${sitios.value.length.toLocaleString("es-ES")} campings y zonas en toda España.`;
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("popstate", alVolverAtras);
  if (entradaEnHistorial) entradaEnHistorial = false;
});

/* --- Filtrado --- */
const filtrados = computed(() => {
  const busqueda = sinTildes(texto.value.trim());
  const pedidos = servicios.value;

  return sitios.value.filter((s) => {
    if (!tipos.value[s.tipo]) return false;
    if (busqueda && !sinTildes([s.nombre, s.municipio, s.provincia].filter(Boolean).join(" ")).includes(busqueda))
      return false;
    if (pedidos.length) {
      const suyos = s.servicios || [];
      for (const p of pedidos) if (!suyos.includes(p)) return false;
    }
    return true;
  });
});

function distanciaKm(a, b) {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/* Lo que se ve en pantalla, ordenado por cercanía al centro del mapa */
const resultados = computed(() => {
  const lista = filtrados.value;
  const dentro = limites.value ? lista.filter((s) => limites.value.contains([s.lat, s.lon])) : lista;
  const usar = dentro.length ? dentro : lista;

  return usar
    .map((sitio) => ({ sitio, km: distanciaKm(centro.value, [sitio.lat, sitio.lon]) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, MAPA.maxLista);
});

/* --- Acciones --- */
function seleccionar(sitio) {
  /* Al elegir un camping el mapa vuela hasta él y la lista se cierra:
     las dos hojas no se solapan nunca. */
  panelAbierto.value = false;
  panelExpandido.value = false;
  seleccionado.value = sitio;
  objetivo.value = { lat: sitio.lat, lon: sitio.lon, zoom: 14 };
  abrirCapa();
}

function alternarLista() {
  if (panelAbierto.value) return cerrarLista();
  seleccionado.value = null;
  panelAbierto.value = true;
  abrirCapa();
}

function cerrarLista() {
  panelAbierto.value = false;
  panelExpandido.value = false;
  soltarCapa();
}

/* Con la hoja a medio camino asoma un trozo de mapa y tocarlo la cierra.
   No ponemos un velo transparente por encima: se comería el arrastre, y mover
   el mapa con la lista abierta es precisamente lo que reordena los resultados. */
function alTocarMapa() {
  if (panelAbierto.value) cerrarLista();
}

function cerrarFicha() {
  seleccionado.value = null;
  soltarCapa();
}

function alMover({ centro: c, limites: l }) {
  centro.value = c;
  limites.value = l;
}

async function buscarLugar(consulta) {
  mensaje.value = `Buscando «${consulta}» en el mapa…`;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=es&accept-language=es&q=${encodeURIComponent(consulta)}`;
    const [lugar] = await (await fetch(url)).json();
    if (lugar) {
      objetivo.value = { lat: +lugar.lat, lon: +lugar.lon, zoom: 11 };
      mensaje.value = "📍 " + lugar.display_name.split(",").slice(0, 2).join(",");
    } else {
      mensaje.value = "No hemos encontrado ese lugar. Prueba con otro nombre.";
    }
  } catch {
    mensaje.value = "No se ha podido buscar el lugar (sin conexión).";
  }
}

function cerca() {
  if (!navigator.geolocation) {
    mensaje.value = "Tu navegador no permite geolocalización.";
    return;
  }
  mensaje.value = "Buscando tu posición…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      objetivo.value = {
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        zoom: 11,
        marcarUsuario: true
      };
      mensaje.value = "Mostrando lo que tienes más cerca.";
    },
    () => (mensaje.value = "No has dado permiso de ubicación. Puedes buscar por nombre."),
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

/* --- SEO --- */
useSeo({
  titulo: "Acampamos · Mapa de campings y acampada libre en España",
  descripcion:
    "Mapa gratuito con más de 3.400 campings, zonas de acampada libre y áreas de autocaravanas en España. Filtra por servicios y consulta la normativa de acampada de cada comunidad autónoma.",
  ruta: "/",
  datos: [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITIO.nombre,
      url: SITIO.url + "/",
      applicationCategory: "TravelApplication",
      operatingSystem: "Cualquiera con navegador web",
      inLanguage: "es-ES",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      description:
        "Mapa interactivo de campings, zonas de acampada libre y áreas de autocaravanas en España, con la normativa de cada comunidad autónoma.",
      featureList: [
        "Mapa con más de 3.400 campings y áreas de España",
        "Filtros por servicios: duchas, wifi, piscina, mascotas, bungalows",
        "Zonas de acampada libre y gratuita con permiso oficial",
        "Normativa de acampada de las 17 comunidades autónomas",
        "Funciona sin conexión e instalable como aplicación"
      ]
    },
    migasJsonLd([{ nombre: "Inicio", ruta: "/" }])
  ]
});
</script>

<template>
  <main class="vista vista-mapa">
    <PanelBusqueda
      v-model:tipos="tipos"
      v-model:servicios="servicios"
      v-model:texto="texto"
      :resultados="resultados"
      :total="filtrados.length"
      :estado="mensaje"
      :cargando="cargando"
      v-model:expandido="panelExpandido"
      :abierto="panelAbierto"
      @seleccionar="seleccionar"
      @buscar-lugar="buscarLugar"
      @cerca="cerca"
      @cerrar="cerrarLista"
    />

    <div class="zona-mapa">
      <!-- Tocar el mapa cierra la lista: es el gesto que uno prueba antes que
           ningún botón. Arrastrar para moverlo sigue funcionando. -->
      <MapaLeaflet
        :sitios="filtrados"
        :objetivo="objetivo"
        @seleccionar="seleccionar"
        @mover="alMover"
        @toque="alTocarMapa"
      />

      <div class="leyenda">
        <strong>Leyenda</strong>
        <span v-for="(info, clave) in TIPOS" :key="clave">
          <i class="punto" :style="{ background: info.color }"></i> {{ info.nombre }}
        </span>
      </div>

      <button v-if="!panelAbierto" class="boton-flotante" @click="alternarLista">
        📋 Ver lista
      </button>
    </div>

    <FichaSitio :sitio="seleccionado" @cerrar="cerrarFicha" />

    <!-- El mapa es la página entera, así que el encabezado va oculto a la vista
         pero disponible para lectores de pantalla y buscadores. -->
    <h1 class="oculto-visualmente">
      Mapa de campings y zonas de acampada libre en España
    </h1>
  </main>
</template>
