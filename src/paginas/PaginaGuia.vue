<script setup>
import { migasJsonLd, useSeo } from "../composables/useSeo.js";

const preguntas = [
  {
    p: "¿Se puede acampar libremente en España?",
    r: "Con carácter general no. Cada comunidad autónoma regula la acampada y casi todas la prohíben fuera de campings y zonas habilitadas. Hay excepciones: el vivac de alta montaña en Aragón, Asturias, Cantabria o Castilla y León, y las zonas de acampada gratuitas de Canarias, que se piden por internet."
  },
  {
    p: "¿Qué diferencia hay entre acampar y hacer vivac?",
    r: "Acampar es montar tienda, toldo, sillas o mesa y quedarte. Vivac es dormir al raso o con una tienda pequeña que montas al anochecer y recoges al amanecer, sin dejar rastro. Varias comunidades permiten el vivac en alta montaña aunque prohíban la acampada."
  },
  {
    p: "¿Puedo dormir en mi autocaravana aparcada?",
    r: "Sí: pernoctar dentro del vehículo aparcado legalmente no se considera acampar. Pasa a ser acampada en cuanto sacas patas estabilizadoras, toldo, sillas o mesa. Muchos municipios costeros lo prohíben por ordenanza en verano."
  },
  {
    p: "¿Cuánto cuesta la multa por acampar donde no se puede?",
    r: "Depende de la comunidad y de si el terreno está protegido. Las sanciones leves suelen empezar en unos cientos de euros y las graves, sobre todo por hacer fuego o acampar en un espacio protegido, pueden llegar a varios miles."
  },
  {
    p: "¿Se puede acampar en la playa?",
    r: "No. La Ley de Costas prohíbe acampar y pernoctar en el dominio público marítimo-terrestre. Es una de las infracciones que más se vigila en verano."
  },
  {
    p: "¿Dónde puedo acampar gratis y de forma legal?",
    r: "En las zonas de acampada oficiales: los cabildos canarios tienen una red de áreas gratuitas con permiso online, y comunidades como la Valenciana, Murcia o Castilla y León tienen zonas de acampada controlada con autorización previa. En el mapa aparecen marcadas en naranja."
  },
  {
    p: "¿Los datos del mapa son fiables?",
    r: "Los campings vienen de OpenStreetMap, que es una base de datos abierta y muy completa, pero puede tener errores o datos desactualizados. Cada ficha tiene un enlace para corregirlo en OpenStreetMap. Las zonas de acampada oficiales las mantenemos a mano y su ubicación es aproximada."
  }
];

useSeo({
  titulo: "Guía para acampar en España: cómo usar el mapa y no llevarte una multa",
  descripcion:
    "Cómo funciona el mapa de Acampamos y las reglas básicas para acampar en España: diferencia entre acampada, vivac y pernocta en autocaravana, y las 7 reglas de oro para evitar sanciones.",
  ruta: "/guia",
  datos: [
    migasJsonLd([
      { nombre: "Inicio", ruta: "/" },
      { nombre: "Guía", ruta: "/guia" }
    ]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: preguntas.map((q) => ({
        "@type": "Question",
        name: q.p,
        acceptedAnswer: { "@type": "Answer", text: q.r }
      }))
    }
  ]
});
</script>

