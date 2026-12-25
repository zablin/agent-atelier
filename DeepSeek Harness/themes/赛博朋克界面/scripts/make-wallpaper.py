#!/usr/bin/env python3
"""Generate the original cyberpunk skyline placeholder for cyberpunk-ui.

Deterministic (seeded) so the asset is reproducible and authored for this
bundle. The shipped theme uses two supplied illustrations as its active
wallpapers; this SVG is kept as the initial placeholder artwork.
"""
import random
from xml.sax.saxutils import escape

W, H = 1600, 1000
HORIZON = 660
rnd = random.Random(20261107)

parts = []
parts.append(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
    f'width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice">'
)

parts.append("""<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#03030a"/>
  <stop offset="0.42" stop-color="#0a0718"/>
  <stop offset="0.72" stop-color="#190d31"/>
  <stop offset="0.9" stop-color="#2a1040"/>
  <stop offset="1" stop-color="#120a24"/>
</linearGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#ffd166"/>
  <stop offset="0.45" stop-color="#ff8a3d"/>
  <stop offset="0.78" stop-color="#ff2d75"/>
  <stop offset="1" stop-color="#8a1bd4"/>
</linearGradient>
<radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0" stop-color="#ff2d75" stop-opacity="0.55"/>
  <stop offset="0.55" stop-color="#a06bff" stop-opacity="0.18"/>
  <stop offset="1" stop-color="#a06bff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="cyanGlow" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0" stop-color="#00e5ff" stop-opacity="0.35"/>
  <stop offset="1" stop-color="#00e5ff" stop-opacity="0"/>
</radialGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#05070f" stop-opacity="0"/>
  <stop offset="0.55" stop-color="#05070f" stop-opacity="0.55"/>
  <stop offset="1" stop-color="#05070f" stop-opacity="0.96"/>
</linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0a0618"/>
  <stop offset="1" stop-color="#04030a"/>
</linearGradient>
<clipPath id="sunClip"><circle cx="1120" cy="470" r="235"/></clipPath>
</defs>""")

# Sky
parts.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')

# Stars
parts.append('<g fill="#cfe9ff">')
for _ in range(80):
    x = rnd.uniform(0, W)
    y = rnd.uniform(0, HORIZON - 120)
    r = rnd.choice([0.6, 0.6, 0.8, 1.0, 1.3])
    o = rnd.uniform(0.12, 0.75)
    parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" opacity="{o:.2f}"/>')
parts.append('</g>')

# Glows
parts.append('<ellipse cx="1120" cy="470" rx="620" ry="430" fill="url(#sunGlow)"/>')
parts.append('<ellipse cx="210" cy="330" rx="460" ry="330" fill="url(#cyanGlow)"/>')

# Synthwave sun with horizontal cut bands
parts.append('<clipPath id="sunBand"><circle cx="1120" cy="470" r="235"/></clipPath>')
parts.append('<circle cx="1120" cy="470" r="235" fill="url(#sun)"/>')
parts.append('<g clip-path="url(#sunBand)" fill="#0a0718">')
y = 470
while y < 470 + 235:
    t = (y - 470) / 235.0
    thick = 2 + int(20 * max(0.0, t) ** 1.6)
    gap = 10 + int(26 * max(0.0, t) ** 1.3)
    parts.append(f'<rect x="880" y="{y:.1f}" width="480" height="{thick}"/>')
    y += thick + gap
parts.append('</g>')
parts.append('<circle cx="1120" cy="470" r="235" fill="none" stroke="#ff2d75" stroke-opacity="0.35" stroke-width="2"/>')

# Emissive horizon haze
parts.append(f'<rect x="0" y="{HORIZON - 130}" width="{W}" height="200" fill="url(#haze)" opacity="0.55"/>')


