"""La seule phrase du film, sur fond transparent.   python titre.py <sortie.png>"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H = 1080, 1350; F = '/System/Library/Fonts/Avenir Next.ttc'
def font(size, name):
    for i in range(14):
        f = ImageFont.truetype(F, size, index=i)
        if f.getname()[1] == name: return f
    return ImageFont.truetype(F, size)
im = Image.new('RGBA', (W, H)); shade = Image.new('L', (1, H))
for y in range(H): shade.putpixel((0, y), int(235 * min(1, max(0, (y - 850) / 330)) ** 1.4))
im.paste((8, 8, 10, 255), (0, 0), shade.resize((W, H)))
def line(y, text, f, fill):
    s = Image.new('RGBA', (W, H)); ImageDraw.Draw(s).text((W / 2, y), text, font=f, fill=(0, 0, 0, 230), anchor='mm'); im.alpha_composite(s.filter(ImageFilter.GaussianBlur(10)))
    ImageDraw.Draw(im).text((W / 2, y), text, font=f, fill=fill, anchor='mm')
line(1098, '26 pinball tables.', font(82, 'Demi Bold'), (255, 247, 230, 255))
line(1192, 'One browser tab.', font(82, 'Demi Bold'), (255, 154, 54, 255))
line(1284, 'drschizzo.github.io/flipper', font(36, 'Medium'), (230, 223, 207, 255))
im.save(sys.argv[1])
