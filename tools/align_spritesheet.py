#!/usr/bin/env python3
"""
Post-processing pipeline for AI-generated (Nano Pro / Gemini) 2D character & VFX sprite sheets.
Supports:
  --mode character : Foot-baseline lock (bottomY), lower-body coreX lock, uniform scale.
  --mode vfx       : Optical center pivot (0.5, 0.5) for 360-degree rotating spells,
                     plus black-background alpha feathering & unpremultiply (--bg black).

Usage:
    python tools/align_spritesheet.py input.png output.png --cols 4 --rows 4 --cell-size 400 --bg magenta
    python tools/align_spritesheet.py input.png output.png --mode vfx --cols 2 --rows 2 --cell-size 256 --bg black
"""
import argparse
import collections
import math
import statistics
from pathlib import Path
from PIL import Image


def rgb_dist(c1, c2):
    dr = c1[0] - c2[0]
    dg = c1[1] - c2[1]
    db = c1[2] - c2[2]
    return math.sqrt(dr * dr + dg * dg + db * db)


def sample_border_bg(cell):
    w, h = cell.size
    px = cell.load()
    pts = [
        px[1, 1], px[w - 2, 1], px[1, h - 2], px[w - 2, h - 2],
        px[w // 2, 1], px[w // 2, h - 2], px[1, h // 2], px[w - 2, h // 2]
    ]
    transparent = sum(1 for p in pts if p[3] < 20)
    if transparent >= 5:
        return None
    rs = sorted(p[0] for p in pts)
    gs = sorted(p[1] for p in pts)
    bs = sorted(p[2] for p in pts)
    return (rs[len(rs) // 2], gs[len(gs) // 2], bs[len(bs) // 2])


def is_bg_pixel(r, g, b, a, bg_mode, ref_rgb, tol):
    if a < 20:
        return True
    if bg_mode == "black":
        return max(r, g, b) <= max(20, int(tol * 0.45))
    if bg_mode == "green":
        return (g > 130 and g - max(r, b) > 38) or rgb_dist((r, g, b), ref_rgb) <= tol
    if bg_mode == "magenta":
        return (r > 130 and b > 130 and min(r, b) - g > 38) or rgb_dist((r, g, b), ref_rgb) <= tol
    if bg_mode == "white":
        return (r > 230 and g > 230 and b > 230) or rgb_dist((r, g, b), ref_rgb) <= tol
    return rgb_dist((r, g, b), ref_rgb) <= tol


def remove_black_vfx_bg(cell, tol=28.0):
    """Removes pure black background from glowing VFX sprites while preserving opaque dark metal cores."""
    img = cell.convert("RGBA")
    w, h = img.size
    px = img.load()
    floor = max(14, int(tol))
    halo_top = min(135, floor + 72)

    visited = bytearray(w * h)
    removed = bytearray(w * h)
    q = collections.deque()

    def seed(x, y):
        idx = y * w + x
        if visited[idx]:
            return
        r, g, b, a = px[x, y]
        if a < 20 or max(r, g, b) <= floor:
            visited[idx] = 1
            q.append((x, y))

    for x in range(w):
        seed(x, 0)
        seed(x, h - 1)
    for y in range(h):
        seed(0, y)
        seed(w - 1, y)

    while q:
        x, y = q.popleft()
        idx = y * w + x
        removed[idx] = 1
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, a = px[nx, ny]
                    if a < 20 or max(r, g, b) <= floor:
                        visited[nidx] = 1
                        q.append((nx, ny))

    # Clear pure-black interior holes (e.g. inside rings / snare cages)
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            idx = y * w + x
            if removed[idx]:
                continue
            r, g, b, a = px[x, y]
            if max(r, g, b) <= 12:
                removed[idx] = 1
                px[x, y] = (0, 0, 0, 0)

    # Multi-ring glow feather + RGB unpremultiply on pixels near removed background
    dist_map = [99] * (w * h)
    dq = collections.deque()
    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if removed[idx]:
                dist_map[idx] = 0
                dq.append((x, y))

    while dq:
        x, y = dq.popleft()
        d = dist_map[y * w + x]
        if d >= 5:
            continue
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if dist_map[nidx] > d + 1:
                    dist_map[nidx] = d + 1
                    dq.append((nx, ny))

    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if removed[idx] or dist_map[idx] > 4:
                continue
            r, g, b, a = px[x, y]
            peak = max(r, g, b)
            if peak < halo_top:
                frac = max(0.0, min(1.0, (peak - floor * 0.5) / max(1.0, halo_top - floor * 0.5)))
                new_a = int(round(frac * a))
                if new_a < 10:
                    px[x, y] = (0, 0, 0, 0)
                else:
                    boost = min(2.4, 255.0 / max(24.0, float(new_a)))
                    nr = min(255, int(round(r * boost)))
                    ng = min(255, int(round(g * boost)))
                    nb = min(255, int(round(b * boost)))
                    px[x, y] = (nr, ng, nb, new_a)

    return img


def remove_background_and_defringe(cell, bg_mode="auto", tol=58.0):
    if bg_mode == "black":
        return remove_black_vfx_bg(cell, tol=min(36.0, tol))

    img = cell.convert("RGBA")
    w, h = img.size
    ref_rgb = sample_border_bg(img)
    if ref_rgb is None and bg_mode == "auto":
        return img

    if ref_rgb is None:
        ref_rgb = (0, 255, 0) if bg_mode == "green" else (255, 0, 255) if bg_mode == "magenta" else (255, 255, 255)

    eff_mode = bg_mode
    if bg_mode == "auto":
        rr, gg, bb = ref_rgb
        if max(rr, gg, bb) <= 24:
            return remove_black_vfx_bg(cell, tol=28.0)
        if gg > 160 and gg - max(rr, bb) > 55:
            eff_mode = "green"
        elif rr > 160 and bb > 160 and min(rr, bb) - gg > 55:
            eff_mode = "magenta"
        elif rr > 235 and gg > 235 and bb > 235:
            eff_mode = "white"

    px = img.load()
    visited = bytearray(w * h)
    removed = bytearray(w * h)
    q = collections.deque()

    def try_seed(x, y):
        idx = y * w + x
        if visited[idx]:
            return
        r, g, b, a = px[x, y]
        if is_bg_pixel(r, g, b, a, eff_mode, ref_rgb, tol):
            visited[idx] = 1
            q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        x, y = q.popleft()
        idx = y * w + x
        removed[idx] = 1
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, a = px[nx, ny]
                    if is_bg_pixel(r, g, b, a, eff_mode, ref_rgb, tol):
                        visited[nidx] = 1
                        q.append((nx, ny))

    if eff_mode in ("green", "magenta"):
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                idx = y * w + x
                if removed[idx]:
                    continue
                r, g, b, a = px[x, y]
                if eff_mode == "green" and g > 145 and g - max(r, b) > 52:
                    removed[idx] = 1
                    px[x, y] = (0, 0, 0, 0)
                elif eff_mode == "magenta" and r > 145 and b > 145 and min(r, b) - g > 52:
                    removed[idx] = 1
                    px[x, y] = (0, 0, 0, 0)

    for _pass in range(2):
        edge_updates = []
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                idx = y * w + x
                if removed[idx]:
                    continue
                r, g, b, a = px[x, y]
                if a < 10:
                    continue
                touches_bg = (
                    removed[idx - 1] or removed[idx + 1] or
                    removed[idx - w] or removed[idx + w]
                )
                if not touches_bg:
                    continue
                dist = rgb_dist((r, g, b), ref_rgb)
                if dist < tol * 1.45:
                    new_a = int(max(0, min(255, (dist - tol * 0.6) / (tol * 0.85) * a)))
                    nr, ng, nb = r, g, b
                    if eff_mode == "green":
                        ng = min(g, max(r, b))
                    elif eff_mode == "magenta":
                        cap = min(255, int(g * 1.25 + 28))
                        nr, nb = min(r, cap), min(b, cap)
                    edge_updates.append((x, y, (nr, ng, nb, new_a), new_a < 18))
                elif eff_mode == "green" and g > max(r, b) + 18:
                    edge_updates.append((x, y, (r, max(r, b), b, a), False))
                elif eff_mode == "magenta" and min(r, b) > g + 18:
                    cap = min(255, int(g + 16))
                    edge_updates.append((x, y, (min(r, cap), g, min(b, cap), a), False))
        for x, y, rgba, became_bg in edge_updates:
            px[x, y] = rgba
            if became_bg:
                removed[y * w + x] = 1
                px[x, y] = (0, 0, 0, 0)

    return img


def strip_small_specks(img, min_pixels=18):
    """Removes isolated background dust/artifacts that would skew bounding boxes."""
    w, h = img.size
    px = img.load()
    visited = bytearray(w * h)
    components = []

    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if visited[idx] or px[x, y][3] < 24:
                continue
            comp = []
            q = collections.deque([(x, y)])
            visited[idx] = 1
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        nidx = ny * w + nx
                        if not visited[nidx] and px[nx, ny][3] >= 24:
                            visited[nidx] = 1
                            q.append((nx, ny))
            components.append(comp)

    if not components:
        return img
    largest = max(len(c) for c in components)
    threshold = max(min_pixels, int(largest * 0.004))
    for comp in components:
        if len(comp) < threshold:
            for cx, cy in comp:
                px[cx, cy] = (0, 0, 0, 0)
    return img


def measure_frame(img, alpha_thresh=32):
    """Returns (bbox, core_x) where core_x is median X of lower 45% body/feet."""
    w, h = img.size
    px = img.load()
    min_x, min_y, max_x, max_y = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            if px[x, y][3] >= alpha_thresh:
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y
    if max_x < min_x:
        return None, w / 2.0

    bbox = (min_x, min_y, max_x + 1, max_y + 1)
    lower_y = min_y + int((max_y - min_y) * 0.55)
    xs = []
    for y in range(lower_y, max_y + 1):
        for x in range(min_x, max_x + 1):
            if px[x, y][3] >= 48:
                xs.append(x)
    core_x = statistics.median(xs) if xs else (min_x + max_x) / 2.0
    return bbox, core_x


def align_spritesheet(
    input_path,
    output_path,
    cols=4,
    rows=4,
    cell_size=400,
    bg_mode="auto",
    tol=58.0,
    target_fill_h=0.84,
    anchor_y=0.955,
    pixel_art_size=0,
    mode="character"
):
    src = Image.open(input_path).convert("RGBA")
    sw, sh = src.size
    raw_cw = sw / cols
    raw_ch = sh / rows

    cleaned = []
    metrics = []
    alpha_thresh = 20 if mode == "vfx" else 32
    for r in range(rows):
        for c in range(cols):
            inset = 4 if mode == "vfx" else 1
            x0 = int(round(c * raw_cw)) + inset
            y0 = int(round(r * raw_ch)) + inset
            x1 = int(round((c + 1) * raw_cw)) - inset
            y1 = int(round((r + 1) * raw_ch)) - inset
            cell = src.crop((x0, y0, max(x0 + 2, x1), max(y0 + 2, y1)))
            cell = remove_background_and_defringe(cell, bg_mode=bg_mode, tol=tol)
            cell = strip_small_specks(cell, min_pixels=12 if mode == "vfx" else 18)
            bbox, core_x = measure_frame(cell, alpha_thresh=alpha_thresh)
            cleaned.append(cell)
            metrics.append((bbox, core_x))

    valid_heights = [b[3] - b[1] for b, _ in metrics if b is not None]
    if not valid_heights:
        raise RuntimeError(f"No opaque sprite pixels found in {input_path}")

    out_cell = pixel_art_size if pixel_art_size > 0 else cell_size
    resample = Image.Resampling.NEAREST if pixel_art_size > 0 else Image.Resampling.LANCZOS
    out = Image.new("RGBA", (out_cell * cols, out_cell * rows), (0, 0, 0, 0))

    if mode == "vfx":
        fit_box = out_cell * min(0.92, max(0.5, target_fill_h))
        for idx, (cell, (bbox, _)) in enumerate(zip(cleaned, metrics)):
            if bbox is None:
                continue
            bx0, by0, bx1, by1 = bbox
            bw, bh = bx1 - bx0, by1 - by0
            cropped = cell.crop(bbox)
            scale = min(fit_box / max(1.0, bw), fit_box / max(1.0, bh))
            nw = max(1, int(round(bw * scale)))
            nh = max(1, int(round(bh * scale)))
            resized = cropped.resize((nw, nh), resample)
            dest_x = (out_cell - nw) // 2
            dest_y = (out_cell - nh) // 2
            r, c = idx // cols, idx % cols
            out.paste(resized, (c * out_cell + dest_x, r * out_cell + dest_y), resized)

        out_path = Path(output_path)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out.save(out_path, "PNG", optimize=True)
        print(f"ALIGNED_VFX {out_path.name}: {out.size[0]}x{out.size[1]} ({cols}x{rows}@{out_cell}) center=(0.5,0.5)")
        return {"mode": "vfx", "size": out.size}

    ref_slice = valid_heights[: min(len(valid_heights), cols * 2)]
    median_h = statistics.median(ref_slice)
    desired_h = out_cell * target_fill_h
    pre_bottoms = [b[3] for b, _ in metrics if b is not None]
    post_bottoms = []

    for idx, (cell, (bbox, core_x)) in enumerate(zip(cleaned, metrics)):
        if bbox is None:
            continue
        bx0, by0, bx1, by1 = bbox
        bw, bh = bx1 - bx0, by1 - by0
        cropped = cell.crop(bbox)

        base_scale = desired_h / max(1.0, median_h)
        cell_ratio = median_h / max(1.0, bh)
        clamped_ratio = max(0.86, min(1.16, cell_ratio))
        scale = base_scale * clamped_ratio

        max_w = out_cell * 0.94
        max_h = out_cell * (anchor_y - 0.03)
        scale = min(scale, max_w / max(1.0, bw), max_h / max(1.0, bh))

        nw = max(1, int(round(bw * scale)))
        nh = max(1, int(round(bh * scale)))
        resized = cropped.resize((nw, nh), resample)

        rel_core_x = (core_x - bx0) * scale
        dest_x = max(2, min(out_cell - nw - 2, int(round(out_cell * 0.50 - rel_core_x))))
        dest_y = max(2, min(out_cell - nh - 1, int(round(out_cell * anchor_y - nh))))

        r, c = idx // cols, idx % cols
        out.paste(resized, (c * out_cell + dest_x, r * out_cell + dest_y), resized)
        post_bottoms.append(dest_y + nh)

    out_path = Path(output_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(out_path, "PNG", optimize=True)

    pre_drift = (max(pre_bottoms) - min(pre_bottoms)) if pre_bottoms else 0
    post_drift = (max(post_bottoms) - min(post_bottoms)) if post_bottoms else 0
    print(
        f"ALIGNED {out_path.name}: {out.size[0]}x{out.size[1]} ({cols}x{rows}@{out_cell}) "
        f"pre_foot_drift={pre_drift}px -> post_foot_drift={post_drift}px"
    )
    return {"pre_drift": pre_drift, "post_drift": post_drift, "size": out.size}


def main():
    parser = argparse.ArgumentParser(description="Auto-align & clean AI-generated 2D character or VFX sprite sheets.")
    parser.add_argument("input", help="Input sprite sheet PNG/JPG path")
    parser.add_argument("output", help="Output transparent aligned PNG path")
    parser.add_argument("--mode", choices=["character", "vfx"], default="character")
    parser.add_argument("--cols", type=int, default=4)
    parser.add_argument("--rows", type=int, default=4)
    parser.add_argument("--cell-size", type=int, default=400)
    parser.add_argument("--bg", choices=["auto", "green", "magenta", "white", "black"], default="auto")
    parser.add_argument("--tol", type=float, default=58.0)
    parser.add_argument("--fill-h", type=float, default=0.84)
    parser.add_argument("--anchor-y", type=float, default=0.955)
    parser.add_argument("--pixel-art", type=int, default=0, help="Optional integer pixel-art cell size (e.g. 64)")
    args = parser.parse_args()

    align_spritesheet(
        args.input,
        args.output,
        cols=args.cols,
        rows=args.rows,
        cell_size=args.cell_size,
        bg_mode=args.bg,
        tol=args.tol,
        target_fill_h=args.fill_h,
        anchor_y=args.anchor_y,
        pixel_art_size=args.pixel_art,
        mode=args.mode
    )


if __name__ == "__main__":
    main()
