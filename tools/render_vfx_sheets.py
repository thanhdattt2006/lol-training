#!/usr/bin/env python3
"""
High-craft 2.5D supersampled (512px -> 256px Lanczos) League of Legends Spell VFX Sprite Sheet builder.
Uses alpha-only Gaussian blur with pure glow RGB (zero dark-gray premultiplication halo) and smooth
Bezier silhouettes. Outputs transparent 512x512 (2x2 @ 256x256) ARGB PNG sheets centered at (0.5, 0.5):
  - src/assets/vfx/ezreal_vfx_sheet.png  (Q Bolt, W Ring, E Homing Orb, R Trueshot Wave)
  - src/assets/vfx/lux_vfx_sheet.png     (Q Binding Orb, W Prismatic Wand, E Singularity, Snare Rune Cage)
  - src/assets/vfx/caster_vfx_sheet.png  (Thresh Hook, Blitz Rocket Fist, Morgana Dark Orb, Nidalee Spear)
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

S = 512
CX = S // 2
CY = S // 2


def new_layer():
    return Image.new("RGBA", (S, S), (0, 0, 0, 0))


def add_pure_glow(base, draw_mask_fn, rgb, max_alpha=225, blur=20):
    """Blurs only the alpha channel and pairs it with pure RGB — zero dark-gray fringe!"""
    mask = Image.new("L", (S, S), 0)
    draw_mask_fn(ImageDraw.Draw(mask))
    blurred = mask.filter(ImageFilter.GaussianBlur(blur))
    if max_alpha < 255:
        scale = max_alpha / 255.0
        blurred = blurred.point(lambda v: int(v * scale))
    glow = Image.new("RGBA", (S, S), (rgb[0], rgb[1], rgb[2], 0))
    glow.putalpha(blurred)
    return Image.alpha_composite(base, glow)


def radial_glow(cx, cy, r, rgb, peak_alpha=240):
    mask = Image.new("L", (S, S), 0)
    d = ImageDraw.Draw(mask)
    steps = 32
    for i in range(steps, 0, -1):
        t = i / steps
        rad = r * t
        a = int(peak_alpha * ((1.0 - t) ** 1.65))
        d.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=a)
    layer = Image.new("RGBA", (S, S), (rgb[0], rgb[1], rgb[2], 0))
    layer.putalpha(mask)
    return layer


def bezier_pts(p0, p1, p2, p3, steps=36):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        u = 1.0 - t
        x = u**3 * p0[0] + 3 * u**2 * t * p1[0] + 3 * u * t**2 * p2[0] + t**3 * p3[0]
        y = u**3 * p0[1] + 3 * u**2 * t * p1[1] + 3 * u * t**2 * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def draw_spark(d, x, y, size, color):
    d.polygon([
        (x, y - size), (x + size * 0.25, y - size * 0.25), (x + size, y),
        (x + size * 0.25, y + size * 0.25), (x, y + size),
        (x - size * 0.25, y + size * 0.25), (x - size, y),
        (x - size * 0.25, y - size * 0.25)
    ], fill=color)


# ---------------- EZREAL VFX ----------------
def cell_ezreal_q():
    img = new_layer()
    wake = [(466, CY), (295, CY - 76), (56, CY - 22), (118, CY), (56, CY + 22), (295, CY + 76)]
    img = add_pure_glow(img, lambda d: d.polygon(wake, fill=255), (0, 224, 255), 210, blur=26)
    img = add_pure_glow(img, lambda d: d.polygon([(470, CY), (318, CY - 44), (115, CY), (318, CY + 44)], fill=255), (120, 252, 255), 240, blur=10)
    d = ImageDraw.Draw(img)
    d.polygon([(474, CY), (318, CY - 42), (145, CY - 10), (196, CY), (145, CY + 10), (318, CY + 42)], fill=(18, 238, 255, 245))
    d.polygon([(466, CY), (340, CY - 23), (190, CY), (340, CY + 23)], fill=(238, 254, 255, 255))
    for sx, sy, sz in [(245, -52, 16), (268, 50, 14), (165, -28, 12), (188, 34, 13)]:
        draw_spark(d, sx, CY + sy, sz, (210, 254, 255, 240))
    return img


def cell_ezreal_w():
    img = new_layer()
    img = add_pure_glow(img, lambda d: d.ellipse((CX - 168, CY - 168, CX + 168, CY + 168), outline=255, width=38), (255, 190, 20), 220, blur=22)
    img = add_pure_glow(img, lambda d: d.ellipse((CX - 148, CY - 148, CX + 148, CY + 148), outline=255, width=18), (255, 244, 150), 240, blur=8)
    d = ImageDraw.Draw(img)
    d.ellipse((CX - 152, CY - 152, CX + 152, CY + 152), outline=(255, 205, 38, 255), width=16)
    d.ellipse((CX - 134, CY - 134, CX + 134, CY + 134), outline=(255, 252, 224, 255), width=6)
    for i in range(8):
        ang = i * math.pi / 4
        draw_spark(d, CX + math.cos(ang) * 144, CY + math.sin(ang) * 144, 24 if i % 2 == 0 else 15, (255, 252, 210, 255))
    return img


def cell_ezreal_e():
    img = new_layer()
    img = add_pure_glow(img, lambda d: d.polygon([(442, CY), (255, CY - 84), (72, CY), (255, CY + 84)], fill=255), (0, 238, 255), 215, blur=24)
    img = Image.alpha_composite(img, radial_glow(312, CY, 130, (255, 226, 95), 235))
    d = ImageDraw.Draw(img)
    d.polygon([(444, CY), (298, CY - 44), (132, CY), (298, CY + 44)], fill=(255, 224, 98, 245))
    d.ellipse((280, CY - 34, 354, CY + 34), fill=(255, 255, 255, 255))
    draw_spark(d, 322, CY, 46, (255, 255, 240, 255))
    return img


def cell_ezreal_r():
    img = new_layer()
    def arc_pts(rx, ry, cx_off, thickness, a_start=-1.28, a_end=1.28, steps=48):
        outer, inner = [], []
        for i in range(steps + 1):
            a = a_start + (a_end - a_start) * (i / steps)
            taper = math.cos((a / a_end) * (math.pi / 2)) ** 0.72
            ox = CX + cx_off + math.cos(a) * rx
            oy = CY + math.sin(a) * ry
            outer.append((ox, oy))
            inner.append((ox - thickness * taper, oy))
        return outer + list(reversed(inner))

    img = add_pure_glow(img, lambda d: d.polygon(arc_pts(195, 222, -44, 128), fill=255), (255, 190, 20), 225, blur=24)
    img = add_pure_glow(img, lambda d: d.polygon(arc_pts(198, 212, -34, 72), fill=255), (0, 242, 255), 235, blur=12)
    d = ImageDraw.Draw(img)
    d.polygon(arc_pts(192, 216, -38, 88), fill=(255, 206, 48, 248))
    d.polygon(arc_pts(198, 204, -26, 52), fill=(56, 245, 255, 250))
    d.polygon(arc_pts(202, 188, -18, 24), fill=(255, 255, 248, 255))
    return img


# ---------------- LUX VFX ----------------
def cell_lux_q():
    img = new_layer()
    img = add_pure_glow(img, lambda d: d.polygon([(428, CY), (282, CY - 80), (70, CY), (282, CY + 80)], fill=255), (255, 226, 78), 220, blur=24)
    img = Image.alpha_composite(img, radial_glow(306, CY, 135, (255, 248, 175), 245))
    d = ImageDraw.Draw(img)
    d.ellipse((196, CY - 84, 414, CY + 84), outline=(255, 236, 110, 250), width=10)
    d.ellipse((236, CY - 112, 376, CY + 112), outline=(255, 254, 220, 240), width=7)
    d.ellipse((262, CY - 44, 350, CY + 44), fill=(255, 255, 255, 255))
    draw_spark(d, 306, CY, 66, (255, 255, 248, 255))
    return img


def cell_lux_w():
    img = new_layer()
    img = add_pure_glow(img, lambda d: d.arc((CX - 182, CY - 182, CX + 182, CY + 182), 205, 335, fill=255, width=32), (82, 248, 242), 225, blur=18)
    img = add_pure_glow(img, lambda d: d.arc((CX - 182, CY - 182, CX + 182, CY + 182), 25, 155, fill=255, width=32), (255, 232, 115), 225, blur=18)
    d = ImageDraw.Draw(img)
    d.arc((CX - 174, CY - 174, CX + 174, CY + 174), 210, 330, fill=(170, 254, 252, 255), width=14)
    d.arc((CX - 174, CY - 174, CX + 174, CY + 174), 30, 150, fill=(255, 246, 180, 255), width=14)
    d.rounded_rectangle((CX - 166, CY - 13, CX + 166, CY + 13), radius=10, fill=(242, 198, 72, 255), outline=(255, 252, 224, 255), width=4)
    draw_spark(d, CX - 162, CY, 36, (255, 255, 240, 255))
    draw_spark(d, CX + 162, CY, 36, (165, 254, 255, 255))
    draw_spark(d, CX, CY, 26, (255, 255, 255, 255))
    return img


def cell_lux_e():
    img = new_layer()
    img = Image.alpha_composite(img, radial_glow(CX, CY, 215, (255, 222, 72), 235))
    img = Image.alpha_composite(img, radial_glow(CX, CY, 160, (115, 250, 244), 230))
    d = ImageDraw.Draw(img)
    for i in range(6):
        ang = i * (math.pi / 3)
        px = CX + math.cos(ang) * 124
        py = CY + math.sin(ang) * 124
        d.line([(CX, CY), (px, py)], fill=(255, 253, 224, 235), width=9)
        draw_spark(d, px, py, 24, (255, 248, 175, 255))
    d.ellipse((CX - 146, CY - 146, CX + 146, CY + 146), outline=(255, 246, 175, 245), width=10)
    d.ellipse((CX - 48, CY - 48, CX + 48, CY + 48), fill=(255, 255, 255, 255))
    return img


def cell_snare_cage():
    img = new_layer()
    img = add_pure_glow(img, lambda d: d.ellipse((CX - 190, CY - 140, CX + 190, CY + 140), outline=255, width=28), (205, 118, 255), 220, blur=18)
    img = add_pure_glow(img, lambda d: d.ellipse((CX - 172, CY - 124, CX + 172, CY + 124), outline=255, width=12), (255, 232, 120), 235, blur=8)
    d = ImageDraw.Draw(img)
    d.ellipse((CX - 182, CY - 132, CX + 182, CY + 132), outline=(245, 218, 255, 255), width=10)
    d.ellipse((CX - 154, CY - 110, CX + 154, CY + 110), outline=(255, 238, 148, 245), width=6)
    for i in range(6):
        ang = i * (math.pi / 3)
        draw_spark(d, CX + math.cos(ang) * 170, CY + math.sin(ang) * 122, 26, (255, 250, 222, 255))
    return img


# ---------------- PERIMETER CASTER VFX ----------------
def cell_thresh_q():
    img = new_layer()
    # Smooth wicked curved Bezier scythe hook tapering to a needle-sharp tip pointing RIGHT (+X)
    outer_top = bezier_pts((108, CY + 10), (195, CY - 158), (388, CY - 176), (464, CY - 4), 40)
    outer_tip = bezier_pts((464, CY - 4), (476, CY + 62), (434, CY + 124), (358, CY + 142), 24)
    inner_cut = bezier_pts((358, CY + 142), (402, CY + 78), (404, CY - 4), (356, CY - 58), 24)
    inner_back = bezier_pts((356, CY - 58), (296, CY - 114), (204, CY - 72), (144, CY + 36), 30)
    blade = outer_top + outer_tip[1:] + inner_cut[1:] + inner_back[1:]

    img = add_pure_glow(img, lambda d: d.polygon(blade, fill=255), (0, 245, 206), 230, blur=24)
    d = ImageDraw.Draw(img)
    d.polygon(blade, fill=(14, 58, 50, 255), outline=(0, 248, 214, 255), width=8)
    # Bright glowing soul-flame cutting rim along outer curve & barb tip
    d.line(outer_top + outer_tip[1:], fill=(205, 255, 246, 255), width=7, joint="curve")
    # Heavy chain anchor ring at base
    d.ellipse((74, CY - 24, 146, CY + 48), fill=(18, 46, 42, 255), outline=(92, 255, 228, 255), width=10)
    draw_spark(d, 360, CY + 140, 24, (220, 255, 248, 255))
    draw_spark(d, 444, CY - 52, 20, (165, 255, 240, 255))
    return img


def cell_blitz_q():
    img = new_layer()
    exhaust = [(175, CY - 44), (52, CY - 70), (102, CY), (52, CY + 70), (175, CY + 44)]
    img = add_pure_glow(img, lambda d: d.polygon(exhaust, fill=255), (255, 118, 18), 235, blur=20)
    img = add_pure_glow(img, lambda d: d.polygon([(172, CY - 24), (86, CY), (172, CY + 24)], fill=255), (255, 240, 128), 250, blur=8)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((156, CY - 64, 266, CY + 64), radius=18, fill=(218, 158, 34, 255), outline=(66, 40, 8, 255), width=9)
    d.rounded_rectangle((172, CY - 50, 248, CY - 14), radius=8, fill=(255, 224, 102, 250))
    palm = [(256, CY - 74), (348, CY - 90), (456, CY - 62), (426, CY - 26),
            (470, CY), (426, CY + 26), (456, CY + 62), (348, CY + 90), (256, CY + 74)]
    d.polygon(palm, fill=(244, 188, 42, 255), outline=(72, 44, 8, 255), width=9)
    d.polygon([(276, CY - 52), (348, CY - 66), (414, CY - 44), (342, CY - 22)], fill=(255, 236, 136, 255))
    d.polygon([(276, CY + 22), (350, CY + 14), (414, CY + 42), (344, CY + 64)], fill=(198, 136, 24, 255))
    d.ellipse((294, CY - 18, 338, CY + 18), fill=(116, 244, 255, 255), outline=(58, 36, 10, 255), width=5)
    return img


def cell_morgana_q():
    img = new_layer()
    wake = [(432, CY), (305, CY - 114), (62, CY - 54), (138, CY), (62, CY + 54), (305, CY + 114)]
    img = add_pure_glow(img, lambda d: d.polygon(wake, fill=255), (168, 56, 242), 230, blur=26)
    img = Image.alpha_composite(img, radial_glow(316, CY, 128, (230, 145, 255), 240))
    d = ImageDraw.Draw(img)
    d.ellipse((226, CY - 88, 406, CY + 88), fill=(68, 16, 118, 255), outline=(232, 168, 255, 255), width=11)
    d.ellipse((256, CY - 56, 376, CY + 56), fill=(156, 62, 238, 255))
    d.ellipse((292, CY - 26, 354, CY + 26), fill=(255, 232, 255, 255))
    for ang_deg in (-38, 38, 145, -145):
        ang = math.radians(ang_deg)
        draw_spark(d, 316 + math.cos(ang) * 102, CY + math.sin(ang) * 76, 18, (242, 186, 255, 250))
    return img


def cell_nidalee_q():
    img = new_layer()
    wake = [(474, CY), (294, CY - 44), (48, CY - 14), (112, CY), (48, CY + 14), (294, CY + 44)]
    img = add_pure_glow(img, lambda d: d.polygon(wake, fill=255), (68, 238, 178), 210, blur=18)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((62, CY - 10, 366, CY + 10), radius=6, fill=(142, 84, 36, 255), outline=(58, 32, 12, 255), width=4)
    d.polygon([(115, CY - 8), (64, CY - 34), (92, CY - 8)], fill=(86, 212, 148, 255))
    d.polygon([(115, CY + 8), (64, CY + 34), (92, CY + 8)], fill=(255, 214, 92, 255))
    d.polygon([(478, CY), (344, CY - 36), (370, CY), (344, CY + 36)], fill=(108, 255, 208, 255), outline=(255, 216, 98, 255), width=6)
    d.polygon([(466, CY), (366, CY - 16), (382, CY), (366, CY + 16)], fill=(244, 255, 252, 255))
    return img


def build_sheet(output_path, cell_fns):
    out_cell = 256
    sheet = Image.new("RGBA", (out_cell * 2, out_cell * 2), (0, 0, 0, 0))
    for idx, fn in enumerate(cell_fns):
        hi = fn()
        bbox = hi.getbbox()
        if bbox:
            cropped = hi.crop(bbox)
            bw, bh = cropped.size
            fit = out_cell * 0.90
            scale = min(fit / max(1, bw), fit / max(1, bh))
            nw = max(1, int(round(bw * scale)))
            nh = max(1, int(round(bh * scale)))
            resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
            dx = (out_cell - nw) // 2
            dy = (out_cell - nh) // 2
            r, c = idx // 2, idx % 2
            sheet.paste(resized, (c * out_cell + dx, r * out_cell + dy), resized)
    p = Path(output_path)
    p.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(p, "PNG", optimize=True)
    print(f"RENDERED {p.name}: {sheet.size[0]}x{sheet.size[1]} cornerA={sheet.getpixel((0, 0))[3]}")


def cell_ahri_q():
    img = new_layer()
    img = Image.alpha_composite(img, radial_glow(CX, CY, 200, (52, 215, 255), 235))
    img = add_pure_glow(img, lambda d: d.ellipse((CX - 140, CY - 140, CX + 140, CY + 140), outline=255, width=26), (130, 248, 255), 240, blur=16)
    d = ImageDraw.Draw(img)
    d.ellipse((CX - 115, CY - 115, CX + 115, CY + 115), fill=(72, 205, 240, 255), outline=(215, 252, 255, 255), width=10)
    d.ellipse((CX - 64, CY - 64, CX + 64, CY + 64), fill=(242, 254, 255, 255))
    draw_spark(d, CX, CY, 60, (255, 255, 255, 255))
    return img


def cell_ahri_e():
    img = new_layer()
    # Glowing pink charm heart pointing RIGHT (+X)
    heart = bezier_pts((438, CY), (382, CY - 135), (218, CY - 148), (195, CY - 34), 24) + \
            bezier_pts((195, CY - 34), (175, CY), (175, CY), (195, CY + 34), 8) + \
            bezier_pts((195, CY + 34), (218, CY + 148), (382, CY + 135), (438, CY), 24)
    img = add_pure_glow(img, lambda d: d.polygon(heart, fill=255), (255, 65, 165), 235, blur=24)
    d = ImageDraw.Draw(img)
    d.polygon(heart, fill=(255, 92, 178, 250), outline=(255, 215, 238, 255), width=9)
    draw_spark(d, 315, CY, 44, (255, 245, 252, 255))
    return img


def cell_zed_q():
    img = new_layer()
    # Spinning obsidian & crimson 3-blade razor shuriken
    blades = []
    for i in range(3):
        a = i * (2 * math.pi / 3)
        tip = (CX + math.cos(a) * 195, CY + math.sin(a) * 195)
        mid1 = (CX + math.cos(a + 0.45) * 86, CY + math.sin(a + 0.45) * 86)
        mid2 = (CX + math.cos(a - 0.35) * 58, CY + math.sin(a - 0.35) * 58)
        blades.append([tip, mid1, (CX, CY), mid2])
    img = add_pure_glow(img, lambda d: [d.polygon(b, fill=255) for b in blades], (235, 35, 62), 220, blur=18)
    d = ImageDraw.Draw(img)
    for b in blades:
        d.polygon(b, fill=(36, 36, 46, 255), outline=(235, 58, 82, 255), width=8)
    d.ellipse((CX - 34, CY - 34, CX + 34, CY + 34), fill=(210, 24, 48, 255), outline=(255, 200, 210, 255), width=6)
    return img


def cell_velkoz_q():
    img = new_layer()
    wake = [(466, CY), (295, CY - 82), (62, CY - 24), (125, CY), (62, CY + 24), (295, CY + 82)]
    img = add_pure_glow(img, lambda d: d.polygon(wake, fill=255), (222, 58, 245), 230, blur=24)
    d = ImageDraw.Draw(img)
    d.polygon([(470, CY), (315, CY - 46), (145, CY), (315, CY + 46)], fill=(217, 70, 239, 250), outline=(248, 212, 255, 255), width=6)
    d.ellipse((288, CY - 34, 366, CY + 34), fill=(255, 245, 255, 255))
    draw_spark(d, 330, CY, 44, (255, 255, 255, 255))
    return img


def main():
    build_sheet("src/assets/vfx/ezreal_vfx_sheet.png", [cell_ezreal_q, cell_ezreal_w, cell_ezreal_e, cell_ezreal_r])
    build_sheet("src/assets/vfx/lux_vfx_sheet.png", [cell_lux_q, cell_lux_w, cell_lux_e, cell_snare_cage])
    build_sheet("src/assets/vfx/caster_vfx_sheet.png", [cell_thresh_q, cell_blitz_q, cell_morgana_q, cell_nidalee_q])
    build_sheet("src/assets/vfx/phase17_vfx_sheet.png", [cell_ahri_q, cell_ahri_e, cell_zed_q, cell_velkoz_q])


if __name__ == "__main__":
    main()
