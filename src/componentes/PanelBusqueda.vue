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
  <aside class="panel" :class="{ abierto, expandido }">
    <!-- Solo se ve en móvil: sin esto la hoja tapaba el botón del mapa
         y no había manera de cerrarla. -->
    <div class="asa-panel">
      <button
        class="asa-boton"
        :aria-label="expandido ? 'Reducir la lista' : 'Ampliar la lista a pantalla completa'"
        :aria-expanded="expandido"
        @click="expandido = !expandido"
      >
        <span class="asa-barra" aria-hidden="true"></span>
        <span class="asa-texto">{{ expandido ? "Reducir" : "Ampliar" }}</span>
      </button>

      <button class="asa-cerrar" aria-label="Cerrar la lista y volver al mapa" @click="emit('cerrar')">
        ✕ Cerrar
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
            <span v-if="r.sitio.municipio" class="lista-lugar">{{ r.sitio.municipio }}</span>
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