def skyline(layer, color, roof_lo, roof_hi, w_lo, w_hi, windows, win_colors, win_alpha):
    x = -30.0
    out = [f'<g>']
    buildings = []
    while x < W + 30:
        bw = rnd.uniform(w_lo, w_hi)
        top = rnd.uniform(roof_lo, roof_hi)
        buildings.append((x, bw, top))
        x += bw + rnd.uniform(6, 26)
    # silhouettes
    for (bx, bw, top) in buildings:
        h = HORIZON - top
        out.append(
            f'<rect x="{bx:.1f}" y="{top:.1f}" width="{bw:.1f}" height="{h + 8:.1f}" fill="{color}"/>'
        )
        # roof edge neon line
        if rnd.random() < 0.45:
            out.append(
                f'<rect x="{bx:.1f}" y="{top:.1f}" width="{bw:.1f}" height="1.4" fill="{rnd.choice(win_colors)}" opacity="0.5"/>'
            )
        # antenna
        if rnd.random() < 0.3:
            ax = bx + bw * rnd.uniform(0.2, 0.8)
            ah = rnd.uniform(18, 70)
            out.append(
                f'<rect x="{ax:.1f}" y="{top - ah:.1f}" width="1.6" height="{ah:.1f}" fill="{color}"/>'
            )
            out.append(
                f'<circle cx="{ax + 0.8:.1f}" cy="{top - ah:.1f}" r="2.1" fill="#ff2d75" opacity="0.9"/>'
            )
        # lit windows
        if windows and bw > 34:
            cols = max(2, int(bw // 17))
            rows = max(2, int((h - 14) // 24))
            for c in range(cols):
                for r in range(rows):
                    if rnd.random() > 0.22:
                        continue
                    wx = bx + 5 + c * ((bw - 10) / cols)
                    wy = top + 8 + r * ((h - 16) / rows)
                    ww = max(2.0, (bw - 10) / cols - 4.5)
                    wh = 4.2
                    col = rnd.choice(win_colors)
                    a = rnd.uniform(0.25, win_alpha)
                    out.append(
                        f'<rect x="{wx:.1f}" y="{wy:.1f}" width="{ww:.1f}" height="{wh:.1f}" fill="{col}" opacity="{a:.2f}"/>'
                    )
    out.append('</g>')
    return "".join(out)


NEON = ["#00e5ff", "#ff2d75", "#a06bff", "#ffd166"]
# far / mid / near layers
parts.append(skyline("far", "#1b1337", 300, 470, 40, 90, False, NEON, 0.45))
parts.append(skyline("mid", "#0f0a24", 380, 540, 45, 110, True, NEON, 0.7))
parts.append(skyline("near", "#05050e", 430, 610, 55, 130, True, NEON, 0.95))

# Neon signs on the near skyline
signs = [
    (150, 700, 120, 26, "#ff2d75"),
    (520, 760, 90, 18, "#00e5ff"),
    (980, 690, 150, 30, "#a06bff"),
    (1300, 780, 110, 22, "#ff2d75"),
]
for (sx, sy, sw, sh, col) in signs:
    parts.append(
        f'<rect x="{sx}" y="{sy}" width="{sw}" height="{sh}" rx="3" fill="none" '
        f'stroke="{col}" stroke-width="2.2" opacity="0.75"/>'
    )
    parts.append(
        f'<rect x="{sx}" y="{sy}" width="{sw}" height="{sh}" rx="3" fill="{col}" opacity="0.10"/>'
    )

# Ground plane + perspective grid
parts.append(f'<rect x="0" y="{HORIZON}" width="{W}" height="{H - HORIZON}" fill="url(#floor)"/>')
parts.append('<g stroke="#00e5ff" stroke-opacity="0.22" stroke-width="1">')
vx, vy = W / 2, HORIZON
for i in range(-14, 15):
    x_end = vx + i * 190
    parts.append(f'<line x1="{vx}" y1="{vy}" x2="{x_end}" y2="{H}"/>')
parts.append('</g>')
parts.append('<g stroke="#a06bff" stroke-opacity="0.20" stroke-width="1">')
y = HORIZON + 4
step = 6.0
while y < H:
    parts.append(f'<line x1="0" y1="{y:.1f}" x2="{W}" y2="{y:.1f}"/>')
    step *= 1.34
    y += step
parts.append('</g>')

# Foreground haze to seat the composition
parts.append(f'<rect x="0" y="{HORIZON - 10}" width="{W}" height="{H - HORIZON + 10}" fill="url(#haze)" opacity="0.9"/>')

parts.append('</svg>')

svg = "".join(parts)
from pathlib import Path

out = Path(__file__).resolve().parent.parent / "assets"
out.mkdir(parents=True, exist_ok=True)
path = out / "wallpaper.svg"
with open(path, "w", encoding="utf-8") as fh:
    fh.write(svg)
print(path, len(svg), "bytes")
