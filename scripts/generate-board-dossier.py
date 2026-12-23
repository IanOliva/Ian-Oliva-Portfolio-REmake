#!/usr/bin/env python3
"""
Genera la textura del expediente ("Sobre mi") que se pega en el pizarron.

Papel envejecido con el encabezado de archivo, renglones de texto (algunos tachados), un clip
y un sello. No lleva frases en un idioma concreto, para que sirva igual en es y en. La fuente es
la del sitio (public/fonts/JMH-Typewriter.woff2); si no se encuentra, usa DejaVu Sans Mono.

Uso:   python3 scripts/generate-board-dossier.py [--out src/assets/textures/board/dossier.webp]
Requiere: numpy y Pillow. Determinista (misma semilla = misma imagen).
"""
import argparse, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SEED = 4242
W, H = 640, 832          # tamano final (proporcion 0.77, la de `aspect` en data/boardLayout.js)
SS = 2                   # supermuestreo para bordes suaves
PAPER = (214, 203, 178)
INK = (38, 34, 30)
RED = (150, 24, 20)
FONTS = ["public/fonts/JMH-Typewriter.woff2", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]


def load_font(size):
    for path in FONTS:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default()


def fbm(h, w, seed, base=4, octaves=5):
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    total = 0.0
    for o in range(octaves):
        grid = rng.random((base * 2 ** o, base * 2 ** o)).astype(np.float32)
        img = Image.fromarray((grid * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += amp * (np.asarray(img, dtype=np.float32) / 255.0)
        total += amp
        amp *= 0.5
    out /= total
    return (out - out.min()) / (out.max() - out.min() + 1e-6)


def paper_layer(w, h):
    """Papel: color base con manchas de envejecimiento y bordes mas oscuros."""
    n = fbm(h, w, SEED, base=3, octaves=6)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    edge = np.minimum.reduce([xs, ws := (w - 1 - xs), ys, (h - 1 - ys)]) / (0.08 * w)
    burn = 1.0 - np.clip(edge, 0, 1)                       # 1 en el borde, 0 adentro
    shade = 1.0 - 0.18 * (n - 0.5) * 2 - 0.30 * burn ** 1.5
    rgb = np.ones((h, w, 3), dtype=np.float32) * np.array(PAPER, dtype=np.float32)
    rgb *= shade[..., None]
    rgb[..., 2] *= 1.0 - 0.12 * burn                        # el borde se amarillea
    return np.clip(rgb, 0, 255).astype(np.uint8)


def paper_mask(w, h):
    """Forma del papel: borde con irregularidad suave y una esquina arrancada."""
    n = fbm(h, w, SEED + 1, base=24, octaves=3)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    m = 0.012 * w + (n - 0.5) * 0.02 * w                    # margen irregular
    inside = (xs > m) & (xs < w - 1 - m) & (ys > m) & (ys < h - 1 - m)
    # Esquina superior derecha arrancada (diagonal)
    cut = 0.13 * w
    inside &= ~((w - 1 - xs) + ys < cut + (n - 0.5) * 0.04 * w)
    return Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2 * SS))


