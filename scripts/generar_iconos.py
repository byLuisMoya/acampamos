#!/usr/bin/env python3
"""
Acampamos — generador de iconos
================================

Dibuja el logotipo (una tienda de campaña) y exporta los PNG que necesita la
PWA, más el favicon SVG y la imagen de previsualización para redes sociales.

Se hace a mano con zlib + struct para no depender de Pillow ni de ninguna
librería externa: `python3 scripts/generar_iconos.py` y listo.
"""

import struct
import zlib
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PUBLICO = RAIZ / "public"

CREMA = (251, 246, 236)
VERDE = (46, 93, 59)
MOSTAZA = (224, 163, 46)
TIERRA = (169, 113, 75)

SUPERMUESTREO = 4  # suaviza los bordes


# --------------------------------------------------------------------------
# Utilidades de geometría (todo en coordenadas 0..1 sobre el lienzo)
# --------------------------------------------------------------------------
def en_poligono(x, y, puntos):
    dentro = False
    j = len(puntos) - 1
    for i, (xi, yi) in enumerate(puntos):
        xj, yj = puntos[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            dentro = not dentro
        j = i
    return dentro


def en_rect_redondo(x, y, radio):
    if radio <= 0:
        return True
    for cx, cy in ((radio, radio), (1 - radio, radio), (radio, 1 - radio), (1 - radio, 1 - radio)):
        dentro_x = (x < radio and cx == radio) or (x > 1 - radio and cx == 1 - radio)
        dentro_y = (y < radio and cy == radio) or (y > 1 - radio and cy == 1 - radio)
        if dentro_x and dentro_y:
            return (x - cx) ** 2 + (y - cy) ** 2 <= radio ** 2
    return True


def en_banda(x, y, x0, y0, x1, y1, grosor):
    """Distancia de un punto a un segmento: sirve para dibujar líneas."""
    dx, dy = x1 - x0, y1 - y0
    largo = dx * dx + dy * dy
    t = 0 if largo == 0 else max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / largo))
    px, py = x0 + t * dx, y0 + t * dy
    return (x - px) ** 2 + (y - py) ** 2 <= (grosor / 2) ** 2


# --------------------------------------------------------------------------
# El logotipo: una tienda de campaña
# --------------------------------------------------------------------------
def logotipo(escala=1.0, desplazamiento=(0.0, 0.0)):
    """Devuelve las capas del dibujo, de atrás hacia delante."""
    dx, dy = desplazamiento

    def p(px, py):
        return (0.5 + (px - 0.5) * escala + dx, 0.5 + (py - 0.5) * escala + dy)

    tienda = [p(0.5, 0.13), p(0.88, 0.83), p(0.12, 0.83)]
    puerta = [p(0.5, 0.38), p(0.69, 0.83), p(0.31, 0.83)]
    suelo = (p(0.06, 0.86), p(0.94, 0.86))

    return {
        "tienda": tienda,
        "puerta": puerta,
        "mastil": (p(0.5, 0.22), p(0.5, 0.40)),
        "mastil_puerta": (p(0.5, 0.38), p(0.5, 0.83)),
        "suelo": suelo,
        "escala": escala,
    }


def color_pixel(x, y, capas, fondo, radio_fondo, color_tienda, color_puerta, color_mastil):
    if not en_rect_redondo(x, y, radio_fondo):
        return None  # transparente

    e = capas["escala"]
    color = fondo

    if en_banda(x, y, *capas["suelo"][0], *capas["suelo"][1], 0.035 * e):
        color = TIERRA
    if en_poligono(x, y, capas["tienda"]):
        color = color_tienda
    if en_banda(x, y, *capas["mastil"][0], *capas["mastil"][1], 0.045 * e):
        color = color_mastil
    if en_poligono(x, y, capas["puerta"]):
        color = color_puerta
    if en_banda(x, y, *capas["mastil_puerta"][0], *capas["mastil_puerta"][1], 0.04 * e):
        color = color_tienda

    return color


