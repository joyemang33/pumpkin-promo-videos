"""Write the frames of a page at the given times as PNGs: still.py video1 12.5 17.0 ..."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
D = Path(__file__).resolve().parent
name, times = sys.argv[1], [float(x) for x in sys.argv[2:]]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((D / f'{name}.page.html').as_uri()); pg.wait_for_timeout(600)
    for t in times:
        pg.evaluate(f'render({t})')
        pg.screenshot(path=str(D / 'frames' / f'{name}-{t:06.2f}.png'))
    print('errors', errs)
    b.close()
