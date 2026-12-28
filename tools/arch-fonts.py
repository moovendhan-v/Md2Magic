"""Makes src/lib/architecture/fonts.generated.json: the letters of three fonts as outlines, for the
diagram styles that need them. A picture can't bring a font to Word, but it can bring its shapes.

  pip install fonttools brotli
  npm pack @fontsource/caveat @fontsource/nunito @fontsource/barlow-condensed   (each unpacked into <dir>/<name>)
  python3 tools/arch-fonts.py <dir>

Caveat, Nunito and Barlow Condensed are under the SIL Open Font License 1.1."""
import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.transformPen import TransformPen

FACES = {"hand": ("caveat", 600, 700), "round": ("nunito", 500, 700), "narrow": ("barlow-condensed", 400, 500)}
CHARS = [chr(c) for c in [*range(32, 127), *range(0xA1, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC]]

class Relative(BasePen):
    """Outlines in steps from the last point, so that a letter can stand anywhere."""
    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.out, self.at, self.start = [], (0, 0), (0, 0)
    def _to(self, letter, *points):
        points = [(round(x), round(y)) for x, y in points]
        steps = " ".join(f"{x - self.at[0]} {y - self.at[1]}" for x, y in points)
        self.out.append(letter + steps.replace(" -", "-"))
        self.at = points[-1]
    def _moveTo(self, p): self._to("m", p); self.start = self.at
    def _lineTo(self, p): self._to("l", p)
    def _curveToOne(self, a, b, c): self._to("c", a, b, c)
    def _qCurveToOne(self, a, b): self._to("q", a, b)
    def _closePath(self): self.out.append("z"); self.at = self.start

def face(folder, name, weight):
    font = TTFont(Path(folder) / name / "package/files" / f"{name}-latin-{weight}-normal.woff2")
    glyphs, names, scale = font.getGlyphSet(), font.getBestCmap(), 1000 / font["head"].unitsPerEm
    out = {}
    for ch in CHARS:
        if ord(ch) not in names: continue
        glyph, pen = glyphs[names[ord(ch)]], Relative(glyphs)
        glyph.draw(TransformPen(pen, (scale, 0, 0, scale, 0, 0)))
        out[ch] = [round(glyph.width * scale), "".join(pen.out)]
    return out

made = {key: {"regular": face(sys.argv[1], name, a), "bold": face(sys.argv[1], name, b)} for key, (name, a, b) in FACES.items()}
target = Path(__file__).parent.parent / "src/lib/architecture/fonts.generated.json"
target.write_text(json.dumps(made, ensure_ascii=False, separators=(",", ":")))
print(target, target.stat().st_size, {k: len(v["bold"]) for k, v in made.items()})
