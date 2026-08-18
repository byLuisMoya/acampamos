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

const distancia = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);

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
          <span>{{ info.icono }} {{ info.nombre }}</span>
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

    <p class="panel-estado" :class="{ cargando }" aria-live="polite">{{ estado }}</p>

    <ul class="lista" @scroll.passive="alDesplazar">
      <li v-for="r in resultados" :key="r.sitio.id" @click="emit('seleccionar', r.sitio)">
        <span class="emoji" aria-hidden="true">{{ TIPOS[r.sitio.tipo].icono }}</span>
        <div>
          <h3>{{ r.sitio.nombre }}</h3>
          <p>
            <span class="tag" :class="r.sitio.tipo">{{ TIPOS[r.sitio.tipo].nombre }}</span>
            <template v-if="r.sitio.municipio"> · {{ r.sitio.municipio }}</template>
          </p>
          <p class="dist">{{ distancia(r.km) }} desde el centro del mapa</p>
        </div>
      </li>

      <li v-if="!resultados.length && !cargando" style="cursor: default">
        <span class="emoji" aria-hidden="true">🤷</span>
        <div>
          <h3>Nada por aquí</h3>
          <p>Prueba a mover el mapa, alejar el zoom o quitar filtros.</p>
        </div>
      </li>
    </ul>

    <p class="lista-pie">
      Mostrando {{ resultados.length }} de {{ total }} sitios que cumplen tus filtros
    </p>
  </aside>
</template>
