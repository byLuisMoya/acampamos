# ⛺ Acampamos

Mapa interactivo y **100 % gratuito** de campings de pago, zonas de acampada libre y áreas de
autocaravanas en España, con la **normativa de acampada de cada comunidad autónoma** explicada en
lenguaje sencillo.

**Vue 3 + Vite**, prerenderizado a HTML estático para SEO, instalable como app (PWA) y funcional
sin cobertura. Sin backend y sin claves de API.

```bash
npm install
npm run dev          # http://localhost:5173
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Compila y prerenderiza las 21 páginas + sitemap y robots |
| `npm run preview` | Sirve `dist/` para revisar la versión compilada |
| `npm run datos` | Descarga los campings de OpenStreetMap y regenera el catálogo |
| `npm run situar` | Recalcula municipio, provincia y comunidad sin volver a bajar el catálogo |
| `npm run iconos` | Regenera los iconos de la PWA y el favicon |

## Cómo está montado

```
acampamos/
├── index.html                  Plantilla base
├── vite.config.js              Vite + prerenderizado (vite-ssg) + PWA
├── public/
│   ├── datos/campings.json     Catálogo generado (3.401 sitios, 689 KB)
│   ├── iconos/, favicon.svg    Iconos de la PWA
│   └── og-acampamos.png        Imagen al compartir el enlace
├── src/
│   ├── main.js                 Arranque, router y datos estructurados del sitio
│   ├── rutas.js                Rutas de la aplicación
│   ├── config.js               Ajustes del sitio, tipos de sitio y servicios
│   ├── sw.js                   Service worker (offline y cachés)
│   ├── paginas/                Mapa, Normativa, Comunidad, Guía y 404
│   ├── componentes/            Mapa Leaflet, panel, ficha, cabecera y pie
│   ├── composables/            Carga del catálogo y utilidades de SEO
│   ├── datos/                  Normativa de las CCAA y zonas curadas
│   └── estilos/base.css        Estilo rural/camping
└── scripts/
    ├── actualizar_datos.py     Descarga los campings y sitúa cada uno en su municipio
    ├── generar_iconos.py       Dibuja los iconos sin dependencias
    └── generar_sitemap.mjs     sitemap.xml y robots.txt tras compilar
