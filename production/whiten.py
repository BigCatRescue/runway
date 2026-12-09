"""Flat-field a studio clip so its seamless backdrop becomes pure white.

For each frame, fit a smooth polynomial surface (per color channel) to the
backdrop pixels, smooth the fits over time, then divide the frame by that
surface. Fur detail and local contact shadows survive; the broad gray
falloff of the backdrop goes away.

usage: python3 whiten.py in.mp4 out.mp4 [preview_dir]
"""
import subprocess, sys, json, os
import numpy as np
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
preview = sys.argv[3] if len(sys.argv) > 3 else None

info = json.loads(subprocess.run(
    ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
     'stream=width,height,r_frame_rate', '-of', 'json', src],
    capture_output=True, text=True).stdout)['streams'][0]
W, H = info['width'], info['height']
fps = info['r_frame_rate']

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo',
                      '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
N = len(frames)

# Low-res grid for fitting
gw, gh = 128, 72
xs = np.linspace(-1, 1, gw); ys = np.linspace(-1, 1, gh)
X, Y = np.meshgrid(xs, ys)
DEG = 5
terms = [(i, j) for i in range(DEG + 1) for j in range(DEG + 1 - i)]
A_full = np.stack([X.ravel() ** i * Y.ravel() ** j for i, j in terms], 1)


def small(f):
    return np.asarray(Image.fromarray(f).resize((gw, gh), Image.BILINEAR), float)


coefs = np.zeros((N, 3, len(terms)))
prev = None
for k in range(N):
    s = small(frames[k])
    lum = s.mean(2)
    sat = (s.max(2) - s.min(2)) / np.maximum(s.max(2), 1)
    mask = ((sat < 0.10) & (lum > 150)).ravel()
    for c in range(3):
        v = s[..., c].ravel()
        m = mask.copy()
        for _ in range(4):
            if m.sum() < 200:
                break
            co, *_ = np.linalg.lstsq(A_full[m], v[m], rcond=None)
            resid = v - A_full @ co
            # backdrop is the brightest smooth thing: drop darker (cat, stripes, shadow) and outliers
            m = mask & (resid > -6) & (resid < 10)
        else:
            pass
        if m.sum() < 200 and prev is not None:
            co = prev[c]
        coefs[k, c] = co
    prev = coefs[k]

# Temporal smoothing of the fitted surfaces (removes flicker)
win = 9
kern = np.ones(win) / win
pad = np.pad(coefs, ((win // 2, win // 2), (0, 0), (0, 0)), mode='edge')
sm = np.stack([np.convolve(pad[:, c, t], kern, mode='valid')
               for c in range(3) for t in range(len(terms))], 1).reshape(N, 3, len(terms))

# Full-res basis
fx = np.linspace(-1, 1, W); fy = np.linspace(-1, 1, H)
FX, FY = np.meshgrid(fx, fy)
B = np.stack([FX ** i * FY ** j for i, j in terms], 0).astype(np.float32)

enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                        '-s', f'{W}x{H}', '-r', fps, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast',
                        '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', dst],
                       stdin=subprocess.PIPE)
for k in range(N):
    f = frames[k].astype(np.float32)
    out = np.empty_like(f)
    for c in range(3):
        bg = np.tensordot(sm[k, c].astype(np.float32), B, axes=1)
        bg = np.clip(bg, 120, 255)
        out[..., c] = f[..., c] * (255.0 / bg)
    # Snap near-white to pure white so the page blend is seamless
    o = np.clip(out, 0, 255)
    lum = o.mean(2, keepdims=True)
    if not os.environ.get('NOSNAP'):
        w = np.clip((lum - 232.0) / (248.0 - 232.0), 0, 1)
        o = o * (1 - w) + 255.0 * w
    o = o.astype(np.uint8)
    enc.stdin.write(o.tobytes())
    if preview and k in (0, N // 3, 2 * N // 3, N - 1):
        Image.fromarray(o).save(f'{preview}/w_{k:03d}.jpg', quality=85)
enc.stdin.close(); enc.wait()
print('frames', N, 'done ->', dst)
