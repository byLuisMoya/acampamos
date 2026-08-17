/* =========================================================
   Acampamos — Normativa de acampada en España
   ---------------------------------------------------------
   RESUMEN ORIENTATIVO con fines informativos. La normativa de
   acampada libre depende de cada comunidad autónoma, de cada
   ayuntamiento y del plan de gestión (PRUG/PORN) de cada
   espacio natural protegido, y cambia con frecuencia.
   Verifica siempre antes de acampar usando el enlace "Comprobar".

   estado: "prohibida" | "regulada" | "permitida"
   ========================================================= */

export const NORMATIVA_GENERAL = [
  {
    icono: "🇪🇸",
    titulo: "No existe una ley única para toda España",
    texto: "Cada comunidad autónoma regula la acampada. Como regla general, acampar fuera de un camping o de una zona habilitada está prohibido o requiere autorización previa."
  },
  {
    icono: "🏖️",
    titulo: "En la playa, nunca",
    texto: "La Ley de Costas (22/1988) prohíbe acampar y pernoctar en el dominio público marítimo-terrestre. Las multas municipales en zonas turísticas son habituales."
  },
  {
    icono: "🌿",
    titulo: "Parques nacionales y naturales",
    texto: "Casi siempre prohibido acampar. Algunos permiten vivac de alta montaña o refugios con reserva previa. Manda el plan de uso y gestión de cada parque."
  },
  {
    icono: "🔥",
    titulo: "El fuego es la línea roja",
    texto: "Hacer fuego, barbacoas o usar hornillos fuera de zonas habilitadas está prohibido, con restricciones máximas en época de alto riesgo de incendio (normalmente de junio a octubre)."
  },
  {
    icono: "🚜",
    titulo: "Terreno privado",
    texto: "Necesitas permiso expreso del propietario. En montes públicos hace falta autorización del organismo forestal, aunque la comunidad permita la acampada."
  },
  {
    icono: "💧",
    titulo: "Distancia al agua y a los pueblos",
    texto: "Muchas normas prohíben acampar cerca de cauces, embalses, captaciones de agua potable, carreteras o del casco urbano. Ante la duda, aléjate."
  }
];

