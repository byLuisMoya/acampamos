#!/usr/bin/env python3
"""
Acampamos — actualizador del catálogo de campings
==================================================

Descarga de OpenStreetMap (vía Overpass API) todos los campings y áreas de
autocaravanas de España y genera `public/datos/campings.json`, que es lo que
carga la web. Así la web no depende de Overpass en tiempo real: Overpass es
lento y devuelve 504 con frecuencia.

A cada sitio le calcula además su municipio, su provincia y su comunidad
autónoma metiendo sus coordenadas en los términos municipales del Instituto
Geográfico Nacional (paquete es-atlas, que trae `npm install`). Antes eso se le
preguntaba a Nominatim en el navegador cada vez que alguien abría una ficha:
ahora se resuelve aquí, una vez al mes.

Uso:
    python3 scripts/actualizar_datos.py

Opciones:
    --salida RUTA     Fichero de salida (por defecto public/datos/campings.json)
    --atlas RUTA      Términos municipales del IGN (por defecto los de es-atlas)
    --solo-situar     No consulta Overpass: recalcula municipio, provincia y
                      comunidad del catálogo que ya hay
    --tiempo SEG      Timeout por servidor (por defecto 300)
    --suelo N         Fracción mínima del catálogo anterior que hay que
                      alcanzar para dar el resultado por bueno (0.85 = 85 %)
    --forzar          Escribe aunque no se alcance ese suelo
    --seco            No escribe nada, solo informa de lo que descargaría

Solo usa la librería estándar: no hace falta pip install.
"""

import argparse
import json
import math
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA_POR_DEFECTO = RAIZ / "public" / "datos" / "campings.json"
# Términos municipales oficiales del Instituto Geográfico Nacional, empaquetados
# en TopoJSON por es-atlas (devDependency: los trae `npm install`).
ATLAS_POR_DEFECTO = RAIZ / "node_modules" / "es-atlas" / "es" / "municipalities.json"

SERVIDORES = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.osm.jp/api/interpreter",
]

CONSULTA = """
[out:json][timeout:600];
area["ISO3166-1"="ES"][admin_level=2]->.es;
(
  nwr["tourism"="camp_site"](area.es);
  nwr["tourism"="caravan_site"](area.es);
);
out center tags;
"""

# Etiquetas de OSM que tratamos como "servicios" del camping.
# La web las traduce a texto legible; aquí guardamos solo la clave.
SERVICIOS = [
    "drinking_water", "toilets", "shower", "power_supply", "internet_access",
    "swimming_pool", "dog", "static_caravans", "tents", "caravans",
    "sanitary_dump_station", "openfire", "wheelchair", "washing_machine",
]

VALORES_NEGATIVOS = {"no", "none", "0", "false"}

# Overpass contesta a medias más a menudo de lo que parece: un servidor
# sobrecargado devuelve 2xx con una fracción de los datos. Sin este suelo, el
# cron mensual publicaría ese catálogo mutilado y nadie se enteraría.
SUELO_POR_DEFECTO = 0.85

# Un camping a pie de playa puede caer unos metros fuera del término municipal:
# las lindes del atlas vienen redondeadas a una rejilla de unos 200 m. Hasta
# esta distancia lo damos por dentro del término más cercano; más lejos
# preferimos dejarlo sin municipio que inventárselo. Con el catálogo de 3.401
# sitios, el rescate más lejano se queda en 0,8 km: 3 km es margen de sobra.
MARGEN_COSTA_KM = 3

