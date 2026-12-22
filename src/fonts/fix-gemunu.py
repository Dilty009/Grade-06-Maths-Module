"""Makes gemunu-libre-sinhala-700.woff2 from the file in @fontsource/gemunu-libre.

Version 1.100 of the font draws ෝ as ො: the ligature of the vowel sign and the mark above it
points to the sign without the mark. This lets it point to the glyph that has the mark.

  pip install fonttools brotli
  python3 src/fonts/fix-gemunu.py node_modules/@fontsource/gemunu-libre/files/gemunu-libre-sinhala-700-normal.woff2 src/fonts/gemunu-libre-sinhala-700.woff2
"""
import sys

from fontTools.ttLib import TTFont

source, target = sys.argv[1:]
font = TTFont(source)
fixed = 0
for lookup in font["GSUB"].table.LookupList.Lookup:
    for table in lookup.SubTable:
        for ligature in getattr(table, "ligatures", {}).get("sinMatraAa", []):
            if ligature.Component == ["sinVirama"] and ligature.LigGlyph == "sinMatraAa":
                ligature.LigGlyph = "sinMatraAa.virama"
                fixed += 1
assert fixed == 1, "The font has changed. Check whether it still needs this."
font.flavor = "woff2"
font.save(target)
