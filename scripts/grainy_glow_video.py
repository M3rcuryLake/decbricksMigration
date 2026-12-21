#!/usr/bin/env python3
"""
Grainy glow for video: bloom, faded blacks, edge blur, prism light leaks,
chromatic aberration and per-frame film grain. Audio is copied from the source.

v2: parallel + size-capped
  * The clip is split into segments and every CPU thread processes its own segment
    (own ffmpeg decode -> effect -> own ffmpeg encode), then segments are joined losslessly.
  * Output is capped at 30 fps and 4 Mbit/s by default, so grain can't blow up the file.

Usage:
  python3 grainy_glow_video.py input.mp4 output.mp4
  python3 grainy_glow_video.py input.mp4 output.mp4 --drift --grain 0.05
  python3 grainy_glow_video.py input.mp4 output.mp4 --mbps 6              # change the 4 Mbit/s cap
  python3 grainy_glow_video.py input.mp4 output.mp4 --max-fps 24          # change the 30 fps cap
  python3 grainy_glow_video.py input.mp4 output.mp4 --hevc                # ~40% smaller, less compatible

Debian 13:  sudo apt install ffmpeg python3-numpy python3-opencv
"""
import argparse, json, os, shutil, subprocess, sys, tempfile, time
import multiprocessing as mp
import numpy as np
import cv2

cv2.setNumThreads(1)  # we parallelise across processes instead

# ------------------------------------------------------------------ args
p = argparse.ArgumentParser()
p.add_argument("input"); p.add_argument("output")
p.add_argument("--fade", type=float, default=0.035, help="lifted blacks")
p.add_argument("--bloom", type=float, default=0.55, help="highlight bloom strength")
p.add_argument("--bloom-thresh", type=float, default=0.62)
p.add_argument("--diffusion", type=float, default=0.22)
p.add_argument("--edge-blur", type=float, default=14, help="edge blur sigma @1080p")
p.add_argument("--leak", type=float, default=0.6, help="light leak strength (0 = off)")
p.add_argument("--ca", type=float, default=3.0, help="chromatic aberration px @1080p")
p.add_argument("--grain", type=float, default=0.042)
p.add_argument("--color-grain", type=float, default=0.25,
               help="chroma share of the grain (4:2:0 video throws most of it away anyway)")
p.add_argument("--grain-size", type=float, default=0.5, help="grain blur sigma; bigger = softer, cheaper to encode")
p.add_argument("--vignette", type=float, default=0.18)
p.add_argument("--drift", action="store_true", help="slowly drift/pulse the light leaks")
p.add_argument("--seed", type=int, default=7)
# speed
p.add_argument("--workers", type=int, default=os.cpu_count() or 4, help="parallel processes (default: all threads)")
p.add_argument("--max-seconds", type=float, default=None, help="only process the first N seconds (testing)")
# size / encode
p.add_argument("--mbps", type=float, default=4.0, help="bitrate cap in Mbit/s (default 4)")
p.add_argument("--size-factor", type=float, default=None,
               help="instead of --mbps: cap = source bitrate x this")
p.add_argument("--max-fps", type=float, default=30.0, help="output frame-rate cap (default 30)")
p.add_argument("--crf", type=int, default=22, help="quality target; the bitrate cap wins when grain is heavy")
p.add_argument("--preset", default="medium", help="x264/x265 preset")
p.add_argument("--hevc", action="store_true", help="encode H.265 (much better with grain)")
args = p.parse_args()


# ------------------------------------------------------------------ probe
def ffprobe(path):
    return json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path]))


info = ffprobe(args.input)
vs = next(s for s in info["streams"] if s["codec_type"] == "video")
SRC_W, SRC_H = int(vs["width"]), int(vs["height"])
W, H = SRC_W, SRC_H
rot = 0
for sd in vs.get("side_data_list", []):
    if "rotation" in sd:
        rot = int(float(sd["rotation"]))
rot = int(vs.get("tags", {}).get("rotate", rot))
ROTATED = abs(rot) % 180 == 90
if ROTATED:                       # ffmpeg auto-rotates, so raw frames come out swapped
    W, H = H, W
