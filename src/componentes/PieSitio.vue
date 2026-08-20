<script setup>
import { useCatalogo } from "../composables/useCatalogo.js";

const { meta } = useCatalogo();

/* Los datos se refrescan una vez al mes: el día exacto no aporta nada
   y da sensación de estar más desactualizado de lo que está. */
const fecha = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-ES", { month: "long", year: "numeric" });
};
</script>

<template>
  <footer class="pie">
    <span>
      🗺️ Datos de campings:
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
        © colaboradores de OpenStreetMap</a> (ODbL)
      <template v-if="meta.generado"> · actualizado en {{ fecha(meta.generado) }}</template>
    </span>
    <!-- El municipio y la provincia de cada sitio salen de los términos
         municipales del IGN, y su licencia pide citarlos. -->
    <span>
      📐 Municipios y provincias:
      <a href="https://www.ign.es" target="_blank" rel="noopener">© Instituto Geográfico Nacional</a>
    </span>
    <span>
      <router-link to="/normativa">Normativa</router-link> ·
      <router-link to="/guia">Guía</router-link> ·
      la normativa mostrada es orientativa
    </span>
  </footer>
</template>
