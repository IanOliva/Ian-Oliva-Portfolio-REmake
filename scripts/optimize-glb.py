#!/usr/bin/env python3
"""
Reduce el peso (y la VRAM) de los .glb recodificando sus texturas embebidas.

La geometria no se toca: en este proyecto el ~90% del peso son texturas PNG de 1024x1024.

Reglas:
  - baseColor            -> JPEG q82 (PNG si el material usa transparencia/alpha real)
  - normal / mr / occ... -> JPEG q88, reducidas a MAP_MAX (512 por defecto)
  - texturas con alpha   -> se conservan en PNG

Uso:
  python3 scripts/optimize-glb.py src/assets/models/*.glb [--base-max 1024] [--map-max 512]

Requiere Pillow. Es idempotente: correrlo dos veces sobre el mismo archivo no empeora nada
mas alla de una recompresion JPEG adicional, asi que conviene correrlo sobre los originales.
"""
import argparse, io, json, struct, sys
from PIL import Image


def read_glb(path):
    b = open(path, "rb").read()
    magic, ver, _ = struct.unpack("<4sII", b[:12])
    assert magic == b"glTF" and ver == 2, f"{path}: no es un GLB v2"
    jl, _ = struct.unpack("<II", b[12:20])
    j = json.loads(b[20:20 + jl])
    off = 20 + jl
    bl, _ = struct.unpack("<II", b[off:off + 8])
    return j, b[off + 8:off + 8 + bl]


def write_glb(path, j, binary):
    jb = json.dumps(j, separators=(",", ":")).encode()
    jb += b" " * (-len(jb) % 4)
    binary += b"\0" * (-len(binary) % 4)
    total = 12 + 8 + len(jb) + 8 + len(binary)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(jb), b"JSON") + jb)
        f.write(struct.pack("<I4s", len(binary), b"BIN\0") + binary)


def texture_roles(j):
    """image index -> set de roles ('base', 'other') segun como lo usan los materiales."""
    tex = j.get("textures", [])
    roles = {}

    def add(t, role):
        if t is not None and "index" in t:
            roles.setdefault(tex[t["index"]]["source"], set()).add(role)

    for m in j.get("materials", []):
        pbr = m.get("pbrMetallicRoughness", {})
        add(pbr.get("baseColorTexture"), "base")
        add(pbr.get("metallicRoughnessTexture"), "other")
        add(m.get("normalTexture"), "other")
        add(m.get("occlusionTexture"), "other")
        add(m.get("emissiveTexture"), "base")  # el emisivo es color: se trata como base
        for e in m.get("extensions", {}).values():
            for v in e.values():
                if isinstance(v, dict) and "index" in v:
                    add(v, "other")
    return roles


def has_real_alpha(img):
    if img.mode in ("RGBA", "LA"):
        return img.getchannel("A").getextrema()[0] < 255
    return img.mode == "P" and "transparency" in img.info


def encode(img, role, base_max, map_max, keep_png):
    limit = base_max if role == "base" else map_max
    if max(img.size) > limit:
        s = limit / max(img.size)
        img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
    buf = io.BytesIO()
    if keep_png:
        img.convert("RGBA").save(buf, "PNG", optimize=True)
        return buf.getvalue(), "image/png"
    mode = "L" if img.mode == "L" else "RGB"
    img.convert(mode).save(buf, "JPEG", quality=82 if role == "base" else 88, optimize=True, progressive=True)
    return buf.getvalue(), "image/jpeg"


def optimize(path, base_max, map_max):
    j, binary = read_glb(path)
    views = j["bufferViews"]
    roles = texture_roles(j)
    new_data = {}

    for i, im in enumerate(j.get("images", [])):
        v = views[im["bufferView"]]
        raw = binary[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
        img = Image.open(io.BytesIO(raw))
        r = roles.get(i, {"base"})
        role = "base" if "base" in r else "other"
        data, mime = encode(img, role, base_max, map_max, has_real_alpha(img))
        if len(data) < len(raw):
            new_data[im["bufferView"]] = data
            im["mimeType"] = mime

    # Reempaquetar el buffer con alineacion de 4 bytes y offsets nuevos.
    out, cursor = bytearray(), 0
    for idx, v in enumerate(views):
        chunk = new_data.get(idx)
        if chunk is None:
            o = v.get("byteOffset", 0)
            chunk = binary[o:o + v["byteLength"]]
        out += b"\0" * (-cursor % 4)
        cursor = len(out)
        v["byteOffset"], v["byteLength"] = cursor, len(chunk)
        out += chunk
        cursor = len(out)
    j["buffers"][0]["byteLength"] = len(out)

    before = len(open(path, "rb").read())
    write_glb(path, j, bytes(out))
    after = len(open(path, "rb").read())
    print(f"{path}: {before/1048576:6.2f} MB -> {after/1048576:6.2f} MB")
    return before, after


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--base-max", type=int, default=1024)
    ap.add_argument("--map-max", type=int, default=512)
    a = ap.parse_args()
    tb = ta = 0
    for f in a.files:
        b, af = optimize(f, a.base_max, a.map_max)
        tb += b
        ta += af
    print(f"TOTAL: {tb/1048576:.2f} MB -> {ta/1048576:.2f} MB")
