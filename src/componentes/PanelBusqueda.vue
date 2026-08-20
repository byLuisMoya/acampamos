<script setup>
import { computed, ref } from "vue";
import { SERVICIOS, TIPOS } from "../config.js";

const props = defineProps({
  resultados: { type: Array, default: () => [] },
  total: { type: Number, default: 0 },
  estado: { type: String, default: "" },
  cargando: { type: Boolean, default: false },
  abierto: { type: Boolean, default: false }
});

const emit = defineEmits(["seleccionar", "buscarLugar", "cerca", "cerrar"]);

/* En móvil la lista es una hoja que sube desde abajo: puede ocupar dos
   tercios de la pantalla o toda, y se amplía sola al empezar a explorarla. */
const expandido = defineModel("expandido", { default: false });

/* --- El asa manda: deslizar arriba amplía, deslizar abajo reduce o cierra ---
   Antes había botones de «Ampliar» y «Cerrar» en esa línea; ahora la línea
   entera es el gesto, que es lo que uno espera de una hoja en el móvil. */
const UMBRAL_GESTO = 42;
const arrastre = ref(0);
const arrastrando = ref(false);
let inicioY = 0;
let punteroActivo = null;

function empezarGesto(evento) {
  punteroActivo = evento.pointerId;
  inicioY = evento.clientY;
  arrastrando.value = true;
  evento.currentTarget.setPointerCapture?.(evento.pointerId);
}

function seguirGesto(evento) {
  if (!arrastrando.value || evento.pointerId !== punteroActivo) return;
  const dy = evento.clientY - inicioY;
  /* Hacia abajo la hoja acompaña al dedo; hacia arriba apenas cede, porque
     ya está en su tope y solo queremos insinuar que se puede ampliar. */
  arrastre.value = dy > 0 ? dy : Math.max(dy / 3, -26);
}

function terminarGesto(evento) {
  if (!arrastrando.value) return;
  const dy = evento.clientY - inicioY;
  arrastrando.value = false;
  arrastre.value = 0;
  punteroActivo = null;

  if (dy <= -UMBRAL_GESTO) expandido.value = true;
  else if (dy >= UMBRAL_GESTO) reducirOCerrar();
  else alternarAsa();
}

function cancelarGesto() {
  arrastrando.value = false;
  arrastre.value = 0;
  punteroActivo = null;
}

/* Deslizar abajo: primero se sale de pantalla completa y, si ya estaba a
   medio camino, se cierra del todo. */
function reducirOCerrar() {
  if (expandido.value) expandido.value = false;
  else emit("cerrar");
}

/* Un toque (o Enter con el teclado) hace lo mismo que el gesto vertical */
function alternarAsa() {
  expandido.value = !expandido.value;
}

const tipos = defineModel("tipos", { default: () => ({ pago: true, libre: true, autocaravanas: true }) });
const servicios = defineModel("servicios", { default: () => [] });
const texto = defineModel("texto", { default: "" });

const buscando = ref(false);

const clasesTipo = { pago: "chip-pago", libre: "chip-libre", autocaravanas: "chip-auto" };

function alternarServicio(clave) {
  const i = servicios.value.indexOf(clave);
  const copia = servicios.value.slice();
  if (i === -1) copia.push(clave);
  else copia.splice(i, 1);
  servicios.value = copia;
}

function limpiar() {
  texto.value = "";
  servicios.value = [];
  tipos.value = { pago: true, libre: true, autocaravanas: true };
}

async function buscarLugar() {
  if (texto.value.trim().length < 3) return;
  buscando.value = true;
  emit("buscarLugar", texto.value.trim());
  setTimeout(() => (buscando.value = false), 1200);
}