# Código INE de provincia (los dos primeros dígitos del código de municipio) →
# comunidad autónoma, con las claves de NORMATIVA_CCAA en src/datos/normativa.js.
# Vamos por código y no por nombre porque los nombres cambian de forma («Araba/
# Álava», «A Coruña», «Illes Balears») y los códigos llevan décadas quietos.
CCAA_POR_INE = {
    "01": "pais-vasco", "20": "pais-vasco", "48": "pais-vasco",
    "02": "castilla-la-mancha", "13": "castilla-la-mancha", "16": "castilla-la-mancha",
    "19": "castilla-la-mancha", "45": "castilla-la-mancha",
    "03": "valencia", "12": "valencia", "46": "valencia",
    "04": "andalucia", "11": "andalucia", "14": "andalucia", "18": "andalucia",
    "21": "andalucia", "23": "andalucia", "29": "andalucia", "41": "andalucia",
    "05": "castilla-y-leon", "09": "castilla-y-leon", "24": "castilla-y-leon",
    "34": "castilla-y-leon", "37": "castilla-y-leon", "40": "castilla-y-leon",
    "42": "castilla-y-leon", "47": "castilla-y-leon", "49": "castilla-y-leon",
    "06": "extremadura", "10": "extremadura",
    "07": "baleares",
    "08": "cataluna", "17": "cataluna", "25": "cataluna", "43": "cataluna",
    "15": "galicia", "27": "galicia", "32": "galicia", "36": "galicia",
    "22": "aragon", "44": "aragon", "50": "aragon",
    "26": "la-rioja",
    "28": "madrid",
    "30": "murcia",
    "31": "navarra",
    "33": "asturias",
    "35": "canarias", "38": "canarias",
    "39": "cantabria",
    # Ceuta y Melilla comparten ficha de normativa
    "51": "ceuta", "52": "ceuta",
}

# El atlas del IGN incluye el 54, que es Gibraltar: cartografía española, pero
# ni provincia ni comunidad. Los campings de allí se quedan sin situar.
INE_SIN_COMUNIDAD = {"54"}

# El atlas usa el nombre oficial bilingüe, con las dos lenguas y una barra en
# medio. «Camping de Peñíscola · Castelló/Castellón» queda raro en una ficha, así
# que para estas cinco nos quedamos con una sola forma. Las demás (A Coruña,
# Girona, Bizkaia, Ourense…) van tal cual: es como se las llama también en
# castellano.
NOMBRE_PROVINCIA = {
    "01": "Álava",
    "03": "Alicante",
    "07": "Baleares",
    "12": "Castellón",
    "46": "Valencia",
}


def descargar():
    """Prueba los servidores de Overpass en orden hasta que uno responda."""
    datos = urllib.parse.urlencode({"data": CONSULTA}).encode()
    ultimo_error = None

    for intento, servidor in enumerate(SERVIDORES, 1):
        print(f"[{intento}/{len(SERVIDORES)}] Consultando {servidor} …", flush=True)
        arranque = time.time()
        peticion = urllib.request.Request(
            servidor,
            data=datos,
            headers={
                "Content-Type": "application/x-www-form-urlencoded",
                # Overpass pide identificarse; ayuda a que no nos limiten.
                "User-Agent": "Acampamos/1.0 (mapa de campings de España; github.com/byLuisMoya/acampamos)",
            },
        )
        try:
            with urllib.request.urlopen(peticion, timeout=ARGS.tiempo) as respuesta:
                bruto = json.load(respuesta)
            elementos = bruto.get("elements", [])
            if not elementos:
                raise ValueError("respuesta sin elementos")
            print(f"    ✓ {len(elementos)} elementos en {time.time() - arranque:.0f} s")
            return elementos
        except (urllib.error.HTTPError, urllib.error.URLError, ValueError, TimeoutError) as error:
            ultimo_error = error
            print(f"    ✗ {error}")
            time.sleep(3)

    raise SystemExit(f"No ha respondido ningún servidor de Overpass. Último error: {ultimo_error}")


