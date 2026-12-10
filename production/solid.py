"""Make a SOLID (no transparency cut-outs) version of a clip for single-cat pages.

Single-cat pages never show anything behind the cat, so no mask is needed.
Masks can mistake bright white fur (snow leopard chests and bellies) for
backdrop and cut holes in it. Instead, this takes a backdrop-flattened clip
(whiten.py with NOSNAP=1), eases only the very brightest, smoothest backdrop
tones to pure white, and writes it in the same stacked format the players
use, with the transparency half set fully opaque.

usage: python3 solid.py in_flat.mp4 out_stacked.mp4
"""
import subprocess, sys, json
import numpy as np
from scipy import ndimage as ndi

src, dst = sys.argv[1], sys.argv[2]
info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                  'stream=width,height,r_frame_rate', '-of', 'json', src],
                                 capture_output=True, text=True).stdout)['streams'][0]
W, H, fps = info['width'], info['height'], info['r_frame_rate']
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                     capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H * 2}',
                        '-r', fps, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
                        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', dst], stdin=subprocess.PIPE)
opaque = np.full((H, W, 3), 255, np.uint8)
for f in frames:
    o = f.astype(np.float32)
    lum = o.mean(2)
    # smooth (untextured) areas only: backdrop haze, never fur
    tex = ndi.gaussian_filter(ndi.gaussian_gradient_magnitude(lum, 1.0), 2.0)
    smooth = np.clip((3.0 - tex) / 2.0, 0, 1)
    bright = np.clip((lum - 236.0) / 10.0, 0, 1)
    w = (smooth * bright)[..., None]
    o = o * (1 - w) + 255.0 * w
    enc.stdin.write(np.concatenate([np.clip(o, 0, 255).astype(np.uint8), opaque], 0).tobytes())
enc.stdin.close(); enc.wait()
print('frames', len(frames), '->', dst)
