"""Generate the app's PNG icons and SVG favicon with only the Python standard library.

Run from the project root:  python3 scripts/make-icons.py
Writes public/icon-192.png, public/icon-512.png, public/apple-touch-icon.png, public/favicon.svg.
The design is full-bleed so it also works as a maskable icon: a green background,
a cream bowl, and a small sprout.
"""

import math
import struct
import zlib
from pathlib import Path

GREEN = (47, 125, 91)
CREAM = (253, 246, 227)
RIM = (236, 222, 190)
PEACH = (244, 162, 97)
LEAF = (120, 190, 120)


def inside(x: float, y: float) -> tuple[int, int, int]:
    """Colour at unit coordinates (0..1). Later shapes paint over earlier ones."""
    c = GREEN
    # Bowl: lower half of a circle plus a rim ellipse.
    cx, cy, r = 0.5, 0.52, 0.30
    if y >= cy and (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
        c = CREAM
    if ((x - cx) / r) ** 2 + ((y - cy) / 0.07) ** 2 <= 1:
        c = RIM
    # Food in the bowl.
    if (x - 0.5) ** 2 + (y - 0.47) ** 2 <= 0.11 ** 2 and y <= cy:
        c = PEACH
    # Sprout: two rotated ellipses (leaves) and a stem.
    for lx, ly, ang in ((0.43, 0.27, -0.6), (0.57, 0.27, 0.6)):
        dx, dy = x - lx, y - ly
        rx = dx * math.cos(ang) + dy * math.sin(ang)
        ry = -dx * math.sin(ang) + dy * math.cos(ang)
        if (rx / 0.075) ** 2 + (ry / 0.035) ** 2 <= 1:
            c = LEAF
    if abs(x - 0.5) <= 0.012 and 0.28 <= y <= 0.38:
        c = LEAF
    return c


def render(size: int, ss: int = 4) -> bytes:
    rows = []
    for py in range(size):
        row = bytearray([0])  # filter type 0
        for px in range(size):
            r = g = b = 0
            for sy in range(ss):
                for sx in range(ss):
                    cr, cg, cb = inside((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size)
                    r += cr
                    g += cg
                    b += cb
            n = ss * ss
            row += bytes((r // n, g // n, b // n))
        rows.append(bytes(row))
    raw = b''.join(rows)

    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data) & 0xFFFFFFFF)

    ihdr = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')


SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<rect width="100" height="100" rx="22" fill="#2f7d5b"/>
<path d="M20 52 A30 30 0 0 0 80 52 Z" fill="#fdf6e3"/>
<ellipse cx="50" cy="52" rx="30" ry="7" fill="#ecdebe"/>
<path d="M39 52 A11 11 0 0 1 61 52 Z" fill="#f4a261"/>
<ellipse cx="43" cy="27" rx="7.5" ry="3.5" transform="rotate(34 43 27)" fill="#78be78"/>
<ellipse cx="57" cy="27" rx="7.5" ry="3.5" transform="rotate(-34 57 27)" fill="#78be78"/>
<rect x="48.8" y="28" width="2.4" height="10" fill="#78be78"/>
</svg>
"""


def main() -> None:
    out = Path(__file__).resolve().parent.parent / 'public'
    out.mkdir(exist_ok=True)
    for name, size in (('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180)):
        (out / name).write_bytes(render(size))
        print('wrote', out / name)
    (out / 'favicon.svg').write_text(SVG)
    print('wrote', out / 'favicon.svg')


if __name__ == '__main__':
    main()
