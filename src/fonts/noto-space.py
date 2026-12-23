"""Makes noto-space-400.woff2 and noto-space-600.woff2: Noto Sans Sinhala with nothing in it but a narrower space.

The space of the font is half an em, twice as wide as usual, so the words of a line fall apart.
noto-space.css puts this one in its place, everywhere the font is used.

  pip install fonttools brotli
  python3 src/fonts/noto-space.py
"""
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

WIDTH = 0.28
for weight in (400, 600):
    font = TTFont(f"node_modules/@fontsource/noto-sans-sinhala/files/noto-sans-sinhala-latin-{weight}-normal.woff2")
    # Browsers refuse a font without a single drawn glyph, so the box for missing letters stays in.
    options = Options(layout_features=[], hinting=False, notdef_outline=True)
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=[0x20, 0xA0])
    subsetter.subset(font)
    for glyph in {font.getBestCmap()[code] for code in (0x20, 0xA0)}:
        font["hmtx"][glyph] = (round(WIDTH * font["head"].unitsPerEm), 0)
    font.flavor = "woff2"
    font.save(f"src/fonts/noto-space-{weight}.woff2")
