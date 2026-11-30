"""Inline head.html into each video page (the pages share it), so a page opens as one file."""
from pathlib import Path
D = Path(__file__).resolve().parent
head = (D / 'head.html').read_text()
for name in ['video1', 'video2']:
    src = D / f'{name}.html'
    if src.exists():
        (D / f'{name}.page.html').write_text(src.read_text().replace('<!--#include head-->', head))
