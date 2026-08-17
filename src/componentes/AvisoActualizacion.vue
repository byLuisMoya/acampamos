<script setup>
import { onMounted, ref } from "vue";

/* Cuando el service worker descarga una versión nueva, avisamos en vez de
   recargar por sorpresa mientras alguien está mirando el mapa. */
const hayNueva = ref(false);
let actualizar = null;

onMounted(async () => {
  if (!("serviceWorker" in navigator)) return;
  try {
    const { registerSW } = await import("virtual:pwa-register");
    actualizar = registerSW({
      immediate: true,
      onNeedRefresh() {
        hayNueva.value = true;
      }
    });
  } catch {
    /* En desarrollo el service worker no existe: no pasa nada. */
  }
});

function recargar() {
  hayNueva.value = false;
  actualizar?.(true);
}
</script>

<template>
  <div v-if="hayNueva" class="aviso-sw" role="status">
    <span>🆕 Hay una versión nueva</span>
    <button @click="recargar">Actualizar</button>
  </div>
</template>