FPS_STR = vs["r_frame_rate"]
n_, d_ = FPS_STR.split("/")
SRC_FPS = float(n_) / float(d_)
FPS = SRC_FPS
RESAMPLE = SRC_FPS > args.max_fps + 0.01      # e.g. 60 fps source -> 30 fps output
if RESAMPLE:
    FPS = args.max_fps
    FPS_STR = f"{args.max_fps:g}"

dur = float(vs.get("duration") or info["format"]["duration"])
if str(vs.get("nb_frames", "")).isdigit():
    TOTAL = int(vs["nb_frames"])
else:
    TOTAL = int(round(dur * SRC_FPS))
if RESAMPLE:
    TOTAL = int(round(TOTAL * FPS / SRC_FPS))
if args.max_seconds:
    TOTAL = min(TOTAL, int(args.max_seconds * FPS))

src_bps = float(vs.get("bit_rate") or 0)
if not src_bps:  # fall back to container bitrate
    src_bps = float(info["format"].get("bit_rate", 0)) * 0.92
if args.size_factor:
    cap_k = int(max(src_bps * args.size_factor, 1_500_000) / 1000)
else:
    cap_k = int(args.mbps * 1000)

# colour matrix: decode and encode with the same one so colours don't shift
cs = vs.get("color_space", "unknown")
MATRIX = "bt709" if cs == "bt709" or (cs in ("unknown", "unspecified") and H >= 720) else "smpte170m"
TAG = "bt709" if MATRIX == "bt709" else "smpte170m"
if cs.startswith("bt2020"):
    print("warning: HDR/BT.2020 source; colours will look flat (this script is SDR only)", file=sys.stderr)

CROP = (W % 2 == 1) or (H % 2 == 1)     # yuv420 needs even dimensions
W, H = W - W % 2, H - H % 2
scale = max(W, H) / 1080.0
rng = np.random.default_rng(args.seed)


# ------------------------------------------------------------------ helpers
def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def screen(a, b):
    return 1 - (1 - a) * (1 - b)


