/* =========================================================
   Acampamos — Datos de MUESTRA (respaldo)
   ---------------------------------------------------------
   Solo se usan si no hay conexión con Overpass (OpenStreetMap).
   Coordenadas aproximadas al municipio: sirven para orientarte
   en el mapa, no como ubicación exacta. Comprueba siempre la
   dirección real en la web del establecimiento.
   ========================================================= */

export const DATOS_MUESTRA = [
  // ---------- Campings de pago ----------
  { id:"m1",  tipo:"pago",  nombre:"Camping Nàutic Almatà",        lat:42.2352, lon:3.0985,  municipio:"Castelló d'Empúries (Girona)" },
  { id:"m2",  tipo:"pago",  nombre:"Camping Las Dunas",            lat:42.1830, lon:3.1060,  municipio:"Sant Pere Pescador (Girona)" },
  { id:"m3",  tipo:"pago",  nombre:"Camping La Ballena Alegre",    lat:42.1660, lon:3.1140,  municipio:"Sant Pere Pescador (Girona)" },
  { id:"m4",  tipo:"pago",  nombre:"Camping Playa Montroig",       lat:41.0430, lon:0.9820,  municipio:"Mont-roig del Camp (Tarragona)" },
  { id:"m5",  tipo:"pago",  nombre:"Camping Vilanova Park",        lat:41.2340, lon:1.6880,  municipio:"Vilanova i la Geltrú (Barcelona)" },
  { id:"m6",  tipo:"pago",  nombre:"Camping Villasol",             lat:38.5450, lon:-0.1290, municipio:"Benidorm (Alicante)" },
  { id:"m7",  tipo:"pago",  nombre:"Camping Marjal Costa Blanca",  lat:38.1900, lon:-0.7600, municipio:"Crevillent (Alicante)" },
  { id:"m8",  tipo:"pago",  nombre:"Camping Kiko Park Oliva",      lat:38.9450, lon:-0.1030, municipio:"Oliva (Valencia)" },
  { id:"m9",  tipo:"pago",  nombre:"Camping Cabo de Gata",         lat:36.8160, lon:-2.2390, municipio:"Níjar (Almería)" },
  { id:"m10", tipo:"pago",  nombre:"Camping Roche",                lat:36.3110, lon:-6.1210, municipio:"Conil de la Frontera (Cádiz)" },
  { id:"m11", tipo:"pago",  nombre:"Camping Suspiro del Moro",     lat:37.0860, lon:-3.6220, municipio:"Otura (Granada)" },
  { id:"m12", tipo:"pago",  nombre:"Camping El Escorial",          lat:40.5930, lon:-4.1010, municipio:"El Escorial (Madrid)" },
  { id:"m13", tipo:"pago",  nombre:"Camping Monte Holiday",        lat:40.9470, lon:-3.7000, municipio:"Gargantilla del Lozoya (Madrid)" },
  { id:"m14", tipo:"pago",  nombre:"Camping Picos de Europa",      lat:43.3520, lon:-4.9540, municipio:"Onís (Asturias)" },
  { id:"m15", tipo:"pago",  nombre:"Camping La Isla Picos de Europa", lat:43.1520, lon:-4.6670, municipio:"Camaleño (Cantabria)" },
  { id:"m16", tipo:"pago",  nombre:"Camping Playa Joyel",          lat:43.4870, lon:-3.5420, municipio:"Noja (Cantabria)" },
  { id:"m17", tipo:"pago",  nombre:"Camping Zumaia",               lat:43.2910, lon:-2.2560, municipio:"Zumaia (Gipuzkoa)" },
  { id:"m18", tipo:"pago",  nombre:"Camping As Cancelas",          lat:42.8990, lon:-8.5200, municipio:"Santiago de Compostela (A Coruña)" },
  { id:"m19", tipo:"pago",  nombre:"Camping Boltaña",              lat:42.4430, lon:0.0580,  municipio:"Boltaña (Huesca)" },
  { id:"m20", tipo:"pago",  nombre:"Camping El Astral",            lat:41.5010, lon:-5.0060, municipio:"Tordesillas (Valladolid)" },
  { id:"m21", tipo:"pago",  nombre:"Camping Lago de Sanabria",     lat:42.1070, lon:-6.7000, municipio:"Galende (Zamora)" },
  { id:"m22", tipo:"pago",  nombre:"Camping Monfragüe",            lat:39.9440, lon:-6.0320, municipio:"Malpartida de Plasencia (Cáceres)" },
  { id:"m23", tipo:"pago",  nombre:"Camping Sierra de Gata",       lat:40.2350, lon:-6.6060, municipio:"Gata (Cáceres)" },
  { id:"m24", tipo:"pago",  nombre:"Camping Ría de Arosa",         lat:42.5940, lon:-8.9370, municipio:"A Pobra do Caramiñal (A Coruña)" },

  // ---------- Zonas de acampada libre / gratuita (con permiso previo) ----------
  { id:"m30", tipo:"libre", nombre:"Zona de acampada Las Lajas",    lat:28.1990, lon:-16.6410, municipio:"Vilaflor (Tenerife)",     nota:"Gratuita. Permiso previo del Cabildo de Tenerife." },
  { id:"m31", tipo:"libre", nombre:"Zona de acampada Llanos de la Pez", lat:27.9570, lon:-15.5850, municipio:"Tejeda (Gran Canaria)", nota:"Gratuita. Permiso previo del Cabildo de Gran Canaria." },
  { id:"m32", tipo:"libre", nombre:"Zona de acampada El Pilar",     lat:28.6070, lon:-17.8450, municipio:"El Paso (La Palma)",     nota:"Gratuita. Permiso previo del Cabildo de La Palma." },
  { id:"m33", tipo:"libre", nombre:"Refugio de Tossals Verds",      lat:39.8130, lon:2.8300,   municipio:"Escorca (Mallorca)",     nota:"Refugio del Consell de Mallorca en la Ruta de Pedra en Sec. Reserva previa." },
  { id:"m34", tipo:"libre", nombre:"Área de acampada de Sierra Espuña", lat:37.8830, lon:-1.5450, municipio:"Alhama de Murcia (Murcia)", nota:"Autorización previa de la Región de Murcia." },

  // ---------- Áreas de autocaravanas ----------
  { id:"m40", tipo:"autocaravanas", nombre:"Área de autocaravanas de Ainsa",  lat:42.4180, lon:0.1380,  municipio:"Aínsa (Huesca)" },
  { id:"m41", tipo:"autocaravanas", nombre:"Área de autocaravanas de Ronda",  lat:36.7420, lon:-5.1660, municipio:"Ronda (Málaga)" },
  { id:"m42", tipo:"autocaravanas", nombre:"Área de autocaravanas de Cangas de Onís", lat:43.3510, lon:-5.1300, municipio:"Cangas de Onís (Asturias)" }
];