def draw_content(img):
    d = ImageDraw.Draw(img, "RGBA")
    rng = np.random.default_rng(SEED + 2)
    w, h = img.size
    s = SS

    # Encabezado
    d.text((70 * s, 64 * s), "PERSONAL ARCHIVE", font=load_font(34 * s), fill=INK + (235,))
    d.text((70 * s, 108 * s), "// IO-01", font=load_font(26 * s), fill=RED + (220,))
    d.line([(70 * s, 150 * s), (w - 70 * s, 150 * s)], fill=INK + (170,), width=3 * s)

    # Renglones de texto (barras irregulares) y tachados
    y = 190 * s
    redacted = {3, 4, 9, 13}
    for i in range(15):
        x1 = 70 * s
        x2 = (70 + int(rng.uniform(300, 500))) * s
        if i in (5, 10):                                    # fin de parrafo: renglon corto
            x2 = (70 + int(rng.uniform(120, 220))) * s
        if i in redacted:
            d.rounded_rectangle([x1, y - 4 * s, x2, y + 18 * s], radius=2 * s, fill=(12, 10, 9, 250))
        else:
            xx = x1
            while xx < x2:                                  # "palabras" separadas por huecos
                wl = int(rng.uniform(26, 90)) * s
                d.rounded_rectangle([xx, y, min(xx + wl, x2), y + 10 * s], radius=4 * s, fill=INK + (int(rng.uniform(150, 205)),))
                xx += wl + int(rng.uniform(10, 18)) * s
        y += 36 * s if i not in (5, 10) else 54 * s

    # Sello rojo (aros + codigo), inclinado, abajo a la derecha
    stamp = Image.new("RGBA", (260 * s, 260 * s), (0, 0, 0, 0))
    sd = ImageDraw.Draw(stamp)
    c = 130 * s
    for r, wd in ((112, 6), (96, 2)):
        sd.ellipse([c - r * s, c - r * s, c + r * s, c + r * s], outline=RED + (215,), width=wd * s)
    f = load_font(40 * s)
    label = "IO-01"
    bb = sd.textbbox((0, 0), label, font=f)
    sd.text((c - (bb[2] - bb[0]) / 2, c - (bb[3] - bb[1]) / 2 - 4 * s), label, font=f, fill=RED + (215,))
    stamp = stamp.rotate(-14, resample=Image.BICUBIC, expand=True)
    # Desgaste del sello: se borra a parches con ruido
    noise = fbm(stamp.height, stamp.width, SEED + 3, base=10, octaves=4)
    a = np.asarray(stamp.getchannel("A"), dtype=np.float32) * (noise > 0.32)
    stamp.putalpha(Image.fromarray(a.astype(np.uint8)))
    img.alpha_composite(stamp, (w - 330 * s, h - 330 * s))

    # Clip metalico (arriba a la izquierda)
    cx, cy = 20 * s, 30 * s
    pts = [(cx, cy + 96 * s), (cx, cy + 14 * s), (cx + 14 * s, cy), (cx + 28 * s, cy + 14 * s), (cx + 28 * s, cy + 80 * s),
           (cx + 18 * s, cy + 92 * s), (cx + 8 * s, cy + 80 * s), (cx + 8 * s, cy + 30 * s)]
    d.line(pts, fill=(120, 120, 124, 255), width=5 * s, joint="curve")
    d.line([(x + 1 * s, y_ - 1 * s) for x, y_ in pts], fill=(205, 205, 210, 150), width=2 * s, joint="curve")

    # Mancha de cafe: aro tenue
    ring = Image.new("RGBA", img.size, (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rx, ry, rr = 150 * s, h - 190 * s, 64 * s
    rd.ellipse([rx - rr, ry - rr, rx + rr, ry + rr], outline=(96, 64, 36, 70), width=7 * s)
    rd.ellipse([rx - rr + 10 * s, ry - rr + 10 * s, rx + rr - 10 * s, ry + rr - 10 * s], fill=(120, 84, 48, 22))
    img.alpha_composite(ring.filter(ImageFilter.GaussianBlur(2 * s)))

    # Pliegue horizontal
    fold = Image.new("RGBA", img.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fold)
    fd.line([(0, h // 2), (w, h // 2)], fill=(60, 48, 30, 60), width=3 * s)
    fd.line([(0, h // 2 + 3 * s), (w, h // 2 + 3 * s)], fill=(255, 250, 235, 45), width=2 * s)
    img.alpha_composite(fold)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="src/assets/textures/board/dossier.webp")
    a = ap.parse_args()

    w, h = W * SS, H * SS
    base = Image.fromarray(paper_layer(w, h), "RGB").convert("RGBA")
    draw_content(base)
    base.putalpha(paper_mask(w, h))
    final = base.resize((W, H), Image.LANCZOS)

    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    final.save(a.out, "WEBP", quality=86, alpha_quality=95, method=6)
    print(f"{a.out}: {W}x{H}, {os.path.getsize(a.out)/1024:.1f} KB (proporcion {W/H:.3f})")

    # Vista previa sobre corcho, solo para revisar a ojo.
    prev = Image.new("RGB", (W + 80, H + 80), (118, 82, 52))
    prev.paste(final, (40, 40), final)
    prev.resize(((W + 80) // 2, (H + 80) // 2)).save("/tmp/dossier_preview.png")