def gblur(img, sigma):
    """Gaussian blur done at reduced resolution for large sigmas (much faster)."""
    f = int(sigma // 3)
    if f < 2:
        return cv2.GaussianBlur(img, (0, 0), max(sigma, 0.1))
    small = cv2.resize(img, (W // f, H // f), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), sigma / f)
    return cv2.resize(small, (W, H), interpolation=cv2.INTER_LINEAR)


# ------------------------------------------------------------------ static layers (built once, shared by fork)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
nx = (xx / W - 0.5) * (W / max(W, H))
ny = (yy / H - 0.5) * (H / max(W, H))
r = np.sqrt(nx ** 2 + ny ** 2); r /= r.max()

edge_mask = smoothstep(0.55, 1.0, r)[..., None].astype(np.float32)
vig = smoothstep(0.7, 1.15, r)[..., None].astype(np.float32)
vig_tint = (np.array([0.1, 0.25, 0.9], np.float32) if rng.random() < 0.5
            else np.array([0.2, 0.8, 0.4], np.float32))[::-1].copy()          # BGR
edge_weight = (0.05 + 0.95 * smoothstep(0.55, 1.0, r))[..., None].astype(np.float32)
shadow_tint = np.array([0.02, 0.025, 0.06], np.float32)[::-1].copy()          # BGR
warm = np.array([0.94, 1.0, 1.04], np.float32)                                # BGR


def make_leaks():
    glow = np.zeros((H, W, 3), np.float32)
    streak = np.zeros((H, W, 3), np.float32)
    pal = np.array([[1.0, .45, .1], [.2, .35, 1.0], [1.0, .2, .7],
                    [.2, 1.0, .6], [.2, .9, 1.0], [1.0, .85, .2]], np.float32)
    for _ in range(3):
        side = rng.integers(0, 4)
        cx = [0.0, 1.0, rng.random(), rng.random()][side]
        cy = [rng.random(), rng.random(), 0.0, 1.0][side]
        rad = rng.uniform(0.25, 0.5) * max(H, W)
        d = np.sqrt((xx - cx * W) ** 2 + (yy - cy * H) ** 2)
        glow += np.exp(-(d / rad) ** 2)[..., None] * pal[rng.integers(0, len(pal))] * 0.8
    for _ in range(3):
        ang = rng.uniform(-0.6, 0.6) + (np.pi / 2 if rng.random() < 0.4 else 0)
        px, py = rng.choice([0.05, 0.95]) * W, rng.random() * H
        u = (xx - px) * np.cos(ang) + (yy - py) * np.sin(ang)
        v = -(xx - px) * np.sin(ang) + (yy - py) * np.cos(ang)
        width = rng.uniform(0.012, 0.03) * max(H, W)
        length = rng.uniform(0.12, 0.25) * max(H, W)
        env = np.exp(-(v / width) ** 2) * np.exp(-(u / length) ** 4)
        t = np.clip((v / (width * 2)) * 0.5 + 0.5, 0, 1)
        R = np.clip(np.abs(t * 6 - 3) - 1, 0, 1)
        G = np.clip(2 - np.abs(t * 6 - 2), 0, 1)
        B = np.clip(2 - np.abs(t * 6 - 4), 0, 1)
        streak += env[..., None] * np.stack([R, G, B], -1) * 0.9
    glow, streak = np.clip(glow, 0, 1), np.clip(streak, 0, 1)
    return glow[..., ::-1].copy(), streak[..., ::-1].copy()   # -> BGR


_glow, _streak = make_leaks()
_streak_soft = gblur(_streak, 3 * scale) * 0.6 + _streak * 0.4
leak_static = (np.clip(_glow * 0.6 + _streak_soft, 0, 1) * args.leak * edge_weight).astype(np.float32)
del _glow, _streak, _streak_soft, yy, xx, nx, ny

ca_px = args.ca * scale
M_r = np.float32([[1, 0, ca_px], [0, 1, 0]])
M_b = np.float32([[1, 0, -ca_px], [0, 1, 0]])
ca_mask = smoothstep(0.2, 1.0, r)[..., None].astype(np.float32)
del r

# vignette layers: a = a * vig_scale + vig_add   (precomputed once)
vig_scale = (1 - 0.15 * args.vignette / 0.18 * vig).astype(np.float32)
vig_add = (vig_tint * args.vignette * vig).astype(np.float32)
del vig

# matte contrast curve as an 8-bit lookup table
_x = np.arange(256, dtype=np.float32) / 255.0
CURVE = np.clip((_x + 0.12 * (_x - 0.5) * (1 - np.abs(2 * _x - 1))) * 255.0 + 0.5, 0, 255).astype(np.uint8)
# grain strength by luminance (stronger in mids/highlights), in 8-bit units
AMP = (args.grain * (0.7 + 0.5 * _x) * 255.0).astype(np.float32)

# grain pool (shared between workers through fork, so memory is paid once)
GS = max(scale, 0.8)
POOL = 12


def grain_field(rs):
    luma = cv2.GaussianBlur(rs.standard_normal((H, W)).astype(np.float32), (0, 0), args.grain_size * GS)
    chroma = cv2.GaussianBlur(rs.standard_normal((H, W, 3)).astype(np.float32), (0, 0), (args.grain_size + 0.2) * GS)
    luma /= luma.std() + 1e-6
    chroma /= chroma.std() + 1e-6
    return (luma[..., None] * (1 - args.color_grain) + chroma * args.color_grain).astype(np.float32)


grain_pool = [grain_field(np.random.default_rng(args.seed + 1000 + i)) for i in range(POOL)]


# ------------------------------------------------------------------ per-frame effect
def process(frame_bgr, idx, grng):
    a = frame_bgr.astype(np.float32)
    a *= (1 - args.fade) / 255.0
    a += args.fade

    # 1. cool shadow tint
    lum = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
    a += shadow_tint * ((1 - lum) * 0.6)[..., None]

    # 2. chromatic aberration (stronger at edges)
    out = a.copy()
    out[..., 2] = cv2.warpAffine(a[..., 2], M_r, (W, H), borderMode=cv2.BORDER_REPLICATE)
    out[..., 0] = cv2.warpAffine(a[..., 0], M_b, (W, H), borderMode=cv2.BORDER_REPLICATE)
    out -= a; out *= ca_mask; a += out

    # 3. soft diffusion
    a = cv2.addWeighted(a, 1 - args.diffusion, gblur(a, 6 * scale), args.diffusion, 0)

    # 4. highlight bloom, computed entirely at 1/8 resolution
    f = 8
    small = cv2.resize(a, (W // f, H // f), interpolation=cv2.INTER_AREA)
    ls = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    hs = np.clip((ls - args.bloom_thresh) / (1 - args.bloom_thresh), 0, 1)[..., None] * small
    bs = cv2.GaussianBlur(hs, (0, 0), 22 * scale / f) + 0.7 * cv2.GaussianBlur(hs, (0, 0), 55 * scale / f)
    bloom = cv2.resize(bs, (W, H), interpolation=cv2.INTER_LINEAR)
    bloom *= args.bloom * warm
    np.clip(bloom, 0, 1, out=bloom)
    t = np.subtract(1.0, a, dtype=np.float32); t *= bloom; a += t          # screen blend

    # 5. edge blur + colored vignette
    bl = gblur(a, args.edge_blur * scale)
    bl -= a; bl *= edge_mask; a += bl
    a *= vig_scale; a += vig_add

    # 6. light leaks (optionally drifting)
    if args.leak > 0:
        if args.drift:
            tt = idx / FPS
            pulse = 0.8 + 0.2 * np.sin(tt * 1.3)
            M = np.float32([[1, 0, 12 * scale * np.sin(tt * 0.6)], [0, 1, 8 * scale * np.cos(tt * 0.45)]])
            leak = cv2.warpAffine(leak_static, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
            leak *= pulse
        else:
            leak = leak_static
        t = np.subtract(1.0, a, dtype=np.float32); t *= leak; a += t       # screen blend

    # 7. matte contrast curve (8-bit LUT)
    np.clip(a, 0, 1, out=a)
    u8 = cv2.LUT(cv2.convertScaleAbs(a, alpha=255.0), CURVE)

    # 8. grain last, different every frame
    g = grain_pool[grng.integers(0, POOL)]
    k = grng.integers(0, 4)
    if k & 1: g = g[:, ::-1]
    if k & 2: g = g[::-1]
    amp = AMP[cv2.cvtColor(u8, cv2.COLOR_BGR2GRAY)]
    gg = g * amp[..., None]
    gg += u8; gg += 0.5
    np.clip(gg, 0, 255, out=gg)
    return gg.astype(np.uint8)


# ------------------------------------------------------------------ segment worker
TMP = None
COUNTER = None


def vcodec_args():
    buf = max(cap_k // 2, 500)          # ~0.5 s buffer: keeps short clips and segment starts from overshooting
    if args.hevc:
        return ["-c:v", "libx265", "-preset", args.preset, "-crf", str(args.crf + 4),
                "-x265-params", f"log-level=error:pools=2:vbv-maxrate={cap_k}:vbv-bufsize={buf}:vbv-init=0.2"]
    return ["-c:v", "libx264", "-preset", args.preset, "-crf", str(args.crf), "-threads", "2",
            "-maxrate", f"{cap_k}k", "-bufsize", f"{buf}k", "-x264-params", "vbv-init=0.2"]


def run_segment(job):
    idx, start, count, last = job
    out_path = os.path.join(TMP, f"seg_{idx:04d}.ts")
    grng = np.random.default_rng(args.seed + 99 + idx)

    vf = []
    if RESAMPLE:
        vf.append(f"fps={FPS_STR}")
    if CROP:
        vf.append(f"crop={W}:{H}:0:0")
    vf.append(f"scale=in_color_matrix={MATRIX}")
    dec = ["ffmpeg", "-v", "error", "-ss", f"{start / FPS:.6f}", "-i", args.input]
    if (not last) or args.max_seconds:
        dec += ["-frames:v", str(count)]
    dec += ["-an", "-threads", "1", "-vf", ",".join(vf), "-f", "rawvideo", "-pix_fmt", "bgr24", "-"]
    decoder = subprocess.Popen(dec, stdout=subprocess.PIPE)

    enc = ["ffmpeg", "-y", "-v", "error",
           "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-framerate", FPS_STR, "-i", "-",
           "-vf", f"scale=out_color_matrix={MATRIX}:out_range=tv",
           *vcodec_args(), "-pix_fmt", "yuv420p",
           "-colorspace", TAG, "-color_primaries", TAG, "-color_trc", TAG,
           "-an", "-f", "mpegts", out_path]
    encoder = subprocess.Popen(enc, stdin=subprocess.PIPE)

    fsize = W * H * 3
    n = 0
    while True:
        buf = decoder.stdout.read(fsize)
        if len(buf) < fsize:
            break
        frame = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        encoder.stdin.write(process(frame, start + n, grng).tobytes())
        n += 1
        if n % 5 == 0:
            with COUNTER.get_lock():
                COUNTER.value += 5
    with COUNTER.get_lock():
        COUNTER.value += n % 5
    encoder.stdin.close()
    encoder.wait(); decoder.stdout.close(); decoder.wait()
    if encoder.returncode != 0:
        raise RuntimeError(f"encoder failed on segment {idx}")
    return idx, n


# ------------------------------------------------------------------ main
def main():
    global TMP, COUNTER
    t0 = time.time()
    ctx = mp.get_context("fork")
    COUNTER = ctx.Value("i", 0)
    TMP = tempfile.mkdtemp(prefix="gg_")

    workers = max(1, args.workers)
    nseg = int(min(workers * 2, max(1, TOTAL // 24)))
    base, extra = divmod(TOTAL, nseg)
    jobs, start = [], 0
    for i in range(nseg):
        cnt = base + (1 if i < extra else 0)
        jobs.append((i, start, cnt, i == nseg - 1))
        start += cnt

    print(f"{W}x{H} @ {FPS:.2f}fps, {TOTAL} frames | {workers} workers, {nseg} segments | "
          f"bitrate cap {cap_k / 1000:.1f} Mbit/s (source {src_bps / 1e6:.1f})", file=sys.stderr)

    try:
        with ctx.Pool(workers) as pool:
            res = [pool.apply_async(run_segment, (j,)) for j in jobs]
            while not all(r.ready() for r in res):
                done = COUNTER.value
                el = time.time() - t0
                fps = done / el if el > 0 else 0
                eta = (TOTAL - done) / fps if fps > 0 else 0
                print(f"\r{done}/{TOTAL} frames  {fps:5.1f} fps  eta {eta:4.0f}s   ", end="", file=sys.stderr, flush=True)
                time.sleep(0.5)
            for r in res:
                r.get()        # re-raise worker errors

        # join segments losslessly + bring the audio over
        lst = os.path.join(TMP, "list.txt")
        with open(lst, "w") as fh:
            for i in range(nseg):
                fh.write(f"file '{os.path.join(TMP, f'seg_{i:04d}.ts')}'\n")
        base_cmd = ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst]
        tail = ["-map", "0:v:0", "-map", "1:a?", "-c:v", "copy"] + (["-tag:v", "hvc1"] if args.hevc else []) \
            + ["-movflags", "+faststart", args.output]
        tcut = ["-t", str(args.max_seconds)] if args.max_seconds else []
        mux = base_cmd + ["-i", args.input] + tcut + ["-c:a", "copy"] + tail
        if subprocess.run(mux).returncode != 0:      # audio codec not allowed in mp4 -> re-encode it
            mux = base_cmd + ["-i", args.input] + tcut + ["-c:a", "aac", "-b:a", "192k"] + tail
            subprocess.run(mux, check=True)
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    el = time.time() - t0
    in_mb = os.path.getsize(args.input) / 1e6
    out_mb = os.path.getsize(args.output) / 1e6
    print(f"\ndone in {el:.0f}s ({TOTAL / el:.1f} fps) -> {args.output}  [{in_mb:.1f} MB -> {out_mb:.1f} MB]",
          file=sys.stderr)


if __name__ == "__main__":
    main()