```

## Los datos

El catálogo es un **JSON estático** que se genera con Python y se sirve con la web. La versión
anterior consultaba Overpass en tiempo real y el mapa aparecía vacío: la API pública tarda un
minuto y devuelve 504 con frecuencia. Ahora la carga es instantánea.

```bash
npm run datos      # ~1 minuto: consulta Overpass y reescribe public/datos/campings.json
```

Se refresca solo el día 1 de cada mes con la acción `actualizar-datos.yml`, y también se puede
lanzar a mano desde la pestaña Actions de GitHub. Si el catálogo nuevo se queda por debajo del
85 % del anterior, el script no escribe nada y falla: Overpass responde a medias con cierta
frecuencia y publicar eso sería peor que no actualizar.

### Dónde está cada camping

OpenStreetMap solo dice el municipio de 837 de los 3.401 sitios, y la comunidad autónoma de
ninguno. Así que el municipio, la provincia y la comunidad se calculan metiendo las coordenadas
de cada sitio en los **términos municipales del Instituto Geográfico Nacional**, que llegan en
TopoJSON con el paquete [es-atlas](https://github.com/martgnz/es-atlas) (una devDependency: los
trae `npm install`). Resultado: los 3.401 sitios situados, en algo más de un segundo.

Antes esto se le preguntaba a Nominatim desde el navegador **cada vez que alguien abría una
ficha**: sin cobertura no salía la normativa y dependíamos de un servicio ajeno para un dato que
no cambia nunca. Ahora Nominatim solo queda de respaldo.

```bash
npm run situar     # recalcula dónde está cada sitio sin volver a bajar el catálogo
```

Los códigos del INE hacen de puente: los dos primeros dígitos del código de municipio son la
provincia, y de ahí sale la comunidad. Se va por código y no por nombre porque los nombres
cambian de forma («Araba/Álava», «A Coruña») y los códigos llevan décadas quietos.

Cruzando el resultado con el código postal que traen 815 sitios, coinciden 803 (98,5 %). Los 12
que no son códigos postales mal puestos en OpenStreetMap: el área de Albarracín tenía un CP de
Madrid y la de Monesterio, uno de Sevilla.

### Cómo se clasifica cada punto

| Etiqueta en OpenStreetMap | Cómo se muestra |
|---|---|
| `tourism=caravan_site` | 🚐 Área de autocaravanas |
| `tourism=camp_site` + `fee=no` o `backcountry=yes` | 🌲 Acampada libre / gratuita |
| Resto de `tourism=camp_site` | ⛺ Camping de pago |

Los campings sin dato de tarifa se muestran como *de pago*, que es lo habitual en España. La
calidad depende de OpenStreetMap: si ves un error, la ficha tiene un botón «Ver en OSM» para
corregirlo, y la corrección beneficia a todo el mundo.

Las **zonas oficiales de acampada gratuita** casi no están mapeadas en OSM (solo 62 en toda
España), así que se mantienen a mano en `src/datos/zonas-libres.js` y se añaden siempre al mapa.
Su ubicación es aproximada y así se indica en la ficha.

## SEO

- **HTML prerenderizado**: 21 páginas reales, no una SPA vacía. Cada comunidad autónoma tiene su
  propia URL (`/normativa/andalucia`) con contenido único.
- Título, descripción, canónica, Open Graph y Twitter Card por página (`src/composables/useSeo.js`).
- Datos estructurados: `WebSite`, `WebApplication`, `BreadcrumbList`, `Article`, `FAQPage` e `ItemList`.
- `sitemap.xml` y `robots.txt` generados en cada compilación.
- `lang="es"`, encabezados jerárquicos y enlazado interno entre comunidades.

Si usas un dominio propio, compílalo con la URL correcta para que las canónicas cuadren:

```bash
VITE_SITE_URL=https://acampamos.es npm run build
```

## PWA

- Instalable en Android (botón **⬇️ Instalar**) y en iPhone desde *Compartir → Añadir a pantalla de inicio*.
- Se abre a pantalla completa, con icono propio y icono adaptable.
- Funciona sin conexión: la interfaz y las páginas se guardan al instalar; el catálogo y las
  teselas del mapa que ya has visto se guardan según los usas (`src/sw.js`).
- Cuando hay una versión nueva avisa con un botón en vez de recargar de golpe.

## Despliegue en Render

El repositorio incluye `render.yaml`, así que se puede crear como **Blueprint** y queda
configurado solo. Si prefieres crearlo a mano (*New → Static Site*), estos son los valores:

| Campo | Valor |
|---|---|
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |
| Variable `NODE_VERSION` | `22` |
| Variable `VITE_SITE_URL` | la URL pública real, p. ej. `https://acampamos.onrender.com` |

`render.yaml` deja además dos cosas importantes resueltas:

- Una regla de *rewrite* a `/index.html` para las URLs que no existan, de modo que caigan en la
  página 404 de la aplicación. Las 21 páginas reales se sirven como ficheros, no pasan por ahí.
- Cabeceras de caché: `assets/` para siempre (llevan hash en el nombre), el catálogo una hora, y
  **`sw.js` sin caché nunca**, que es lo que evita que la gente se quede clavada en una versión
  antigua de la PWA.

> `VITE_SITE_URL` tiene que coincidir con el dominio público: es lo que se escribe en las URLs
> canónicas y en el sitemap. Si no coincide, Google ignora las canónicas.

Si algún día lo sirves bajo un subdirectorio en vez de en la raíz, compila con
`BASE_PATH=/subdirectorio/ npm run build`.

## Aviso sobre la normativa

El contenido de `src/datos/normativa.js` es un **resumen orientativo con fines informativos**, no
asesoramiento legal. La acampada libre la regula cada comunidad autónoma, cada ayuntamiento y el
plan de gestión de cada espacio natural protegido, y cambia con frecuencia (sobre todo las
restricciones de verano por riesgo de incendio). Cada ficha incluye un botón **«Comprobar la
normativa vigente»** para verificarlo antes de salir.

## Ideas para seguir

- Páginas por provincia (`/campings/granada`) para captar búsquedas locales.
- Favoritos y rutas guardadas en el dispositivo.
- Capa de refugios de montaña (`tourism=alpine_hut` y `wilderness_hut` en OSM).
- Avisos de riesgo de incendio por provincia.
- Fotos y precios propios de cada camping.

## Licencia

Código bajo licencia MIT. Los términos municipales son del Instituto Geográfico Nacional. Los
datos de campings proceden de OpenStreetMap y se distribuyen bajo
[ODbL](https://www.openstreetmap.org/copyright): mantén la atribución si publicas la web.