<template>
  <main class="vista vista-texto">
    <div class="contenido">
      <p class="migas"><router-link to="/">Inicio</router-link><span>›</span>Guía</p>

      <h1 class="titulo-seccion">🎒 Cómo usar Acampamos</h1>

      <ol class="pasos">
        <li>
          <h2>1. Busca tu zona</h2>
          <p>
            Escribe un pueblo, una provincia o el nombre de un camping en el buscador, o pulsa
            <strong>📍 Cerca de mí</strong> para ver lo que tienes al lado.
          </p>
        </li>
        <li>
          <h2>2. Elige qué te interesa</h2>
          <p>
            Con los tres botones de colores decides si quieres ver
            <span class="tag pago">campings de pago</span>,
            <span class="tag libre">zonas de acampada libre o gratuita</span> o
            <span class="tag auto">áreas de autocaravanas</span>. Puedes afinar más por servicios
            (duchas, wifi, piscina, mascotas…).
          </p>
        </li>
        <li>
          <h2>3. Toca un punto del mapa</h2>
          <p>
            Se abre una ficha con teléfono, web, dirección, servicios y un botón para llegar hasta
            allí: en Android abre Google Maps y en iPhone la app de Mapas. También te dice qué
            normativa de acampada se aplica en esa comunidad.
          </p>
        </li>
        <li>
          <h2>4. Comprueba la normativa</h2>
          <p>
            En <router-link to="/normativa">Normativa</router-link> tienes las reglas de cada
            comunidad explicadas en dos minutos.
          </p>
        </li>
        <li>
          <h2>5. Instálala en el móvil</h2>
          <p>
            Acampamos funciona como una app: en Android pulsa <strong>⬇️ Instalar</strong> en la
            cabecera, y en iPhone entra desde Safari y usa <strong>Compartir → Añadir a pantalla de
            inicio</strong>. Una vez instalada, el mapa que ya has visto funciona sin cobertura.
          </p>
        </li>
      </ol>

      <h2 class="titulo-seccion">🏕️ Acampada, vivac y pernocta: no son lo mismo</h2>
      <div class="tarjetas-basicas">
        <article class="tarjeta">
          <h3><span class="insignia" aria-hidden="true">⛺</span>Acampada</h3>
          <p>
            Montar tienda, toldo, mesas o sillas y quedarte, normalmente más de una noche o en
            horario diurno. <strong>Es lo que suele estar prohibido</strong> fuera de campings y
            zonas habilitadas.
          </p>
        </article>
        <article class="tarjeta tono-terracota">
          <h3><span class="insignia" aria-hidden="true">🌙</span>Vivac</h3>
          <p>
            Dormir al raso o con una tienda pequeña que montas al anochecer y recoges al amanecer,
            normalmente en alta montaña. <strong>Algunas comunidades lo permiten</strong> por encima
            de cierta altitud.
          </p>
        </article>
        <article class="tarjeta tono-cielo">
          <h3><span class="insignia" aria-hidden="true">🚐</span>Pernocta en autocaravana</h3>
          <p>
            Dormir dentro del vehículo aparcado legalmente <strong>no es acampar</strong>. Sí lo es
            si sacas patas estabilizadoras, toldo, sillas o mesa: ahí pasas a estar acampando.
          </p>
        </article>
      </div>

      <h2 class="titulo-seccion">✅ Reglas de oro para no meterte en líos</h2>
      <ul class="lista-consejos">
        <li>🔥 <strong>Nada de fuego</strong> fuera de zonas habilitadas, sobre todo entre junio y octubre. Es la sanción más cara.</li>
        <li>🏖️ <strong>En la playa no</strong>: la Ley de Costas prohíbe acampar en el dominio público marítimo-terrestre.</li>
        <li>💧 <strong>Lejos del agua</strong>: evita acampar junto a ríos, embalses y fuentes (riesgo de crecidas y zona protegida).</li>
        <li>🐄 <strong>Terreno privado = permiso del dueño.</strong> Sin permiso, es allanamiento.</li>
        <li>🌿 <strong>Parques nacionales y naturales</strong>: casi siempre prohibido salvo refugios y vivac autorizado.</li>
        <li>🗑️ <strong>No dejes rastro</strong>: te llevas toda la basura, incluido el papel higiénico.</li>
        <li>🌅 <strong>Llega tarde, vete pronto</strong>: si haces vivac, monta al anochecer y recoge al amanecer.</li>
      </ul>

      <div class="bloque-seo">
        <h2>Preguntas frecuentes</h2>
        <div class="faq">
          <details v-for="q in preguntas" :key="q.p">
            <summary>{{ q.p }}</summary>
            <p>{{ q.r }}</p>
          </details>
        </div>
      </div>

      <div class="aviso">
        ⚠️ Toda la información de Acampamos es orientativa y con fines informativos. La normativa
        cambia con frecuencia: consulta siempre la fuente oficial antes de salir.
      </div>
    </div>
  </main>
</template>