def normalizar(elemento):
    """Convierte un elemento de OSM al formato compacto que usa la web."""
    etiquetas = elemento.get("tags", {})
    centro = elemento.get("center", {})
    lat = elemento.get("lat", centro.get("lat"))
    lon = elemento.get("lon", centro.get("lon"))
    if lat is None or lon is None:
        return None

    if etiquetas.get("tourism") == "caravan_site":
        tipo = "autocaravanas"
    elif etiquetas.get("fee") == "no" or etiquetas.get("backcountry") == "yes":
        tipo = "libre"
    else:
        tipo = "pago"

    servicios = [
        clave for clave in SERVICIOS
        if etiquetas.get(clave) and etiquetas[clave].lower() not in VALORES_NEGATIVOS
    ]

    nombre = etiquetas.get("name") or etiquetas.get("operator")
    if not nombre:
        nombre = "Área de autocaravanas sin nombre" if tipo == "autocaravanas" else "Camping sin nombre"

    sitio = {
        "id": f"{elemento['type']}/{elemento['id']}",
        "tipo": tipo,
        "nombre": nombre,
        "lat": round(float(lat), 5),
        "lon": round(float(lon), 5),
    }

    opcionales = {
        # La provincia ya no sale de aquí: se calcula por coordenadas, que la
        # traen 3 de cada 4 sitios sin ninguna etiqueta de dirección.
        "municipio": etiquetas.get("addr:city"),
        "direccion": " ".join(filter(None, [etiquetas.get("addr:street"), etiquetas.get("addr:housenumber")])),
        "cp": etiquetas.get("addr:postcode"),
        "telefono": etiquetas.get("phone") or etiquetas.get("contact:phone"),
        "web": etiquetas.get("website") or etiquetas.get("contact:website"),
        "email": etiquetas.get("email") or etiquetas.get("contact:email"),
        "estrellas": etiquetas.get("stars"),
        "horario": etiquetas.get("opening_hours"),
        "capacidad": etiquetas.get("capacity"),
        "nota": etiquetas.get("description"),
    }
    # Solo guardamos lo que tiene valor: el fichero pasa de ~1,9 MB a ~1 MB.
    for clave, valor in opcionales.items():
        if valor:
            sitio[clave] = valor

    if etiquetas.get("fee") == "no":
        sitio["tarifa"] = "Gratuito"
    elif etiquetas.get("fee") == "yes":
        sitio["tarifa"] = "De pago"

    if servicios:
        sitio["servicios"] = servicios

    return sitio


def cargar_limites(ruta):
    """Lee los términos municipales del atlas del IGN (paquete es-atlas).

    Viene en TopoJSON: las lindes se guardan una sola vez, como enteros y en
    incrementos, y cada municipio dice qué trozos usa. Ocupa 1,7 MB en vez de
    los 20 y pico que ocuparía escribiendo cada contorno entero, pero hay que
    descomprimirlo antes de poder preguntarle nada.
    """
    fichero = Path(ruta)
    if not fichero.exists():
        print(f"\n! No está el atlas en {fichero}: los sitios saldrán sin municipio ni comunidad.")
        print("  Instálalo con: npm install")
        return []

    atlas = json.loads(fichero.read_text(encoding="utf-8"))
    arcos = descomprimir(atlas)

    provincias = {
        pieza["id"]: NOMBRE_PROVINCIA.get(pieza["id"], pieza["properties"]["name"])
        for pieza in atlas["objects"]["provinces"]["geometries"]
    }
    desconocidas = sorted(set(provincias) - set(CCAA_POR_INE) - INE_SIN_COMUNIDAD)
    if desconocidas:
        raise SystemExit(
            "\nProvincias del atlas que no sabemos en qué comunidad caen: "
            + ", ".join(f"{ine} ({provincias[ine]})" for ine in desconocidas)
            + "\nAñádelas a CCAA_POR_INE."
        )

    municipios = []
    for pieza in atlas["objects"]["municipalities"]["geometries"]:
        ine = pieza.get("id") or ""
        provincia_ine = ine[:2]
        ccaa = CCAA_POR_INE.get(provincia_ine)
        if not ccaa:
            continue

        lineas = [anillo_de(indices, arcos) for indices in anillos_de(pieza)]
        lineas = [linea for linea in lineas if len(linea) > 2]
        if not lineas:
            continue

        latitudes = [p[0] for linea in lineas for p in linea]
        longitudes = [p[1] for linea in lineas for p in linea]
        municipios.append({
            "ine": ine,
            "nombre": pieza["properties"]["name"],
            "provincia": provincias.get(provincia_ine, ""),
            "ccaa": ccaa,
            "marco": [min(latitudes), min(longitudes), max(latitudes), max(longitudes)],
            "lineas": lineas,
        })

    indexar(municipios)
    faltan = sorted(set(CCAA_POR_INE.values()) - {m["ccaa"] for m in municipios})
    if faltan:
        raise SystemExit("\nEl atlas no trae municipios de: " + ", ".join(faltan))

    puntos = sum(len(linea) for m in municipios for linea in m["lineas"])
    miles = lambda n: f"{n:,}".replace(",", ".")
    print(f"\nTérminos municipales  : {miles(len(municipios))}, {miles(puntos)} puntos de linde")
    return municipios


