"""裁标题字体（SIL OFL 1.1）。需要 fonttools + brotli：
    python scripts/fonts.py <NotoSansSC.ttf> <NotoSansTC.ttf> <PlusJakartaSans.ttf>
要哪些字，由 scripts/title-chars.mjs --write 写在 src/assets/fonts/ 的 txt 里。
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = 'src/assets/fonts/'

def cut(source, text, axes, out):
    font = TTFont(source)
    options = subset.Options()
    options.layout_features = ['kern', 'liga', 'palt', 'halt', 'tnum']
    options.name_IDs = [0, 1, 2, 13, 14]
    options.notdef_outline = True
    tool = subset.Subsetter(options)
    tool.populate(text=text)
    tool.subset(font)
    if 'fvar' in font and axes:
        font = instancer.instantiateVariableFont(font, axes)
    font.flavor = 'woff2'
    font.save(OUT + out)

def chars(name):
    return open(OUT + name + '.txt', encoding='utf8').read().strip('\n') + ' '

simplified, traditional, latin = sys.argv[1:4]
cut(simplified, chars('display-700'), {'wght': 700}, 'display-700.woff2')
cut(traditional, chars('display-tc-700'), {'wght': 700}, 'display-tc-700.woff2')
cut(latin, chars('latin-700'), {'wght': 700}, 'latin-700.woff2')
cut(latin, 'FYMS', {'wght': 800}, 'word-800.woff2')
print('ok')
