#!/usr/bin/env python3
"""
Genera las texturas de los decals de la sala (manchas y suciedad) de forma procedural.

No necesita imagenes de partida: usa ruido fractal. Cada textura es un WebP RGBA donde el
color es casi uniforme y la FORMA vive en el canal alpha (asi las manchas toman la
iluminacion de la pared o el piso sobre el que se apoyan).

Uso:   python3 scripts/generate-decals.py [--out src/assets/textures/decals] [--size 512]
Requiere: numpy y Pillow. Es determinista (misma semilla = mismas imagenes); para
variaciones cambiar SEED o la semilla de cada funcion.
"""
import argparse, os
import numpy as np
from PIL import Image

SEED = 1307


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def fbm(size, seed, base=4, octaves=5, aspect=(1, 1)):
    """Ruido fractal 0..1. `aspect` estira la rejilla (p. ej. (1, 8) = vetas verticales)."""
    rng = np.random.default_rng(seed)
    out = np.zeros((size, size), dtype=np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        gh = max(2, base * (2 ** o) * aspect[0])
        gw = max(2, base * (2 ** o) * aspect[1])
        grid = rng.random((int(gh), int(gw))).astype(np.float32)
        img = Image.fromarray((grid * 255).astype(np.uint8)).resize((size, size), Image.BICUBIC)
        out += amp * (np.asarray(img, dtype=np.float32) / 255.0)
        total += amp
        amp *= 0.5
    out /= total
    return (out - out.min()) / (out.max() - out.min() + 1e-6)


def coords(size):
    ys, xs = np.mgrid[0:size, 0:size].astype(np.float32)
    return xs / (size - 1), ys / (size - 1)  # x, y en 0..1 (y=0 arriba)


def save(path, rgb, alpha, tint_noise=None):
    size = alpha.shape[0]
    color = np.ones((size, size, 3), dtype=np.float32) * np.array(rgb, dtype=np.float32)
    if tint_noise is not None:
        color *= (0.8 + 0.4 * tint_noise)[..., None]  # variacion sutil de tono
    rgba = np.dstack([np.clip(color, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(path, "WEBP", quality=82, alpha_quality=90, method=6)
    kb = os.path.getsize(path) / 1024
    print(f"  {os.path.basename(path):14s} {size}x{size}  {kb:5.1f} KB")


def damp(size):
    """Humedad en pared: mancha oscura que baja desde arriba con borde irregular y vetas."""
    x, y = coords(size)
    n = fbm(size, SEED + 1, base=3, octaves=5)
    veins = fbm(size, SEED + 2, base=2, octaves=4, aspect=(1, 10))
    # Desvanece hacia abajo y a los costados; el ruido rompe el borde.
    vertical = 1.0 - y
    side = smoothstep(0.0, 0.22, x) * smoothstep(0.0, 0.22, 1 - x)
    field = vertical * 1.25 + (n - 0.5) * 0.9 + (veins - 0.5) * 0.35
    alpha = smoothstep(0.35, 0.8, field) * side * (0.55 + 0.45 * veins)
    return (22, 24, 19), alpha * 0.9, n


def streaks(size):
    """Chorreaduras de oxido: hilos verticales finos con una gota al final."""
    rng = np.random.default_rng(SEED + 3)
    x, y = coords(size)
    alpha = np.zeros((size, size), dtype=np.float32)
    wob = fbm(size, SEED + 4, base=6, octaves=3)
    for _ in range(16):
        cx = rng.uniform(0.08, 0.92)
        width = rng.uniform(0.004, 0.012)
        length = rng.uniform(0.35, 0.95)
        shift = (wob - 0.5) * 0.02  # el hilo serpentea
        dist = np.abs(x - cx - shift)
        line = np.exp(-(dist / width) ** 2)
        along = 1.0 - smoothstep(length * 0.5, length, y)
        drop = np.exp(-(((x - cx - shift) / (width * 2.2)) ** 2 + ((y - length) / 0.018) ** 2))
        alpha = np.maximum(alpha, line * along * rng.uniform(0.35, 0.8))
        alpha = np.maximum(alpha, drop * 0.9)
    alpha *= 0.55 + 0.45 * fbm(size, SEED + 5, base=4, octaves=4, aspect=(8, 1))
    return (78, 38, 20), alpha, wob


def blotch(size):
    """Mancha oscura en el piso: mancha redondeada, irregular, con borde humedo mas oscuro."""
    x, y = coords(size)
    n = fbm(size, SEED + 6, base=3, octaves=5)
    r = np.hypot(x - 0.5, y - 0.5) / 0.5
    edge = 0.62 + (n - 0.5) * 0.55
    body = 1.0 - smoothstep(edge - 0.1, edge + 0.04, r)
    rim = smoothstep(edge - 0.2, edge - 0.03, r) * body  # borde mas denso
    alpha = body * (0.55 + 0.35 * rim + 0.1 * n)
    return (12, 10, 9), alpha * 0.92, n


def dried(size):
    """Mancha seca marron-rojiza: arrastre alargado con salpicaduras alrededor."""
    rng = np.random.default_rng(SEED + 7)
    x, y = coords(size)
    n = fbm(size, SEED + 8, base=4, octaves=5)
    # Arrastre: elipse inclinada con ruido en el borde.
    ang = np.deg2rad(-28)
    u = (x - 0.5) * np.cos(ang) + (y - 0.5) * np.sin(ang)
    v = -(x - 0.5) * np.sin(ang) + (y - 0.5) * np.cos(ang)
    r = np.hypot(u / 0.40, v / 0.14)
    edge = 1.0 + (n - 0.5) * 0.7
    smear = 1.0 - smoothstep(edge - 0.12, edge, r)
    alpha = smear * (0.5 + 0.5 * n)
    # Salpicaduras: gotas chicas, mas densas cerca del arrastre.
    for _ in range(46):
        d = rng.normal(0, 0.2)
        px = 0.5 + d * np.cos(ang) + rng.normal(0, 0.12)
        py = 0.5 + d * np.sin(ang) + rng.normal(0, 0.12)
        rad = abs(rng.normal(0.012, 0.01)) + 0.004
        alpha = np.maximum(alpha, np.exp(-(((x - px) ** 2 + (y - py) ** 2) / rad ** 2)) * rng.uniform(0.6, 1))
    return (62, 12, 9), alpha * 0.9, n


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="src/assets/textures/decals")
    ap.add_argument("--size", type=int, default=512)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    print("Generando decals:")
    for name, fn in [("damp", damp), ("streaks", streaks), ("blotch", blotch), ("dried", dried)]:
        rgb, alpha, tint = fn(a.size)
        save(os.path.join(a.out, f"{name}.webp"), rgb, alpha, tint)
