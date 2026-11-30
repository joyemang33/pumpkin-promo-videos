"""Tile PNGs into one sheet, 3 across at 640 px each: sheet.py out.png a.png b.png ..."""
import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB').resize((640, 360)) for f in files]
cols = 3; rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * 640 + (cols - 1) * 8, rows * 360 + (rows - 1) * 8), (120, 120, 120))
for i, im in enumerate(ims): S.paste(im, ((i % cols) * 648, (i // cols) * 368))
S.save(out)