export const NORMATIVA_CCAA = {
  andalucia: {
    nombre: "Andalucía",
    estado: "prohibida",
    resumen: "La acampada libre está prohibida con carácter general. Existe la figura de la «acampada nocturna» o campamento juvenil, que necesita autorización previa de la delegación territorial.",
    filas: [
      ["⛺","Acampada libre","Prohibida fuera de campings y zonas habilitadas. Los grupos organizados pueden pedir autorización con antelación."],
      ["🌙","Vivac","Tolerado/regulado en alta montaña de Sierra Nevada (por encima de la zona de refugios, montando al anochecer y recogiendo al amanecer). Consulta las normas del parque nacional cada temporada."],
      ["🌲","Espacios protegidos","Doñana, Cazorla, Sierra de Grazalema o Sierra Nevada tienen normas propias más estrictas; hay áreas de acampada controlada con reserva."],
      ["🚐","Autocaravanas","Puedes pernoctar dentro del vehículo aparcado legalmente. Muchos municipios costeros lo prohíben por ordenanza en verano."],
      ["🔥","Fuego","Prohibido del 1 de junio al 15 de octubre fuera de zonas habilitadas (época de peligro alto)."]
    ],
    norma: "Decreto 26/2018 de ordenación de campamentos de turismo y normativa de espacios naturales de Andalucía"
  },

  aragon: {
    nombre: "Aragón",
    estado: "regulada",
    resumen: "Acampada libre prohibida, pero la «acampada de montaña» (vivac) está regulada y es una de las más claras de España: se permite en alta montaña con condiciones.",
    filas: [
      ["⛺","Acampada libre","Prohibida en general. Necesitas autorización para acampadas de grupo."],
      ["🌙","Vivac de montaña","Permitido por encima de los 1.500 m de altitud (2.000 m en algunos espacios protegidos), con un máximo de tiendas y noches, y siempre fuera de zonas de reserva."],
      ["🌲","Ordesa y Monte Perdido","El parque nacional tiene su propia regulación: vivac permitido solo en cotas altas y con horario nocturno. Comprueba la web del parque antes de subir."],
      ["🚐","Autocaravanas","Pernocta permitida en aparcamientos autorizados; hay una red amplia de áreas en el Pirineo."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas; restricciones fuertes en verano."]
    ],
    norma: "Decreto 61/2006 de acampada de Aragón y normativa de espacios naturales protegidos"
  },

  asturias: {
    nombre: "Asturias",
    estado: "regulada",
    resumen: "Acampada libre prohibida, salvo la acampada de alta montaña, que está expresamente permitida por encima de una altitud determinada y solo por la noche.",
    filas: [
      ["⛺","Acampada libre","Prohibida en el resto del territorio. Hay áreas de acampada habilitadas en algunos concejos."],
      ["🌙","Vivac / alta montaña","Permitido por encima de los 1.600 m aproximadamente, entre el atardecer y el amanecer, con tienda pequeña y sin dejar rastro."],
      ["🌲","Picos de Europa / Somiedo","Normas propias del parque: hay zonas donde el vivac se limita o se prohíbe por protección de fauna. Consúltalo en el centro de visitantes."],
      ["🚐","Autocaravanas","Pernocta permitida aparcando legalmente; en Lagos de Covadonga y accesos hay restricciones de tráfico estacionales."],
      ["🔥","Fuego","Prohibido salvo en parrillas de áreas recreativas habilitadas y cuando no haya alerta por incendios."]
    ],
    norma: "Decreto 21/2013 de campamentos de turismo del Principado de Asturias y normativa de montaña"
  },

  baleares: {
    nombre: "Islas Baleares",
    estado: "prohibida",
    resumen: "Acampada libre prohibida en todas las islas. La alternativa oficial son los refugios y áreas de acampada públicas con reserva previa, muy baratas o gratuitas.",
    filas: [
      ["⛺","Acampada libre","Prohibida, con vigilancia intensa en cala y monte. Multas frecuentes en verano."],
      ["🏕️","Alternativa legal","Refugios y zonas de acampada del Consell de Mallorca (por ejemplo, a lo largo de la Ruta de Pedra en Sec / GR-221) y áreas en Menorca e Ibiza, con reserva online previa."],
      ["🌲","Espacios protegidos","S'Albufera, Cabrera o Ses Salines: acampada totalmente prohibida."],
      ["🚐","Autocaravanas","Pernocta muy restringida por ordenanzas municipales; usa áreas habilitadas o campings."],
      ["🔥","Fuego","Prohibido fuera de barbacoas habilitadas; alto riesgo de incendio casi todo el verano."]
    ],
    norma: "Normativa turística de las Illes Balears y refugios del Consell de Mallorca"
  },

  canarias: {
    nombre: "Canarias",
    estado: "permitida",
    resumen: "La mejor noticia para acampar gratis en España: la acampada libre está prohibida, pero cada Cabildo gestiona una red de zonas de acampada gratuitas con permiso online previo.",
    filas: [
      ["⛺","Acampada libre","Prohibida fuera de las zonas señalizadas."],
      ["🏕️","Zonas de acampada oficiales","Tenerife, Gran Canaria, La Palma, El Hierro, La Gomera y Lanzarote tienen áreas gratuitas (Las Lajas, Llanos de la Pez, El Pilar, etc.). Se solicita permiso por internet con días de antelación; suelen cerrar en verano por riesgo de incendio."],
      ["🌲","Parques nacionales","Teide, Caldera de Taburiente, Garajonay y Timanfaya: solo zonas y refugios autorizados, con permiso específico."],
      ["🚐","Autocaravanas","Pernocta tolerada en muchos aparcamientos, prohibida en zonas protegidas y en muchos frentes de playa."],
      ["🔥","Fuego","Solo en las barbacoas de las zonas recreativas y cuando no haya alerta declarada."]
    ],
    norma: "Reglamentos de zonas de acampada de los Cabildos insulares de Canarias"
  },

  cantabria: {
    nombre: "Cantabria",
    estado: "regulada",
    resumen: "Acampada libre prohibida, con la excepción del vivac de alta montaña. La franja costera está especialmente vigilada.",
    filas: [
      ["⛺","Acampada libre","Prohibida. Requiere autorización expresa para grupos y campamentos."],
      ["🌙","Vivac / alta montaña","Tolerado por encima de unos 1.500 m, solo de noche, con tienda mínima y fuera de espacios de reserva."],
      ["🌲","Picos de Europa","Zonas de vivac limitadas y reguladas por el parque nacional; consulta antes de subir a los Urrieles."],
      ["🚐","Autocaravanas","Pernocta permitida aparcando legalmente; ordenanzas municipales muy restrictivas en la costa (Santander, Noja, San Vicente)."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas."]
    ],
    norma: "Decreto 95/2002 de campamentos de turismo de Cantabria y normativa de montaña"
  },

  "castilla-la-mancha": {
    nombre: "Castilla-La Mancha",
    estado: "regulada",
    resumen: "Acampada libre prohibida, pero existen zonas de acampada controlada en montes públicos y áreas recreativas donde se puede acampar solicitando autorización.",
    filas: [
      ["⛺","Acampada libre","Prohibida sin autorización. En montes de utilidad pública se puede pedir permiso a la delegación provincial de Medio Ambiente."],
      ["🏕️","Zonas controladas","Hay áreas habilitadas en la Serranía de Cuenca, Sierra de Ayllón o Cabañeros con condiciones y aforo."],
      ["🌲","Espacios protegidos","Cabañeros, Tablas de Daimiel, Alto Tajo y Lagunas de Ruidera: acampada prohibida."],
      ["🚐","Autocaravanas","Pernocta permitida en aparcamientos legales; red creciente de áreas municipales."],
      ["🔥","Fuego","Prohibido del 1 de junio al 30 de septiembre; el resto del año solo en zonas habilitadas."]
    ],
    norma: "Decreto de campamentos de turismo de Castilla-La Mancha y normativa forestal (autorización de acampada en montes públicos)"
  },

  "castilla-y-leon": {
    nombre: "Castilla y León",
    estado: "regulada",
    resumen: "Acampada libre prohibida, con dos excepciones útiles: las zonas de acampada controlada autorizadas y el vivac de alta montaña en Gredos y Picos de Europa.",
    filas: [
      ["⛺","Acampada libre","Prohibida en general; se puede solicitar autorización de acampada por un número limitado de noches y tiendas."],
      ["🌙","Vivac","Permitido/tolerado en alta montaña (Gredos, Picos de Europa, Sanabria) cumpliendo las normas del espacio natural: solo de noche y sin fuego."],
      ["🏕️","Zonas controladas","Existen áreas de acampada controlada señalizadas en Sanabria, Gredos, Urbión y Ancares."],
      ["🚐","Autocaravanas","Pernocta permitida; red amplia de áreas municipales gratuitas en el interior."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas; restricciones máximas en verano."]
    ],
    norma: "Decreto de campamentos de turismo de Castilla y León y normativa de espacios naturales (acampadas y vivac)"
  },

  cataluna: {
    nombre: "Cataluña",
    estado: "regulada",
    resumen: "Acampada libre prohibida, pero el Pirineo tiene una red excelente de refugios de montaña y algunos parques permiten el vivac itinerante con condiciones.",
    filas: [
      ["⛺","Acampada libre","Prohibida. Requiere autorización del propietario y del ayuntamiento, además de comunicación previa para grupos."],
      ["🌙","Vivac itinerante","Regulado en algunos parques (Aigüestortes, Alt Pirineu, Cadí-Moixeró): una sola noche, cerca de refugios o por encima de cierta cota y solo en horario nocturno. Consulta el parque concreto."],
      ["🏔️","Refugios","La red de refugis guardats de la FEEC es la opción legal y económica más práctica para travesías."],
      ["🚐","Autocaravanas","Pernocta permitida aparcando legalmente; ordenanzas restrictivas en la Costa Brava en verano."],
      ["🔥","Fuego","Prohibido en terreno forestal y en la franja de 500 m entre el 15 de marzo y el 15 de octubre."]
    ],
    norma: "Decret 75/2020 de turisme de Catalunya y normativa de los parcs naturals"
  },

  extremadura: {
    nombre: "Extremadura",
    estado: "regulada",
    resumen: "Acampada libre prohibida sin autorización; se pueden solicitar acampadas puntuales y existen áreas habilitadas, sobre todo en la sierra.",
    filas: [
      ["⛺","Acampada libre","Prohibida sin autorización previa de la Junta; los grupos deben comunicarlo."],
      ["🌙","Vivac","Tolerado en alta montaña de Gredos y Sierra de Béjar respetando las normas del espacio natural."],
      ["🌲","Monfragüe","Parque nacional: acampada prohibida, con vigilancia por protección de aves."],
      ["🚐","Autocaravanas","Pernocta permitida; áreas municipales gratuitas en muchos pueblos."],
      ["🔥","Fuego","Prohibido en época de peligro alto (junio–octubre) fuera de zonas habilitadas."]
    ],
    norma: "Decreto de campamentos de turismo de Extremadura y normativa forestal autonómica"
  },

  galicia: {
    nombre: "Galicia",
    estado: "regulada",
    resumen: "Acampada libre prohibida como regla, pero se puede acampar en monte con permiso del propietario o de la comunidad de montes y comunicación previa. La costa está muy vigilada.",
    filas: [
      ["⛺","Acampada libre","Necesita autorización del titular del terreno (muchas veces una comunidad de montes vecinales) y respetar límites de tiendas y días."],
      ["🌲","Espacios protegidos","Illas Atlánticas: solo el camping autorizado de Cíes/Ons con reserva. Fragas do Eume y Serra do Xurés: acampada prohibida."],
      ["🏖️","Playas","Acampada y pernocta prohibidas en el dominio público marítimo-terrestre; multas frecuentes en verano."],
      ["🚐","Autocaravanas","Pernocta permitida aparcando legalmente; red creciente de áreas municipales."],
      ["🔥","Fuego","Muy restringido: Galicia aplica prohibiciones estrictas por riesgo de incendio."]
    ],
    norma: "Decreto 159/2019 de campamentos de turismo de Galicia y Lei de montes de Galicia"
  },

  "la-rioja": {
    nombre: "La Rioja",
    estado: "regulada",
    resumen: "Acampada libre prohibida salvo autorización; el vivac de montaña en la sierra se admite con condiciones.",
    filas: [
      ["⛺","Acampada libre","Prohibida sin autorización de la Consejería y permiso del propietario."],
      ["🌙","Vivac","Admitido en alta montaña (Sierra de la Demanda, Urbión, Cebollera) solo de noche y sin instalaciones."],
      ["🏕️","Áreas habilitadas","Hay refugios y áreas recreativas en la Sierra Riojana; algunos permiten acampada con reserva."],
      ["🚐","Autocaravanas","Pernocta permitida; varias áreas municipales gratuitas."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas."]
    ],
    norma: "Decreto de ordenación de campamentos de turismo de La Rioja y normativa de espacios naturales"
  },

  madrid: {
    nombre: "Comunidad de Madrid",
    estado: "prohibida",
    resumen: "Una de las comunidades más restrictivas: acampada libre prohibida en todo el territorio, con vigilancia intensa en la Sierra de Guadarrama.",
    filas: [
      ["⛺","Acampada libre","Prohibida. Solo campamentos autorizados y campings."],
      ["🌙","Vivac","Muy restringido. En el Parque Nacional de la Sierra de Guadarrama se limita a cotas altas y situaciones concretas; consulta la normativa del parque antes de subir, porque cambia por temporada."],
      ["🌲","Espacios protegidos","Peñalara, Pedriza y Cuenca Alta del Manzanares: acampada prohibida y aforos controlados. En la Pedriza hay limitación de acceso de vehículos."],
      ["🚐","Autocaravanas","Pernocta permitida aparcando legalmente, salvo ordenanza municipal contraria; muy restringido en accesos a la sierra."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas; en verano, prohibición total."]
    ],
    norma: "Decreto 88/1990 de campamentos de turismo de la Comunidad de Madrid y PRUG del Parque Nacional de la Sierra de Guadarrama"
  },

  murcia: {
    nombre: "Región de Murcia",
    estado: "prohibida",
    resumen: "Acampada libre prohibida. Las alternativas son campings y áreas recreativas o refugios de montes públicos que requieren autorización previa.",
    filas: [
      ["⛺","Acampada libre","Prohibida sin autorización de la Comunidad Autónoma."],
      ["🏕️","Áreas y refugios","En Sierra Espuña y otros montes públicos hay zonas de acampada y refugios que se solicitan por internet."],
      ["🌲","Espacios protegidos","Calblanque, Sierra Espuña y Cabo Cope: prohibido acampar y pernoctar fuera de zonas habilitadas; acceso restringido en verano."],
      ["🚐","Autocaravanas","Pernocta permitida en aparcamientos legales; prohibida en muchos frentes de playa por ordenanza."],
      ["🔥","Fuego","Prohibido fuera de barbacoas habilitadas; prohibición total en verano."]
    ],
    norma: "Decreto 19/1985 y normativa de campamentos y montes de la Región de Murcia"
  },

  navarra: {
    nombre: "Navarra",
    estado: "regulada",
    resumen: "Acampada libre prohibida sin autorización; algunos ayuntamientos y comunales sí la permiten puntualmente, y el vivac de montaña se tolera en el Pirineo.",
    filas: [
      ["⛺","Acampada libre","Necesita autorización del ayuntamiento o del titular del comunal. Sin permiso, sanción."],
      ["🌙","Vivac","Tolerado en alta montaña pirenaica de noche, fuera de reservas naturales."],
      ["🌲","Espacios protegidos","Selva de Irati, Bardenas Reales y Foz de Lumbier: acampada prohibida y accesos regulados con horario."],
      ["🚐","Autocaravanas","Pernocta permitida; buena red de áreas municipales."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas."]
    ],
    norma: "Decreto Foral de ordenación de los campamentos de turismo de Navarra y normativa de espacios naturales"
  },

  "pais-vasco": {
    nombre: "País Vasco",
    estado: "regulada",
    resumen: "Acampada libre prohibida, con vivac de montaña tolerado de noche. Cada diputación (Álava, Bizkaia, Gipuzkoa) tiene sus propias reglas en los parques.",
    filas: [
      ["⛺","Acampada libre","Prohibida sin autorización; los grupos necesitan permiso previo."],
      ["🌙","Vivac","Tolerado en monte fuera de espacios protegidos, montando al atardecer y recogiendo a primera hora."],
      ["🌲","Parques naturales","Urkiola, Gorbeia, Aizkorri-Aratz o Aiako Harria: consulta la normativa del parque; muchos permiten vivac solo junto a refugios."],
      ["🚐","Autocaravanas","Pernocta permitida aparcando legalmente; ordenanzas restrictivas en la costa de Gipuzkoa y Bizkaia."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas."]
    ],
    norma: "Decreto 396/2013 de ordenación de campings de Euskadi y normativa de los parques naturales"
  },

  valencia: {
    nombre: "Comunidad Valenciana",
    estado: "regulada",
    resumen: "Acampada libre prohibida, pero muchos parques naturales tienen zonas de acampada habilitadas que se reservan gratis por internet.",
    filas: [
      ["⛺","Acampada libre","Prohibida fuera de campings y áreas autorizadas."],
      ["🏕️","Zonas de acampada","Parques como Serra Calderona, Font Roja, Penyagolosa o Sierra de Espadán cuentan con áreas de acampada y refugios con autorización previa (formulario del parque)."],
      ["🌲","Espacios protegidos","Albufera, Montgó y Serra Gelada: acampada prohibida."],
      ["🚐","Autocaravanas","Pernocta permitida aparcando legalmente; muy restringida en la costa en temporada alta."],
      ["🔥","Fuego","Prohibido en terreno forestal y su franja de 500 m; prohibición total en época de peligro extremo."]
    ],
    norma: "Decreto 6/2015 de campamentos de turismo de la Comunitat Valenciana y normativa de parques naturales"
  },

  ceuta: {
    nombre: "Ceuta y Melilla",
    estado: "prohibida",
    resumen: "Territorio urbano muy limitado: la acampada libre está prohibida. Consulta las ordenanzas municipales para pernocta en autocaravana.",
    filas: [
      ["⛺","Acampada libre","Prohibida."],
      ["🚐","Autocaravanas","Solo en aparcamientos autorizados; consulta la ordenanza municipal."],
      ["🔥","Fuego","Prohibido fuera de zonas habilitadas."]
    ],
    norma: "Ordenanzas municipales de Ceuta y de Melilla"
  }
};

/* =========================================================
   Dónde pedir permiso para acampar gratis (cuando existe)
   Los enlaces abren una búsqueda para que siempre lleven al
   trámite vigente, aunque el organismo cambie su web.
   ========================================================= */
export const PERMISOS_CCAA = {
  canarias: [
    { texto: "Permiso de acampada — Cabildo de Tenerife", busqueda: "solicitud permiso zonas de acampada Cabildo de Tenerife" },
    { texto: "Permiso de acampada — Cabildo de Gran Canaria", busqueda: "autorización zonas de acampada Cabildo de Gran Canaria" },
    { texto: "Permiso de acampada — Cabildo de La Palma", busqueda: "permiso zona de acampada Cabildo de La Palma El Pilar" },
    { texto: "Permiso de acampada — Cabildo de El Hierro", busqueda: "permiso zona de acampada Hoya del Morcillo Cabildo El Hierro" }
  ],
  baleares: [
    { texto: "Reserva de refugios — Consell de Mallorca", busqueda: "reserva refugis Consell de Mallorca Pedra en Sec GR-221" }
  ],
  valencia: [
    { texto: "Autorización de acampada en parques naturales", busqueda: "autorización acampada parques naturales Generalitat Valenciana" }
  ],
  murcia: [
    { texto: "Autorización de acampada y refugios", busqueda: "autorización acampada Sierra Espuña Región de Murcia sede electrónica" }
  ],
  "castilla-y-leon": [
    { texto: "Autorización de acampada y zonas controladas", busqueda: "autorización acampada Junta de Castilla y León zonas de acampada controlada" }
  ],
  "castilla-la-mancha": [
    { texto: "Autorización de acampada en montes públicos", busqueda: "autorización acampada montes públicos Castilla-La Mancha" }
  ],
  cataluna: [
    { texto: "Refugios de montaña de la FEEC", busqueda: "reserva refugis guardats FEEC Pirineu" },
    { texto: "Vivac en parques naturales", busqueda: "normativa vivac parcs naturals Catalunya Aigüestortes Alt Pirineu" }
  ],
  aragon: [
    { texto: "Acampada de montaña en Aragón", busqueda: "normativa acampada montaña Aragón decreto vivac altitud" }
  ],
  andalucia: [
    { texto: "Autorización de acampada nocturna", busqueda: "autorización acampada nocturna Junta de Andalucía delegación territorial" }
  ],
  asturias: [
    { texto: "Acampada de alta montaña", busqueda: "normativa acampada alta montaña Asturias 1600 metros" }
  ],
  galicia: [
    { texto: "Acampada en monte vecinal", busqueda: "autorización acampada monte Xunta de Galicia comunidad de montes" }
  ]
};

/* Sinónimos que devuelve Nominatim al geolocalizar un punto */
export const ALIAS_CCAA = {
  "andalucia": "andalucia",
  "aragon": "aragon",
  "asturias": "asturias",
  "principado de asturias": "asturias",
  "illes balears": "baleares",
  "islas baleares": "baleares",
  "baleares": "baleares",
  "canarias": "canarias",
  "islas canarias": "canarias",
  "cantabria": "cantabria",
  "castilla-la mancha": "castilla-la-mancha",
  "castilla la mancha": "castilla-la-mancha",
  "castilla y leon": "castilla-y-leon",
  "cataluna": "cataluna",
  "catalunya": "cataluna",
  "extremadura": "extremadura",
  "galicia": "galicia",
  "la rioja": "la-rioja",
  "comunidad de madrid": "madrid",
  "madrid": "madrid",
  "region de murcia": "murcia",
  "murcia": "murcia",
  "navarra": "navarra",
  "comunidad foral de navarra": "navarra",
  "nafarroa": "navarra",
  "pais vasco": "pais-vasco",
  "euskadi": "pais-vasco",
  "euskal herria": "pais-vasco",
  "comunidad valenciana": "valencia",
  "comunitat valenciana": "valencia",
  "valencia": "valencia",
  "ceuta": "ceuta",
  "melilla": "ceuta"
};