def descomprimir(atlas):
    """Convierte los arcos del TopoJSON en listas de (lat, lon) de verdad.

    Cada arco viene como un punto de partida y una ristra de incrementos sobre
    una rejilla de enteros; `transform` dice cómo volver a grados.
    """
    escala = atlas["transform"]["scale"]
    traslado = atlas["transform"]["translate"]

    arcos = []
    for bruto in atlas["arcs"]:
        x = y = 0
        puntos = []
        for dx, dy in bruto:
            x += dx
            y += dy
            puntos.append((round(y * escala[1] + traslado[1], 5), round(x * escala[0] + traslado[0], 5)))
        arcos.append(puntos)
    return arcos


def anillos_de(pieza):
    """Los anillos de un municipio, sea de una pieza o de varias."""
    if pieza["type"] == "Polygon":
        return pieza["arcs"]
    if pieza["type"] == "MultiPolygon":
        return [anillo for poligono in pieza["arcs"] for anillo in poligono]
    return []


def anillo_de(indices, arcos):
    """Empalma los arcos de un anillo.

    Un índice negativo significa recorrer ese arco al revés (así se comparte la
    linde entre dos municipios sin repetirla). Al empalmar se quita el primer
    punto, que es el último del arco anterior.
    """
    puntos = []
    for indice in indices:
        arco = arcos[indice] if indice >= 0 else arcos[-1 - indice][::-1]
        puntos.extend(arco if not puntos else arco[1:])
    return puntos


def indexar(zonas):
    """Prepara los contornos para preguntarles miles de veces.

    Anotamos de cada tramo entre qué latitudes se mueve: así, para saber si un
    punto cae dentro, solo hay que recorrer los tramos que pasan por su altura.
    """
    for zona in zonas:
        zona["tramos"] = [
            (min(p[0] for p in linea), max(p[0] for p in linea), linea)
            for linea in zona["lineas"]
        ]
    return zonas


def dentro(lat, lon, zona):
    """¿Cae el punto dentro del contorno?

    Cuenta cuántas veces cruza el contorno una semirrecta que sale del punto
    hacia el este: impar es dentro, par es fuera. Da igual el orden de los
    tramos, y los enclaves (un hueco dentro del término) salen bien solos
    porque añaden dos cruces más.
    """
    min_lat, min_lon, max_lat, max_lon = zona["marco"]
    if not (min_lat <= lat <= max_lat and min_lon <= lon <= max_lon):
        return False

    cruces = 0
    for min_tramo, max_tramo, linea in zona["tramos"]:
        if not min_tramo <= lat <= max_tramo:
            continue
        for (lat1, lon1), (lat2, lon2) in zip(linea, linea[1:]):
            # El tramo tiene que abarcar la latitud del punto. Comparar con > a
            # los dos lados evita contar dos veces los vértices.
            if (lat1 > lat) == (lat2 > lat):
                continue
            corte = lon1 + (lat - lat1) / (lat2 - lat1) * (lon2 - lon1)
            if corte > lon:
                cruces += 1
    return cruces % 2 == 1


