#!/usr/bin/env python3
"""
Post-processing pipeline for AI-generated (Nano Pro / Gemini) 2D character sprite sheets.
Removes solid chroma-key or uniform border backgrounds via border flood-fill + edge defringing,
filters tiny stray specks, and locks every frame to a uniform foot baseline (bottomY),
lower-body horizontal core anchor (preventing weapon-extension body shift), and consistent scale.

Usage:
    python tools/align_spritesheet.py input.png output.png --cols 4 --rows 4 --cell-size 400
    python tools/align_spritesheet.py input.png output.png --cols 4 --rows 4 --bg magenta
    python tools/align_spritesheet.py input.png output.png --cols 2 --rows 2 --cell-size 320 --bg green
"""
import argparse
import collections
import math
import statistics
import sys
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
    if bg_mode == "green":
        return (g > 130 and g - max(r, b) > 38) or rgb_dist((r, g, b), ref_rgb) <= tol
    if bg_mode == "magenta":
        return (r > 130 and b > 130 and min(r, b) - g > 38) or rgb_dist((r, g, b), ref_rgb) <= tol
    if bg_mode == "white":
        return (r > 230 and g > 230 and b > 230) or rgb_dist((r, g, b), ref_rgb) <= tol
    return rgb_dist((r, g, b), ref_rgb) <= tol


def remove_background_and_defringe(cell, bg_mode="auto", tol=58.0):
    img = cell.convert("RGBA")
    w, h = img.size
    ref_rgb = sample_border_bg(img)
    if ref_rgb is None and bg_mode == "auto":
        return img

    if ref_rgb is None:
        if bg_mode == "green":
            ref_rgb = (0, 255, 0)
        elif bg_mode == "magenta":
            ref_rgb = (255, 0, 255)
        else:
            ref_rgb = (255, 255, 255)

    # Auto-infer green/magenta chroma from border sample
    eff_mode = bg_mode
    if bg_mode == "auto":
        rr, gg, bb = ref_rgb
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

    # Flood-fill outer background + slightly relaxed enclosed holes touching chroma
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

    # Also clear strong interior chroma holes (e.g., between legs / arms / bow)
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

    # Edge defringe (2-pass halo cleanup & color spill suppression)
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
            if visited[idx] or px[x, y][3] < 28:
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
                        if not visited[nidx] and px[nx, ny][3] >= 28:
                            visited[nidx] = 1
                            q.append((nx, ny))
            components.append(comp)

    if not components:
        return img
    largest = max(len(c) for c in components)
    threshold = max(min_pixels, int(largest * 0.008))
    for comp in components:
        if len(comp) < threshold:
            for cx, cy in comp:
                px[cx, cy] = (0, 0, 0, 0)
    return img


def measure_frame(img):
    """Returns (bbox, core_x) where core_x is median X of lower 45% body/feet."""
    w, h = img.size
    px = img.load()
    min_x, min_y, max_x, max_y = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            if px[x, y][3] >= 32:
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
    pixel_art_size=0
):
    src = Image.open(input_path).convert("RGBA")
    sw, sh = src.size
    raw_cw = sw / cols
    raw_ch = sh / rows

    cleaned = []
    metrics = []
    for r in range(rows):
        for c in range(cols):
            # Inset 1px margin to avoid hairline bleed from adjacent cells
            x0 = int(round(c * raw_cw)) + 1
            y0 = int(round(r * raw_ch)) + 1
            x1 = int(round((c + 1) * raw_cw)) - 1
            y1 = int(round((r + 1) * raw_ch)) - 1
            cell = src.crop((x0, y0, max(x0 + 2, x1), max(y0 + 2, y1)))
            cell = remove_background_and_defringe(cell, bg_mode=bg_mode, tol=tol)
            cell = strip_small_specks(cell)
            bbox, core_x = measure_frame(cell)
            cleaned.append(cell)
            metrics.append((bbox, core_x))

    valid_heights = [b[3] - b[1] for b, _ in metrics if b is not None]
    if not valid_heights:
        raise RuntimeError(f"No opaque sprite pixels found in {input_path}")

    # Baseline reference height from first two rows (Idle + Walk) when available
    ref_slice = valid_heights[: min(len(valid_heights), cols * 2)]
    median_h = statistics.median(ref_slice)
    out_cell = pixel_art_size if pixel_art_size > 0 else cell_size
    desired_h = out_cell * target_fill_h
    resample = Image.Resampling.NEAREST if pixel_art_size > 0 else Image.Resampling.LANCZOS

    out = Image.new("RGBA", (out_cell * cols, out_cell * rows), (0, 0, 0, 0))
    pre_bottoms = [b[3] for b, _ in metrics if b is not None]
    post_bottoms = []

    for idx, (cell, (bbox, core_x)) in enumerate(zip(cleaned, metrics)):
        if bbox is None:
            continue
        bx0, by0, bx1, by1 = bbox
        bw = bx1 - bx0
        bh = by1 - by0
        cropped = cell.crop(bbox)

        # Normalize height tightly toward desired_h while clamping extremes
        base_scale = desired_h / max(1.0, median_h)
        cell_ratio = median_h / max(1.0, bh)
        clamped_ratio = max(0.86, min(1.16, cell_ratio))
        scale = base_scale * clamped_ratio

        # Ensure width & height fit inside cell with clean 4% margin
        max_w = out_cell * 0.94
        max_h = out_cell * (anchor_y - 0.03)
        scale = min(scale, max_w / max(1.0, bw), max_h / max(1.0, bh))

        nw = max(1, int(round(bw * scale)))
        nh = max(1, int(round(bh * scale)))
        resized = cropped.resize((nw, nh), resample)

        rel_core_x = (core_x - bx0) * scale
        dest_x = int(round(out_cell * 0.50 - rel_core_x))
        dest_x = max(2, min(out_cell - nw - 2, dest_x))
        dest_y = int(round(out_cell * anchor_y - nh))
        dest_y = max(2, min(out_cell - nh - 1, dest_y))

        r = idx // cols
        c = idx % cols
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
    parser = argparse.ArgumentParser(description="Auto-align & clean AI-generated 2D character sprite sheets.")
    parser.add_argument("input", help="Input sprite sheet PNG/JPG path")
    parser.add_argument("output", help="Output transparent aligned PNG path")
    parser.add_argument("--cols", type=int, default=4)
    parser.add_argument("--rows", type=int, default=4)
    parser.add_argument("--cell-size", type=int, default=400)
    parser.add_argument("--bg", choices=["auto", "green", "magenta", "white"], default="auto")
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
        pixel_art_size=args.pixel_art
    )


if __name__ == "__main__":
    main()
