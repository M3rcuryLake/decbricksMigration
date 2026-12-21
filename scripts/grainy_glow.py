import sys, glob, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, shift as nd_shift

# ---- settings (tweak these) ----
FADE = 0.035          # lifted blacks
BLOOM_THRESH = 0.62  # highlight threshold for bloom
BLOOM_STRENGTH = 0.55
DIFFUSION = 0.22     # soft diffusion mix
EDGE_BLUR = 14       # sigma of blurred edges
EDGE_START = 0.55    # radius where edge blur begins (0 center, 1 corner)
LEAK_STRENGTH = 0.6
CA_PIXELS = 3.0      # chromatic aberration shift
GRAIN = 0.042        # grain amplitude
COLOR_GRAIN = 0.35   # share of grain that is chroma noise
SEED = 7


def screen(a, b):
    return 1 - (1 - a) * (1 - b)


def radial(h, w, cx=0.5, cy=0.5):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x = (x / w - cx) * (w / max(w, h))
    y = (y / h - cy) * (h / max(w, h))
    r = np.sqrt(x ** 2 + y ** 2)
    return r / r.max()


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def blur(img, s):
    return np.stack([gaussian_filter(img[..., c], s) for c in range(3)], -1)


def prism_leaks(h, w, rng):
    """Generate rainbow streaks + colored edge glows."""
    leak = np.zeros((h, w, 3), np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    palette = np.array([[1.0, 0.45, 0.1], [0.2, 0.35, 1.0], [1.0, 0.2, 0.7],
                        [0.2, 1.0, 0.6], [0.2, 0.9, 1.0], [1.0, 0.85, 0.2]], np.float32)
    # soft colored glows hugging the edges
    for _ in range(3):
        side = rng.integers(0, 4)
        cx = [0.0, 1.0, rng.random(), rng.random()][side]
        cy = [rng.random(), rng.random(), 0.0, 1.0][side]
        rad = rng.uniform(0.25, 0.5) * max(h, w)
        d = np.sqrt((xx - cx * w) ** 2 + (yy - cy * h) ** 2)
        g = np.exp(-(d / rad) ** 2)
        leak += g[..., None] * palette[rng.integers(0, len(palette))] * 0.8
    # prism streak bands: thin slanted rainbow strips
    for _ in range(3):
        ang = rng.uniform(-0.6, 0.6) + (np.pi / 2 if rng.random() < 0.4 else 0)
        px, py = rng.choice([0.05, 0.95]) * w, rng.random() * h
        u = (xx - px) * np.cos(ang) + (yy - py) * np.sin(ang)
        v = -(xx - px) * np.sin(ang) + (yy - py) * np.cos(ang)
        width = rng.uniform(0.012, 0.03) * max(h, w)
        length = rng.uniform(0.12, 0.25) * max(h, w)
        env = np.exp(-(v / width) ** 2) * np.exp(-(u / length) ** 4)
        t = np.clip((v / (width * 2)) * 0.5 + 0.5, 0, 1)
        # rainbow across the strip width
        rainbow = np.stack([np.clip(1.5 - np.abs(t * 6 - 3 + k), 0, 1)
                            for k in (0, -2, -4)], -1) if False else None
        hue = t
        r = np.clip(np.abs(hue * 6 - 3) - 1, 0, 1)
        g = np.clip(2 - np.abs(hue * 6 - 2), 0, 1)
        b = np.clip(2 - np.abs(hue * 6 - 4), 0, 1)
        leak += env[..., None] * np.stack([r, g, b], -1) * 0.9
    return np.clip(leak, 0, 1)


def apply(img, seed=SEED):
    rng = np.random.default_rng(seed)
    a = np.asarray(img.convert("RGB"), np.float32) / 255.0
    h, w, _ = a.shape
    scale = max(h, w) / 1080.0
    r = radial(h, w)

    # 1. faded blacks + slight tint toward cool shadow
    a = FADE + a * (1 - FADE)
    lum = a.mean(-1, keepdims=True)
    shadow_tint = np.array([0.02, 0.025, 0.06], np.float32)
    a = a + shadow_tint * (1 - lum) * 0.6

    # 2. chromatic aberration (radial, stronger at edges)
    ca = CA_PIXELS * scale
    out = a.copy()
    out[..., 0] = nd_shift(a[..., 0], (0, ca), order=1, mode="nearest")
    out[..., 2] = nd_shift(a[..., 2], (0, -ca), order=1, mode="nearest")
    m = smoothstep(0.2, 1.0, r)[..., None]
    a = a * (1 - m) + out * m

    # 3. soft diffusion
    soft = blur(a, 6 * scale)
    a = a * (1 - DIFFUSION) + soft * DIFFUSION

    # 4. highlight bloom (screen)
    lum = a.mean(-1)
    hi = np.clip((lum - BLOOM_THRESH) / (1 - BLOOM_THRESH), 0, 1)[..., None] * a
    bloom = blur(hi, 22 * scale) + blur(hi, 55 * scale) * 0.7
    warm = np.array([1.04, 1.0, 0.94], np.float32)
    a = screen(a, np.clip(bloom * BLOOM_STRENGTH * warm, 0, 1))

    # 5. edge blur (radial mask) + colored vignette
    mask = smoothstep(EDGE_START, 1.0, r)[..., None]
    blurred = blur(a, EDGE_BLUR * scale)
    a = a * (1 - mask) + blurred * mask
    tint = np.array([0.1, 0.25, 0.9], np.float32) if rng.random() < 0.5 else np.array([0.2, 0.8, 0.4], np.float32)
    vig = smoothstep(0.7, 1.15, r)[..., None]
    a = a * (1 - 0.15 * vig) + tint * 0.18 * vig

    # 6. prism / light leaks
    leak = prism_leaks(h, w, rng)
    leak = blur(leak, 3 * scale) * 0.6 + leak * 0.4
    edge_weight = (0.05 + 0.95 * smoothstep(0.55, 1.0, r))[..., None]
    a = screen(a, leak * LEAK_STRENGTH * edge_weight)

    # 7. gentle contrast curve (matte)
    a = np.clip(a, 0, 1)
    a = a + 0.12 * (a - 0.5) * (1 - np.abs(2 * a - 1))

    # 8. grain last (luma + chroma, slightly softened for a film look)
    luma = gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), 0.5 * max(scale, 0.8))
    chroma = np.stack([gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), 0.7 * max(scale, 0.8))
                       for _ in range(3)], -1)
    luma /= luma.std(); chroma /= chroma.std()
    noise = luma[..., None] * (1 - COLOR_GRAIN) + chroma * COLOR_GRAIN
    # stronger in mids/highlights than deep shadows, like real film
    amp = GRAIN * (0.7 + 0.5 * a.mean(-1, keepdims=True))
    a = a + noise * amp

    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    os.makedirs(dst, exist_ok=True)
    files = sorted(glob.glob(os.path.join(src, "*.*")))
    for i, f in enumerate(files, 1):
        im = Image.open(f)
        out = apply(im, seed=SEED + i)
        out.save(os.path.join(dst, f"grainy_glow_{i}.jpg"), quality=95)
        print("done", f)
