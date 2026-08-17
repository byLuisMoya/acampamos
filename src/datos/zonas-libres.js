/* =========================================================
   Acampamos — Zonas de acampada gratuita / controlada (curadas)
   ---------------------------------------------------------
   OpenStreetMap apenas tiene mapeadas las zonas oficiales de
   acampada gratuita de España, así que estas se añaden a mano
   y siempre se muestran en el mapa junto a los datos de OSM.

   ⚠️ Ubicación APROXIMADA y condiciones orientativas: casi todas
   exigen permiso previo gratuito y cierran en época de riesgo de
   incendio. Confirma siempre en la web del organismo gestor.
   ========================================================= */

export const ZONAS_LIBRES = [
  // ---------------- Canarias (permiso gratuito online) ----------------
  {
    id:"z-lajas", nombre:"Zona de acampada Las Lajas", lat:28.1989, lon:-16.6407,
    municipio:"Vilaflor (Tenerife)", ccaa:"canarias", gestor:"Cabildo de Tenerife",
    nota:"Zona de acampada gratuita en pinar, a unos 2.000 m, camino del Teide. Permiso previo obligatorio del Cabildo de Tenerife.",
    servicios:["drinking_water","toilets","tents","openfire"]
  },
  {
    id:"z-caldera", nombre:"Área recreativa La Caldera", lat:28.3234, lon:-16.5043,
    municipio:"La Orotava (Tenerife)", ccaa:"canarias", gestor:"Cabildo de Tenerife",
    nota:"Área recreativa con zona de acampada en la corona forestal, junto a Aguamansa. Permiso previo del Cabildo.",
    servicios:["drinking_water","toilets","tents"]
  },
  {
    id:"z-chanajiga", nombre:"Zona de acampada Chanajiga", lat:28.3444, lon:-16.6062,
    municipio:"Los Realejos (Tenerife)", ccaa:"canarias", gestor:"Cabildo de Tenerife",
    nota:"Zona de acampada en el monte de Los Realejos, con vistas al valle de La Orotava. Permiso previo del Cabildo.",
    servicios:["drinking_water","toilets","tents"]
  },
  {
    id:"z-pez", nombre:"Zona de acampada Llanos de la Pez", lat:27.9578, lon:-15.5836,
    municipio:"Tejeda (Gran Canaria)", ccaa:"canarias", gestor:"Cabildo de Gran Canaria",
    nota:"La zona de acampada más conocida de Gran Canaria, en la cumbre junto al Roque Nublo. Permiso previo gratuito del Cabildo.",
    servicios:["drinking_water","toilets","tents"]
  },
  {
    id:"z-pilar", nombre:"Zona de acampada El Pilar", lat:28.6070, lon:-17.8450,
    municipio:"El Paso (La Palma)", ccaa:"canarias", gestor:"Cabildo de La Palma",
    nota:"Área recreativa y de acampada en la Cumbre Vieja, salida de la Ruta de los Volcanes. Permiso previo del Cabildo.",
    servicios:["drinking_water","toilets","tents"]
  },
  {
    id:"z-morcillo", nombre:"Zona de acampada Hoya del Morcillo", lat:27.7135, lon:-18.0247,
    municipio:"El Pinar (El Hierro)", ccaa:"canarias", gestor:"Cabildo de El Hierro",
    nota:"Amplia zona de acampada en el pinar de El Hierro. Permiso previo del Cabildo.",
    servicios:["drinking_water","toilets","tents","caravans"]
  },

  // ---------------- Baleares (refugios con reserva) ----------------
  {
    id:"z-tossals", nombre:"Refugi de Tossals Verds", lat:39.8130, lon:2.8300,
    municipio:"Escorca (Mallorca)", ccaa:"baleares", gestor:"Consell de Mallorca",
    nota:"Refugio público en la Ruta de Pedra en Sec (GR-221). Alternativa legal a la acampada libre, con reserva previa y precio muy bajo.",
    servicios:["drinking_water","toilets","shower"]
  },
  {
    id:"z-sonamer", nombre:"Refugi de Son Amer", lat:39.8258, lon:2.8850,
    municipio:"Escorca (Mallorca)", ccaa:"baleares", gestor:"Consell de Mallorca",
    nota:"Refugio de la Serra de Tramuntana junto a Lluc, en el GR-221. Reserva previa obligatoria.",
    servicios:["drinking_water","toilets","shower"]
  },
  {
    id:"z-muleta", nombre:"Refugi de Muleta", lat:39.7975, lon:2.6942,
    municipio:"Sóller (Mallorca)", ccaa:"baleares", gestor:"Consell de Mallorca",
    nota:"Refugio junto al faro del Port de Sóller, en la Ruta de Pedra en Sec. Reserva previa.",
    servicios:["drinking_water","toilets","shower"]
  },

  // ---------------- Península ----------------
  {
    id:"z-penyagolosa", nombre:"Área de acampada de Penyagolosa", lat:40.2306, lon:-0.3175,
    municipio:"Vistabella del Maestrat (Castellón)", ccaa:"valencia", gestor:"Generalitat Valenciana",
    nota:"Zona de acampada del Parc Natural del Penyagolosa, junto al santuari de Sant Joan. Autorización previa del parque natural.",
    servicios:["drinking_water","toilets","tents"]
  },
  {
    id:"z-espuna", nombre:"Área de acampada de Sierra Espuña", lat:37.8830, lon:-1.5450,
    municipio:"Alhama de Murcia (Murcia)", ccaa:"murcia", gestor:"Región de Murcia",
    nota:"Zona de acampada del Parque Regional de Sierra Espuña. Autorización previa por la sede electrónica de la Región de Murcia.",
    servicios:["drinking_water","toilets","tents"]
  },
  {
    id:"z-tarifa", nombre:"Vivac de alta montaña de Sierra Nevada", lat:37.0530, lon:-3.3120,
    municipio:"Capileira / Güéjar Sierra (Granada)", ccaa:"andalucia", gestor:"Parque Nacional de Sierra Nevada",
    nota:"El vivac (tienda montada al anochecer y recogida al amanecer) se regula en las cotas altas del parque nacional. Consulta las condiciones vigentes antes de subir: cambian cada temporada.",
    servicios:[]
  }
];
