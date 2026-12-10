"""Turn a white-backdrop clip (already flattened by whiten.py) into a
"stacked alpha" MP4: top half = colour, bottom half = transparency mask.
The page draws it through WebGL so the cat is solid over other cats and
its floor shadow stays a soft see-through shadow. Works in every browser.

Also writes a transparent WebP of the first (or last) frame for the still.

usage: python3 matte.py in_white.mp4 out_stacked.mp4 [still.webp] [first|last]
"""
import subprocess, sys, json
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
still = sys.argv[3] if len(sys.argv) > 3 else None
which = sys.argv[4] if len(sys.argv) > 4 else 'first'

info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                  'stream=width,height,r_frame_rate', '-of', 'json', src],
                                 capture_output=True, text=True).stdout)['streams'][0]
W, H, fps = info['width'], info['height'], info['r_frame_rate']
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                     capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

disk = lambda r: (lambda y, x: x * x + y * y <= r * r)(*np.ogrid[-r:r + 1, -r:r + 1])
CLOSE, OPEN = disk(10), disk(2)


def matte(f):
    o = f.astype(np.float32)
    lum = o.mean(2)
    mx, mn = o.max(2), o.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    dark = 255.0 - lum
    # "solid" = clearly part of the animal: coloured, or textured darker than a soft shadow
    grad = ndi.gaussian_gradient_magnitude(lum, 1.0)
    texsm = ndi.gaussian_filter(grad, 2.5)            # fur, even white fur, is textured; backdrop is smooth
    solid = (sat > 0.10) | ((dark > 70) & (grad > 2.0)) | ((texsm > 3.2) & (dark > 4))
    solid = ndi.binary_opening(solid, OPEN)
    solid = ndi.binary_closing(solid, CLOSE)
    # Fill enclosed gaps only when they look like fur (textured / not pure backdrop white).
    # Gaps between legs or under the tail are pure white and stay transparent.
    holes = ndi.binary_fill_holes(solid) & ~solid
    hl, hn = ndi.label(holes)
    if hn:
        idx = np.arange(1, hn + 1)
        tex = ndi.mean(grad, hl, idx)          # fur is busy; backdrop and shadow are smooth
        msat = ndi.mean(sat, hl, idx)
        area = ndi.sum(holes, hl, idx)
        furry = (area < 500) | (tex > 3.0) | (msat > 0.08)
        solid = solid | np.isin(hl, idx[furry])
    lab, n = ndi.label(solid)
    if n:
        sizes = ndi.sum(solid, lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.nonzero(sizes > 3000)[0])
        solid = keep
    solid = ndi.binary_erosion(solid, disk(3))         # trim the light halo that texture detection adds at edges
    a_solid = ndi.gaussian_filter(solid.astype(np.float32), 1.2)
    a_shadow = np.clip((dark - 8.0) / 247.0, 0, 1)   # ignore faint backdrop haze          # soft floor shadow as see-through black
    a = np.maximum(a_solid, a_shadow)
    a[a < 0.02] = 0
    a[:, :3] = 0; a[:, -3:] = 0          # hide colour fringe on the frame's outer columns
    # colour that reproduces the original exactly when laid over white
    safe = np.maximum(a, 1e-3)[..., None]
    c = (o - (1 - a[..., None]) * 255.0) / safe
    c = np.clip(c, 0, 255)
    c[a == 0] = 0
    return c.astype(np.uint8), (a * 255).astype(np.uint8)


enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H * 2}',
                        '-r', fps, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21',
                        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', dst], stdin=subprocess.PIPE)
pick = 0 if which == 'first' else len(frames) - 1
for k, f in enumerate(frames):
    c, a = matte(f)
    stacked = np.concatenate([c, np.repeat(a[..., None], 3, 2)], 0)
    enc.stdin.write(stacked.tobytes())
    if still and k == pick:
        Image.fromarray(np.dstack([c, a]), 'RGBA').save(still, 'WEBP', quality=88, method=5)
enc.stdin.close(); enc.wait()
print('frames', len(frames), '->', dst)
