# ⛺ Acampamos

Mapa interactivo y **100 % gratuito** de campings de pago, zonas de acampada libre y áreas de
autocaravanas en España, con la **normativa de acampada de cada comunidad autónoma** explicada en
lenguaje sencillo.

Sin claves de API, sin backend, sin dependencias que instalar: son cuatro ficheros estáticos.

## Cómo arrancarlo

```bash
cd acampamos
python3 -m http.server 8000
# abre http://localhost:8000
```

También funciona abriendo `index.html` directamente en el navegador, pero con un servidor local
las peticiones a OpenStreetMap son más fiables.

## Qué usa (todo gratis y sin registro)

| Pieza | Servicio |
|---|---|
| Mapa base | [OpenStreetMap](https://www.openstreetmap.org) + [OpenTopoMap](https://opentopomap.org) |
| Librería de mapa | [Leaflet](https://leafletjs.com) 1.9 + MarkerCluster (CDN unpkg) |
| Datos de campings | [Overpass API](https://overpass-api.de) sobre datos de OpenStreetMap |
| Buscador de lugares y comunidad autónoma | [Nominatim](https://nominatim.openstreetmap.org) |
| Tipografías | Google Fonts (Fraunces + Nunito) |

## Estructura

```
acampamos/
├── index.html          Estructura y las tres vistas: Mapa, Normativa y Guía
├── styles.css          Estilo rural/camping (papel crema, verde bosque, terracota, mostaza)
├── app.js              Mapa, carga de datos, filtros, fichas y buscador
└── data/
    ├── normativa.js    Resumen de normativa de las 17 CCAA + Ceuta y Melilla
    └── muestra.js      Datos de respaldo si no hay conexión con Overpass
```

## Cómo funcionan los datos

1. Al abrir la web se lanza **una sola consulta a Overpass** que pide todos los
   `tourism=camp_site` y `tourism=caravan_site` de España (la primera carga puede tardar
   entre 10 y 60 segundos, según la carga del servidor público).
2. El resultado se guarda en `localStorage` durante **7 días**, así que las siguientes visitas
   son instantáneas. Para forzar una recarga: borra la clave `acampamos-datos-v1` del
   almacenamiento local, o cambia `CONFIG.clave` en `app.js`.
3. Si los tres servidores de Overpass fallan, se cargan los datos de muestra de
   `data/muestra.js` y se avisa en pantalla.

### Cómo se clasifica cada punto

| Etiqueta en OpenStreetMap | Cómo se muestra |
|---|---|
| `tourism=caravan_site` | 🚐 Área de autocaravanas |
| `tourism=camp_site` + `fee=no` o `backcountry=yes` | 🌲 Acampada libre / gratuita |
| Resto de `tourism=camp_site` | ⛺ Camping de pago |

Los campings sin dato de tarifa se muestran como *de pago*, que es lo habitual en España.
La calidad de los datos depende de OpenStreetMap: si ves un error, puedes corregirlo desde el
botón «Ver en OSM» de la ficha y la corrección beneficia a todo el mundo.

## Aviso sobre la normativa

El contenido de `data/normativa.js` es un **resumen orientativo con fines informativos**, no
asesoramiento legal. La acampada libre la regula cada comunidad autónoma, cada ayuntamiento y el
plan de gestión de cada espacio natural protegido, y cambia con frecuencia (sobre todo las
restricciones estivales por riesgo de incendio). Cada ficha incluye un botón **«Comprobar la
normativa vigente»** para verificarlo antes de salir.

## Ideas para seguir

- Ficha de precios y temporada por camping (requiere fuente de datos propia).
- Guardar favoritos y rutas en `localStorage`.
- Capa de refugios de montaña (`tourism=alpine_hut` y `wilderness_hut` en OSM).
- Avisos de riesgo de incendio por provincia.
- Modo offline completo con Service Worker.

## Licencia de los datos

Los datos de campings proceden de OpenStreetMap y se distribuyen bajo
[ODbL](https://www.openstreetmap.org/copyright). Mantén la atribución si publicas la web.
