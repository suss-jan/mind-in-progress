"""Subset the installed DejaVu Serif outlines for the one sculptural greeting."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
font=TTFont('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf');glyphs=font.getGlyphSet();cmap=font.getBestCmap();scale=1000/font['head'].unitsPerEm
class ThreePen(BasePen):
 def __init__(self): super().__init__(glyphs);self.commands=[];self.start=None
 def coords(self,p): return ' '.join(str(round(v*scale,2)) for v in p)
 def _moveTo(self,p): self.start=p;self.commands.extend(['m',self.coords(p)])
 def _lineTo(self,p): self.commands.extend(['l',self.coords(p)])
 def _curveToOne(self,p1,p2,p3): self.commands.extend(['b',self.coords(p3),self.coords(p1),self.coords(p2)])
 def _qCurveToOne(self,p1,p2): self.commands.extend(['q',self.coords(p2),self.coords(p1)])
 def _closePath(self): self._lineTo(self.start)
 def _endPath(self): pass
out={}
for char in sorted(set('Hi, shall we have a chat?')):
 name=cmap[ord(char)];pen=ThreePen();glyphs[name].draw(pen)
 out[char]={'ha':round(glyphs[name].width*scale,2),'o':' '.join(pen.commands)}
data={'glyphs':out,'familyName':'DejaVu Serif (greeting subset)','resolution':1000,'boundingBox':{'yMin':-240,'yMax':940},'underlineThickness':65,'ascender':940,'descender':-240}
license=Path('dist/spatial/fonts/LICENSE.txt').read_text()
Path('dist/spatial/fonts/greeting.js').write_text('/*! '+license.replace('*/','* /')+' */\nexport default '+json.dumps(data,separators=(',',':'))+';\n')