def km_al_contorno(lat, lon, zona):
    """Distancia del punto al contorno, en kilómetros.

    Mide a los tramos, no solo a los vértices: en una linde larga y recta el
    vértice más cercano puede estar a kilómetros aunque la línea te pase al
    lado. A esta escala la Tierra es lo bastante plana para trabajar en
    kilómetros planos, corrigiendo las longitudes por la latitud.
    """
    coseno = math.cos(math.radians(lat))
    en_km = lambda plat, plon: ((plon - lon) * 111.32 * coseno, (plat - lat) * 111.32)

    mejor = float("inf")
    for linea in zona["lineas"]:
        for extremo1, extremo2 in zip(linea, linea[1:]):
            x1, y1 = en_km(*extremo1)
            x2, y2 = en_km(*extremo2)
            dx, dy = x2 - x1, y2 - y1
            largo = dx * dx + dy * dy
            # Cuánto hay que avanzar por el tramo para quedar enfrente del punto
            avance = 0.0 if largo == 0 else max(0.0, min(1.0, -(x1 * dx + y1 * dy) / largo))
            cx, cy = x1 + avance * dx, y1 + avance * dy
            mejor = min(mejor, cx * cx + cy * cy)
    return math.sqrt(mejor)


def situar(sitios, municipios):
    """Pone municipio, provincia y comunidad a cada sitio por sus coordenadas."""
    if not municipios:
        return

    colocados = 0
    rescatados = 0

    for sitio in sitios:
        lat, lon = sitio["lat"], sitio["lon"]
        suyo = next((m for m in municipios if dentro(lat, lon, m)), None)

        if suyo is None:
            # Un camping a pie de playa puede caer unos metros fuera: la linde
            # del atlas viene redondeada a unos 200 m. Nos quedamos con el
            # término más cercano si está a un paso; más lejos, sin municipio.
            cerca = [
                m for m in municipios
                if m["marco"][0] - 0.1 <= lat <= m["marco"][2] + 0.1
                and m["marco"][1] - 0.1 <= lon <= m["marco"][3] + 0.1
            ]
            candidato = min(cerca, key=lambda m: km_al_contorno(lat, lon, m), default=None)
            if candidato and km_al_contorno(lat, lon, candidato) <= MARGEN_COSTA_KM:
                suyo = candidato
                rescatados += 1

        if suyo is None:
            continue

        # El municipio oficial gana al addr:city de OpenStreetMap: ese lo
        # escribe cada quien y muchas veces es la aldea, no el municipio.
        sitio["municipio"] = suyo["nombre"]
        sitio["provincia"] = suyo["provincia"]
        sitio["ccaa"] = suyo["ccaa"]
        colocados += 1

    total = len(sitios)
    print(f"Situados              : {colocados} de {total} ({colocados / total:.0%})")
    if rescatados:
        print(f"  · {rescatados} por cercanía (costa o linde redondeada)")
    if colocados < total:
        print(f"  · {total - colocados} sin situar: fuera de España (¿Andorra, Portugal, Francia?)")



def quitar_duplicados(sitios):
    """OSM a veces tiene el mismo camping como nodo y como polígono."""
    vistos = set()
    limpios = []
    for sitio in sitios:
        clave = (sitio["nombre"], round(sitio["lat"], 3), round(sitio["lon"], 3))
        if clave in vistos:
            continue
        vistos.add(clave)
        limpios.append(sitio)
    return limpios


