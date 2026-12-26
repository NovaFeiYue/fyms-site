"""裁标题字体（SIL OFL 1.1）。需要 fonttools + brotli：
    python scripts/fonts.py <NotoSansSC.ttf> <PlusJakartaSans.ttf>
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

chars = open(OUT + 'display-700.txt', encoding='utf8').read().strip() + ' '
latin = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.:-+/%×—…()[] '

cut(sys.argv[1], chars, {'wght': 700}, 'display-700.woff2')
cut(sys.argv[2], latin, {'wght': 700}, 'latin-700.woff2')
cut(sys.argv[2], 'FYMS', {'wght': 800}, 'word-800.woff2')
print('Subset fonts generated successfully.')
