"""Le générique du film, sur fond transparent, avec les lettres de la maison.   python titre.py <sortie.png> [nom]   ; le dernier mot du nom va sur sa propre ligne, en grand   (fontTools et brotli requis)"""
import io, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H = 1080, 1350; HERE = Path(__file__).resolve().parents[2] / 'public/police'; NAME = (sys.argv[2] if len(sys.argv) > 2 else 'One more table?')
def font(size, weight):
    f = TTFont(HERE / f'salon-{weight}.woff2'); f.flavor = None; b = io.BytesIO(); f.save(b); b.seek(0)
    return ImageFont.truetype(b, size)
im = Image.new('RGBA', (W, H)); shade = Image.new('L', (1, H))
for y in range(H): shade.putpixel((0, y), int(240 * min(1, max(0, (y - (720 if ' ' in NAME else 800)) / 330)) ** 1.4))
im.paste((8, 8, 10, 255), (0, 0), shade.resize((W, H)))
def line(y, text, f, fill):
    s = Image.new('RGBA', (W, H)); ImageDraw.Draw(s).text((W / 2, y), text, font=f, fill=(0, 0, 0, 230), anchor='mm'); im.alpha_composite(s.filter(ImageFilter.GaussianBlur(10)))
    ImageDraw.Draw(im).text((W / 2, y), text, font=f, fill=fill, anchor='mm')
first, _, last = NAME.rpartition(' ')
size = 190
while font(size, 700).getlength(last) > 700: size -= 4
if first: line(960, first, font(120, 700), (255, 247, 230, 255))
line(1095 if first else 1080, last, font(size, 700), (255, 154, 54, 255))
line(1215 if first else 1200, '26 pinball tables, one inside the other', font(45, 500), (255, 247, 230, 255))
line(1285 if first else 1278, 'drschizzo.github.io/flipper', font(34, 500), (200, 193, 178, 255))
im.save(sys.argv[1])
