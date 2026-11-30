"""Render a page's frames from a to b seconds at 30 fps into a WebM (VP9; the H.264 cut for X is encoded elsewhere, as this ffmpeg has no software H.264 encoder), and write its cue
sheet: render.py video1 12 18 out/name.mp4"""
import json, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
D = Path(__file__).resolve().parent
name, a, b, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), D / sys.argv[4]
FPS = int(sys.argv[5]) if len(sys.argv) > 5 else 30
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-i', '-',
                       '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '28', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-pix_fmt', 'yuv420p', str(out)],
                      stdin=subprocess.PIPE)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--no-sandbox'])
    pg = br.new_page(viewport={'width': 1920, 'height': 1080})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((D / f'{name}.page.html').as_uri()); pg.wait_for_timeout(600)
    n = round((b - a) * FPS)
    for i in range(n):
        pg.evaluate(f'render({a + i / FPS})')
        ff.stdin.write(pg.screenshot(type='png'))
    cues = pg.evaluate('CUES')
    br.close()
ff.stdin.close(); ff.wait()
(out.with_suffix('.cues.json')).write_text(json.dumps([c for c in cues if a <= c['at'] < b], indent=1))
print(out.name, n, 'frames', 'errors', errs)
