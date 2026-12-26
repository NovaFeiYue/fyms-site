"""裁标题字体。要 pip install fonttools brotli，字体源文件从 Google Fonts 下载。
    python scripts/fonts.py <NotoSerifSC.ttf> <Inter.ttf>"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
OUT = 'src/assets/fonts/'
def cut(source, text, axes, out):
    font = TTFont(source)
    options = subset.Options()
    options.layout_features = ['kern', 'liga', 'palt', 'halt']
    options.name_IDs = [0, 1, 2, 13, 14]
    options.notdef_outline = True
    tool = subset.Subsetter(options)
    tool.populate(text=text)
    tool.subset(font)
    font = instancer.instantiateVariableFont(font, axes)
    font.flavor = 'woff2'
    font.save(OUT + out)
cut(sys.argv[1], open(OUT + 'song-700.txt', encoding='utf8').read().strip() + ' ', {'wght': 700}, 'song-700.woff2')
cut(sys.argv[2], 'FYMS', {'wght': 800, 'opsz': 20}, 'word-800.woff2')