/* Distancias con la coma decimal de aquí: «2,4 km», no «2.4 km» */
const distancia = (km) =>
  km < 1
    ? `${Math.round(km * 1000)} m`
    : `${km.toLocaleString("es-ES", { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;

const numero = (n) => n.toLocaleString("es-ES");

/* En cada resultado enseñamos unos pocos servicios: dan mucha más idea del
   sitio que el nombre a secas, y el resto se resume en un «+3». */
const MAX_ICONOS = 4;
const porClave = new Map(SERVICIOS.map((s) => [s.clave, s]));

const filas = computed(() =>
  props.resultados.map(({ sitio, km }) => {
    const suyos = (sitio.servicios || []).map((c) => porClave.get(c)).filter(Boolean);
    return {
      sitio,
      km,
      /* Tres de cada cuatro sitios no traen municipio en OpenStreetMap, así que
         echamos mano de la provincia antes que dejar el hueco en blanco. */
      lugar: sitio.municipio || sitio.provincia || "",
      iconos: suyos.slice(0, MAX_ICONOS),
      extra: Math.max(0, suyos.length - MAX_ICONOS)
    };
  })
);

/* Si empiezas a bajar por la lista, damos por hecho que quieres verla entera */
function alDesplazar(evento) {
  if (!expandido.value && evento.target.scrollTop > 24) expandido.value = true;
}
const hayFiltros = computed(() => servicios.value.length > 0 || texto.value !== "");
</script>

<template>
  <aside
    class="panel"
    :class="{ abierto, expandido, arrastrando }"
    :style="arrastrando ? { transform: `translateY(${arrastre}px)` } : null"
  >
    <!-- Solo se ve en móvil: es el asa de la hoja. Deslizando arriba se lleva
         toda la pantalla y deslizando abajo se reduce o se cierra. -->
    <div class="asa-panel">
      <button
        class="asa-boton"
        aria-label="Desliza arriba para ampliar la lista y abajo para reducirla o cerrarla"
        :aria-expanded="expandido"
        @pointerdown="empezarGesto"
        @pointermove="seguirGesto"
        @pointerup="terminarGesto"
        @pointercancel="cancelarGesto"
        @keydown.enter.prevent="alternarAsa"
        @keydown.space.prevent="alternarAsa"
      >
        <span class="asa-barra" aria-hidden="true"></span>
      </button>
    </div>

    <div class="panel-buscador">
      <div class="campo-busqueda">
        <span aria-hidden="true">🔍</span>
        <label class="oculto-visualmente" for="busqueda">Buscar camping, pueblo o provincia</label>
        <input
          id="busqueda"
          v-model="texto"
          type="search"
          placeholder="Busca un pueblo, provincia o camping…"
          autocomplete="off"
          enterkeyhint="search"
          @keydown.enter="buscarLugar"
        />
      </div>
      <button class="boton-tierra" @click="emit('cerca')">📍 Cerca de mí</button>
    </div>

    <div class="filtros">
      <p class="filtros-titulo">¿Qué quieres ver?</p>
      <div class="chips-tipo">
        <label v-for="(info, clave) in TIPOS" :key="clave" class="chip" :class="clasesTipo[clave]">
          <input type="checkbox" :checked="tipos[clave]" @change="tipos = { ...tipos, [clave]: $event.target.checked }" />
          <span aria-hidden="true">{{ info.icono }}</span>
          <span class="chip-largo">{{ info.nombre }}</span>
          <span class="chip-corto">{{ info.corto }}</span>
        </label>
      </div>

      <details class="mas-filtros">
        <summary>Filtrar por servicios</summary>
        <div class="chips-servicios">
          <button
            v-for="s in SERVICIOS"
            :key="s.clave"
            class="chip-mini"
            :class="{ activo: servicios.includes(s.clave) }"
            :aria-pressed="servicios.includes(s.clave)"
            @click="alternarServicio(s.clave)"
          >
            {{ s.icono }} {{ s.etiqueta }}
          </button>
        </div>
        <button v-if="hayFiltros" class="enlace-limpiar" @click="limpiar">Quitar todos los filtros</button>
      </details>
    </div>

    <div class="panel-estado" :class="{ cargando }">
      <p class="panel-estado-texto" aria-live="polite">{{ estado }}</p>
      <p class="panel-recuento">
        <strong>{{ numero(resultados.length) }}</strong> de {{ numero(total) }} con tus filtros ·
        por cercanía al centro del mapa
      </p>
    </div>

    <ul class="lista" @scroll.passive="alDesplazar">
      <li v-for="r in filas" :key="r.sitio.id" @click="emit('seleccionar', r.sitio)">
        <span class="lista-icono" :class="r.sitio.tipo" aria-hidden="true">{{ TIPOS[r.sitio.tipo].icono }}</span>

        <div class="lista-datos">
          <h3>
            <!-- El botón deja la tarjeta accesible con teclado; la tarjeta
                 entera sigue siendo pulsable con el ratón o el dedo. -->
            <button type="button" class="lista-nombre" @click.stop="emit('seleccionar', r.sitio)">
              {{ r.sitio.nombre }}
            </button>
          </h3>

          <p class="lista-meta">
            <span class="tag" :class="r.sitio.tipo">{{ TIPOS[r.sitio.tipo].nombre }}</span>
            <span v-if="r.lugar" class="lista-lugar">{{ r.lugar }}</span>
          </p>

          <p v-if="r.iconos.length" class="lista-servicios">
            <span v-for="s in r.iconos" :key="s.clave" class="servicio-punto" :title="s.etiqueta">
              <span aria-hidden="true">{{ s.icono }}</span>
              <span class="oculto-visualmente">{{ s.etiqueta }}</span>
            </span>
            <span v-if="r.extra" class="servicio-mas">+{{ r.extra }}</span>
          </p>
        </div>

        <span class="lista-lado">
          <span class="dist">{{ distancia(r.km) }}</span>
          <span class="lista-flecha" aria-hidden="true">›</span>
        </span>
      </li>

      <li v-if="!resultados.length && !cargando" class="lista-vacia">
        <span class="lista-icono" aria-hidden="true">🤷</span>
        <div class="lista-datos">
          <h3>Nada por aquí</h3>
          <p>Prueba a mover el mapa, alejar el zoom o quitar filtros.</p>
        </div>
      </li>
    </ul>
  </aside>
</template>
