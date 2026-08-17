#!/usr/bin/env python3
"""
Acampamos — actualizador del catálogo de campings
==================================================

Descarga de OpenStreetMap (vía Overpass API) todos los campings y áreas de
autocaravanas de España y genera `public/datos/campings.json`, que es lo que
carga la web. Así la web no depende de Overpass en tiempo real: Overpass es
lento y devuelve 504 con frecuencia.

Uso:
    python3 scripts/actualizar_datos.py

Opciones:
    --salida RUTA     Fichero de salida (por defecto public/datos/campings.json)
    --tiempo SEG      Timeout por servidor (por defecto 300)
    --seco            No escribe nada, solo informa de lo que descargaría

Solo usa la librería estándar: no hace falta pip install.
"""

import argparse
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA_POR_DEFECTO = RAIZ / "public" / "datos" / "campings.json"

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
        "municipio": " · ".join(filter(None, [etiquetas.get("addr:city"), etiquetas.get("addr:province")])),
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


def main():
    elementos = descargar()

    sitios = [s for s in (normalizar(e) for e in elementos) if s]
    antes = len(sitios)
    sitios = quitar_duplicados(sitios)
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

    if ARGS.seco:
        print("\n(--seco) No se ha escrito ningún fichero.")
        return

    salida = Path(ARGS.salida)
    salida.parent.mkdir(parents=True, exist_ok=True)
    salida.write_text(json.dumps(catalogo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"\n✓ Escrito {salida.relative_to(RAIZ)} ({salida.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Actualiza el catálogo de campings de Acampamos desde OpenStreetMap.")
    parser.add_argument("--salida", default=str(SALIDA_POR_DEFECTO), help="fichero JSON de salida")
    parser.add_argument("--tiempo", type=int, default=300, help="timeout por servidor, en segundos")
    parser.add_argument("--seco", action="store_true", help="no escribe el fichero")
    ARGS = parser.parse_args()
    try:
        main()
    except KeyboardInterrupt:
        sys.exit("\nCancelado.")