def dibujar(lado, fondo, radio_fondo=0.0, escala=1.0, alto=None,
            color_tienda=VERDE, color_puerta=MOSTAZA, color_mastil=CREMA):
    """Genera la imagen como lista de filas RGBA, con antialiasing."""
    ancho = lado
    alto = alto or lado
    capas = logotipo(escala)
    n = SUPERMUESTREO
    filas = []

    for py in range(alto):
        fila = bytearray()
        for px in range(ancho):
            r = g = b = a = 0
            for sy in range(n):
                for sx in range(n):
                    # Normalizamos al lado corto para no deformar el dibujo
                    corto = min(ancho, alto)
                    cx = (px + (sx + 0.5) / n - (ancho - corto) / 2) / corto
                    cy = (py + (sy + 0.5) / n - (alto - corto) / 2) / corto
                    color = color_pixel(
                        cx, cy, capas, fondo,
                        radio_fondo if ancho == alto else 0.0,
                        color_tienda, color_puerta, color_mastil
                    )
                    if color is None:
                        continue
                    r += color[0]
                    g += color[1]
                    b += color[2]
                    a += 255
            total = n * n
            if a == 0:
                fila += bytes((0, 0, 0, 0))
            else:
                opacos = a // 255
                fila += bytes((r // opacos, g // opacos, b // opacos, a // total))
        filas.append(bytes(fila))
    return ancho, alto, filas


# --------------------------------------------------------------------------
# Escritura del PNG
# --------------------------------------------------------------------------
def guardar_png(ruta, ancho, alto, filas):
    crudo = b"".join(b"\x00" + fila for fila in filas)

    def trozo(tipo, datos):
        return (struct.pack(">I", len(datos)) + tipo + datos +
                struct.pack(">I", zlib.crc32(tipo + datos) & 0xFFFFFFFF))

    png = b"\x89PNG\r\n\x1a\n"
    png += trozo(b"IHDR", struct.pack(">IIBBBBB", ancho, alto, 8, 6, 0, 0, 0))
    png += trozo(b"IDAT", zlib.compress(crudo, 9))
    png += trozo(b"IEND", b"")

    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_bytes(png)
    print(f"  ✓ {ruta.relative_to(RAIZ)} ({ancho}×{alto}, {len(png) / 1024:.0f} KB)")


FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <rect width="48" height="48" rx="11" fill="#FBF6EC"/>
  <path d="M3 41.5 H45" stroke="#A9714B" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M24 6 L42 40 H6 Z" fill="#2E5D3B"/>
  <path d="M24 6 L24 40" stroke="#FBF6EC" stroke-width="2.4"/>
  <path d="M24 18 L33 40 H15 Z" fill="#E0A32E"/>
  <path d="M24 18 L24 40" stroke="#2E5D3B" stroke-width="1.8"/>
</svg>
"""


def main():
    print("Generando iconos de Acampamos…")

    # Favicon vectorial: nítido a cualquier tamaño
    (PUBLICO / "favicon.svg").write_text(FAVICON_SVG, encoding="utf-8")
    print(f"  ✓ {(PUBLICO / 'favicon.svg').relative_to(RAIZ)}")

    # Iconos de la PWA
    guardar_png(PUBLICO / "iconos" / "icono-192.png", *dibujar(192, CREMA, radio_fondo=0.22))
    guardar_png(PUBLICO / "iconos" / "icono-512.png", *dibujar(512, CREMA, radio_fondo=0.22))

    # Maskable: fondo a sangre y dibujo dentro de la zona segura (80 %)
    guardar_png(
        PUBLICO / "iconos" / "icono-maskable-512.png",
        *dibujar(512, VERDE, radio_fondo=0.0, escala=0.62,
                 color_tienda=CREMA, color_puerta=MOSTAZA, color_mastil=VERDE)
    )

    # iOS usa este, y no admite transparencia
    guardar_png(PUBLICO / "apple-touch-icon.png", *dibujar(180, CREMA, radio_fondo=0.0))

    # Imagen para cuando se comparte el enlace en redes o WhatsApp
    guardar_png(PUBLICO / "og-acampamos.png", *dibujar(1200, CREMA, escala=0.62, alto=630))

    print("Listo.")


if __name__ == "__main__":
    main()
