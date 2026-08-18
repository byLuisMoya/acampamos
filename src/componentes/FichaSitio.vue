<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { etiquetaServicio, TIPOS } from "../config.js";
import { ALIAS_CCAA, NORMATIVA_CCAA } from "../datos/normativa.js";

const props = defineProps({ sitio: { type: Object, default: null } });
const emit = defineEmits(["cerrar"]);

const comunidad = ref(null);
const buscandoComunidad = ref(false);
const cacheCcaa = new Map();

const tipo = computed(() => (props.sitio ? TIPOS[props.sitio.tipo] : null));

const web = computed(() => {
  const w = props.sitio?.web;
  if (!w) return "";
  return w.startsWith("http") ? w : "https://" + w;
});

const webCorta = computed(() => web.value.replace(/^https?:\/\//, "").replace(/\/$/, "").slice(0, 34));

const direccion = computed(() =>
  [props.sitio?.direccion, props.sitio?.cp].filter(Boolean).join(", ")
);

const sinDatos = computed(
  () => props.sitio && !props.sitio.telefono && !props.sitio.web && !props.sitio.direccion && !props.sitio.curado
);

const fichaNormativa = computed(() => (comunidad.value ? NORMATIVA_CCAA[comunidad.value] : null));

/* En iPhone y iPad los enlaces de maps.apple.com abren la app de Mapas.
   Se comprueba al montar porque durante el prerender no existe navigator. */
const esIOS = ref(false);
onMounted(() => {
  esIOS.value =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
});

/*
  Coordenadas contra nombre
  -------------------------
  Las coordenadas de OpenStreetMap caen dentro del recinto, pero pueden quedar a
  unos metros de la entrada. Si el sitio tiene nombre es mejor dejar que Google o
  Apple lo resuelvan con su propia ficha: ahí está la entrada buena, además de
  fotos, horarios y reseñas. Con coordenadas sueltas Google solo pinta un pin,
  sin información del lugar.

  Los sitios sin nombre y las zonas de acampada curadas siguen yendo por
  coordenadas, que es lo único fiable que tenemos de ellos.
*/
const NOMBRE_GENERICO = /sin nombre/i;

const nombreBuscable = computed(() => {
  const s = props.sitio;
  if (!s || s.curado || NOMBRE_GENERICO.test(s.nombre)) return "";
  return s.nombre;
});

/* Todo lo que ayude a situar el sitio: calle, código postal y municipio.
   OpenStreetMap da el municipio como "Ciudad · Provincia" y con comas queda
   mejor como texto de búsqueda. */
const lugar = computed(() => {
  const s = props.sitio;
  if (!s) return "";
  return [s.direccion, s.cp, (s.municipio || "").replace(/\s*·\s*/g, ", ")]
    .filter(Boolean)
    .join(", ");
});

const consulta = computed(() => [nombreBuscable.value, lugar.value].filter(Boolean).join(", "));

/* Para navegar solo nos fiamos del nombre si además sabemos dónde cae. El
   código postal ya desambigua en España; sin nada de eso, un nombre repetido
   podría mandarte a otra provincia, así que vamos por coordenadas. */
const navegarPorNombre = computed(() =>
  Boolean(nombreBuscable.value && (props.sitio?.municipio || props.sitio?.cp))
);

const comoLlegar = computed(() => {
  const s = props.sitio;
  if (!s) return "";
  const destino = navegarPorNombre.value ? `${consulta.value}, España` : `${s.lat},${s.lon}`;
  return esIOS.value
    ? `https://maps.apple.com/?daddr=${encodeURIComponent(destino)}&dirflg=d`
    : `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(destino)}`;
});

const verEnMapa = computed(() => {
  const s = props.sitio;
  if (!s) return "";

  if (esIOS.value) {
    /* q + sll busca el nombre alrededor de esas coordenadas. Sin nombre, ll
       fija el punto exacto y q se queda como etiqueta del pin. */
    return nombreBuscable.value
      ? `https://maps.apple.com/?q=${encodeURIComponent(consulta.value)}&sll=${s.lat},${s.lon}&z=16`
      : `https://maps.apple.com/?ll=${s.lat},${s.lon}&q=${encodeURIComponent(s.nombre)}&z=16`;
  }

  /* /@lat,lon,z centra el mapa antes de buscar, así el nombre se resuelve en la
     zona correcta aunque se repita en otra provincia. */
  return nombreBuscable.value
    ? `https://www.google.com/maps/search/${encodeURIComponent(consulta.value)}/@${s.lat},${s.lon},16z`
    : `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lon}`;
});

/* OpenStreetMap guarda aquí la categoría oficial de turismo (1 a 5),
   que no son opiniones de usuarios: conviene dejarlo claro. */
const categoria = computed(() => {
  const bruto = props.sitio?.estrellas;
  if (!bruto) return null;
  const numero = Number(String(bruto).match(/^\s*(\d)/)?.[1]);
  if (!numero || numero < 1 || numero > 5) return { texto: String(bruto), estimada: false };
  return {
    texto: "⭐".repeat(numero) + ` ${numero} ${numero === 1 ? "estrella" : "estrellas"}`,
    estimada: /estimated/i.test(String(bruto))
  };
});

/* La comunidad autónoma la sabemos de dos formas: las zonas curadas ya la
   traen, y para el resto se la preguntamos a Nominatim solo al abrir la ficha. */
watch(
  () => props.sitio,
  async (s) => {
    comunidad.value = null;
    if (!s) return;

    if (s.ccaa && NORMATIVA_CCAA[s.ccaa]) {
      comunidad.value = s.ccaa;
      return;
    }

    const clave = s.lat.toFixed(2) + "," + s.lon.toFixed(2);
    if (cacheCcaa.has(clave)) {
      comunidad.value = cacheCcaa.get(clave);
      return;
    }

    buscandoComunidad.value = true;
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=8&addressdetails=1&accept-language=es&lat=${s.lat}&lon=${s.lon}`;
      const datos = await (await fetch(url)).json();
      const nombre = (datos.address?.state || datos.address?.region || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
      const encontrada = ALIAS_CCAA[nombre] || null;
      cacheCcaa.set(clave, encontrada);
      comunidad.value = encontrada;
    } catch {
      comunidad.value = null;
    } finally {
      buscandoComunidad.value = false;
    }
  }
);
</script>

<template>
  <section v-if="sitio" class="ficha" aria-live="polite">
    <button class="ficha-cerrar" aria-label="Cerrar ficha" @click="emit('cerrar')">✕</button>

    <h2>{{ tipo.icono }} {{ sitio.nombre }}</h2>
    <p class="sub">
      <span class="tag" :class="sitio.tipo">{{ tipo.nombre }}</span>
      <template v-if="sitio.municipio"> · {{ sitio.municipio }}</template>
    </p>

    <p v-if="sitio.nota" style="font-size: 0.92rem; line-height: 1.5">{{ sitio.nota }}</p>

    <p v-if="sitio.curado" class="nota-curada">
      📌 Zona oficial añadida a mano por Acampamos. <strong>Ubicación aproximada</strong> y condiciones
      orientativas: confirma plazas, fechas y permiso en la web del organismo gestor antes de ir.
    </p>

    <div class="bloque">
      <h3>Información</h3>
      <dl>
        <template v-if="sitio.gestor"><dt>Gestiona</dt><dd>{{ sitio.gestor }}</dd></template>
        <template v-if="direccion"><dt>Dirección</dt><dd>{{ direccion }}</dd></template>
        <template v-if="sitio.telefono">
          <dt>Teléfono</dt><dd><a :href="`tel:${sitio.telefono}`">{{ sitio.telefono }}</a></dd>
        </template>
        <template v-if="web">
          <dt>Web</dt><dd><a :href="web" target="_blank" rel="noopener">{{ webCorta }}</a></dd>
        </template>
        <template v-if="sitio.email">
          <dt>Email</dt><dd><a :href="`mailto:${sitio.email}`">{{ sitio.email }}</a></dd>
        </template>
        <template v-if="categoria">
          <dt>Categoría</dt>
          <dd>
            {{ categoria.texto }}<template v-if="categoria.estimada"> (estimada)</template>
            <small class="apunte">categoría oficial de turismo, no opiniones de clientes</small>
          </dd>
        </template>
        <template v-if="sitio.capacidad"><dt>Plazas</dt><dd>{{ sitio.capacidad }}</dd></template>
        <template v-if="sitio.horario"><dt>Apertura</dt><dd>{{ sitio.horario }}</dd></template>
        <template v-if="sitio.tarifa"><dt>Tarifa</dt><dd>{{ sitio.tarifa }}</dd></template>
        <dt>Coordenadas</dt><dd>{{ sitio.lat.toFixed(5) }}, {{ sitio.lon.toFixed(5) }}</dd>
      </dl>

      <p v-if="sinDatos" style="font-size: 0.85rem; color: var(--tinta-suave); margin: 8px 0 0">
        ℹ️ OpenStreetMap no tiene más datos de este sitio. Búscalo por su nombre para confirmar
        precios y horarios.
      </p>
    </div>

    <div v-if="sitio.servicios?.length" class="bloque">
      <h3>Servicios</h3>
      <div class="servicios">
        <span v-for="s in sitio.servicios" :key="s" class="servicio">
          {{ etiquetaServicio(s) }}
        </span>
      </div>
    </div>

    <div class="acciones">
      <a class="accion" target="_blank" rel="noopener" :href="comoLlegar">🚗 Cómo llegar</a>
      <a
        class="accion secundaria"
        target="_blank"
        rel="noopener"
        :href="`https://www.google.com/search?q=${encodeURIComponent(sitio.nombre + ' camping ' + (sitio.municipio || 'España'))}`"
      >🔎 Precios y opiniones</a>
      <a class="accion terciaria" target="_blank" rel="noopener" :href="verEnMapa">
        {{ esIOS ? "📍 Abrir en Mapas" : "📍 Ver en Google Maps" }}
      </a>
    </div>

    <p v-if="!sitio.curado" class="corregir">
      ¿Algún dato mal?
      <a :href="`https://www.openstreetmap.org/?mlat=${sitio.lat}&mlon=${sitio.lon}#map=17/${sitio.lat}/${sitio.lon}`"
         target="_blank" rel="noopener">Corrígelo en OpenStreetMap</a>
      y lo verá todo el mundo.
    </p>

    <div class="caja-normativa">
      <h3>📜 Normativa de acampada en esta zona</h3>
      <p v-if="buscandoComunidad">Comprobando la comunidad autónoma…</p>
      <p v-else-if="fichaNormativa">
        <strong>{{ fichaNormativa.nombre }}:</strong> {{ fichaNormativa.resumen }}
        <br />
        <router-link :to="`/normativa/${comunidad}`">
          Ver la normativa completa de {{ fichaNormativa.nombre }} →
        </router-link>
      </p>
      <p v-else>
        No hemos podido identificar la comunidad autónoma.
        <router-link to="/normativa">Consulta la sección de normativa →</router-link>
      </p>
    </div>
  </section>
</template>

<style scoped>
.apunte {
  display: block;
  font-size: 0.76rem;
  color: var(--tinta-suave);
  line-height: 1.3;
  margin-top: 2px;
}

.corregir {
  font-size: 0.8rem;
  color: var(--tinta-suave);
  text-align: center;
  margin: 12px 0 0;
}

.nota-curada {
  font-size: 0.84rem;
  background: #fbf0d6;
  border: 2px solid var(--mostaza);
  border-radius: 12px;
  padding: 9px 11px;
  line-height: 1.45;
  margin: 10px 0 0;
}
</style>
