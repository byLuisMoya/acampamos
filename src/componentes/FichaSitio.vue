<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { etiquetaServicio, sinTildes, TIPOS } from "../config.js";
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

/* «Ávila · Ávila» no aporta nada: si el municipio se llama igual que la
   provincia, con uno basta. */
const lugar = computed(() => {
  const municipio = props.sitio?.municipio || "";
  const provincia = props.sitio?.provincia || "";
  if (!municipio) return provincia;
  if (!provincia || sinTildes(municipio) === sinTildes(provincia)) return municipio;
  return `${municipio} · ${provincia}`;
});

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
  Navegar siempre por coordenadas
  -------------------------------
  Hubo una versión que mandaba a Google y Apple el nombre del sitio, para
  aprovechar su ficha (fotos, horarios, la entrada buena). Sale mal: quien elige
  el destino entonces es su buscador, y los nombres de OpenStreetMap son texto
  libre, muchas veces genérico o repetido. Ejemplo real: «Area de Ucles»
  (39.98647, -2.85971) lo resolvía como el área de servicio de la A-3 en el km 90,
  a 8 km del sitio y en otro código postal, sin avisar de nada.

  De 3.401 sitios, 687 comparten nombre con otro y más de 1.000 empiezan por
  «Área de…». Las coordenadas son el único dato fiable que tenemos, así que la
  ruta va siempre a ellas. Para la ficha comercial ya está el botón de buscar
  por nombre.
*/
const comoLlegar = computed(() => {
  const s = props.sitio;
  if (!s) return "";
  const destino = `${s.lat},${s.lon}`;
  return esIOS.value
    ? `https://maps.apple.com/?daddr=${destino}&dirflg=d`
    : `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${destino}`;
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

/* La comunidad autónoma viene ya en el catálogo: se calcula al generarlo,
   metiendo las coordenadas en los términos municipales del IGN. Nominatim solo
   queda de respaldo para lo que caiga fuera, así que la normativa sale al
   instante y sin cobertura. */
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
      const nombre = sinTildes(datos.address?.state || datos.address?.region || "").trim();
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
      <template v-if="lugar"> · {{ lugar }}</template>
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