def comprobar_suelo(por_tipo, ruta_anterior, suelo):
    """Compara el catálogo nuevo con el que ya había publicado.

    Devuelve la lista de mermas encontradas (vacía si todo está en orden).
    Si no hay catálogo anterior no hay nada que comparar: primera vez.
    """
    anterior = Path(ruta_anterior)
    if not anterior.exists():
        return []

    try:
        viejo = json.loads(anterior.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as error:
        print(f"\n! No se ha podido leer el catálogo anterior ({error}): no se compara.")
        return []

    mermas = []
    nuevo_total = sum(por_tipo.values())
    viejo_total = viejo.get("total") or len(viejo.get("sitios", []))

    def revisar(que, antes, ahora):
        if antes and ahora < antes * suelo:
            mermas.append(f"{que}: {antes} → {ahora} ({ahora / antes:.0%} de lo que había)")

    revisar("total", viejo_total, nuevo_total)
    for tipo, antes in (viejo.get("por_tipo") or {}).items():
        revisar(tipo, antes, por_tipo.get(tipo, 0))

    return mermas


def guardar(catalogo):
    salida = Path(ARGS.salida)
    salida.parent.mkdir(parents=True, exist_ok=True)
    salida.write_text(json.dumps(catalogo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"\n✓ Escrito {salida.relative_to(RAIZ)} ({salida.stat().st_size / 1024:.0f} KB)")


def main():
    if ARGS.solo_situar:
        # Para cuando cambia el atlas o la forma de situar los sitios: no hay
        # por qué volver a molestar a Overpass, las coordenadas ya las tenemos.
        catalogo = json.loads(Path(ARGS.salida).read_text(encoding="utf-8"))
        sitios = catalogo["sitios"]
        print(f"Catálogo actual       : {len(sitios)} sitios ({catalogo.get('generado', 'sin fecha')})")
        situar(sitios, cargar_limites(ARGS.atlas))
        catalogo["sitios"] = sitios
        guardar(catalogo)
        return

    elementos = descargar()

    sitios = [s for s in (normalizar(e) for e in elementos) if s]
    antes = len(sitios)
    sitios = quitar_duplicados(sitios)
    situar(sitios, cargar_limites(ARGS.atlas))
    sitios.sort(key=lambda s: (s["tipo"], s["nombre"]))

    por_tipo = {}
    for sitio in sitios:
        por_tipo[sitio["tipo"]] = por_tipo.get(sitio["tipo"], 0) + 1

    catalogo = {
        "generado": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "fuente": "OpenStreetMap · Overpass API",
        "licencia": "ODbL — https://www.openstreetmap.org/copyright",
        "total": len(sitios),
        "por_tipo": por_tipo,
        "sitios": sitios,
    }

    print(f"\nDuplicados eliminados : {antes - len(sitios)}")
    print(f"Total de sitios       : {len(sitios)}")
    for tipo, cuantos in sorted(por_tipo.items()):
        print(f"  · {tipo:<15} {cuantos}")

    mermas = comprobar_suelo(por_tipo, ARGS.salida, ARGS.suelo)
    if mermas:
        print("\n! El catálogo nuevo es mucho más pequeño que el anterior:")
        for merma in mermas:
            print(f"    · {merma}")
        if not ARGS.forzar:
            raise SystemExit(
                "\nNo se escribe nada: lo normal es que Overpass haya contestado a medias.\n"
                "Vuelve a lanzarlo más tarde, o añade --forzar si el recorte es de verdad."
            )
        print("  (--forzar) Se escribe de todas formas.")

    if ARGS.seco:
        print("\n(--seco) No se ha escrito ningún fichero.")
        return

    guardar(catalogo)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Actualiza el catálogo de campings de Acampamos desde OpenStreetMap.")
    parser.add_argument("--salida", default=str(SALIDA_POR_DEFECTO), help="fichero JSON de salida")
    parser.add_argument("--atlas", default=str(ATLAS_POR_DEFECTO),
                        help="términos municipales del IGN en TopoJSON (paquete es-atlas)")
    parser.add_argument("--solo-situar", action="store_true",
                        help="no consulta Overpass: solo recalcula dónde está cada sitio")
    parser.add_argument("--tiempo", type=int, default=300, help="timeout por servidor, en segundos")
    parser.add_argument("--suelo", type=float, default=SUELO_POR_DEFECTO,
                        help="fracción mínima del catálogo anterior que hay que alcanzar (0.85 = 85 %%)")
    parser.add_argument("--forzar", action="store_true", help="escribe aunque no se alcance el suelo")
    parser.add_argument("--seco", action="store_true", help="no escribe el fichero")
    ARGS = parser.parse_args()
    try:
        main()
    except KeyboardInterrupt:
        sys.exit("\nCancelado.")
