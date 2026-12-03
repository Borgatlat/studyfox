"""Draws tools/mock-samples.json as worksheet photos for tools/check-mock-exams.mjs. Needs Pillow. 5 are poor photos on purpose.
Usage: python tools/mock-sample-pages.py OUT_FOLDER"""
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
font = lambda size: ImageFont.load_default(size)
POOR = {'03', '09', '14', '22', '26'}

for s in json.load(open(os.path.join(here, 'mock-samples.json'), encoding='utf8')):
    im = Image.new('RGB', (1275, 1650), '#fbfaf6')
    d = ImageDraw.Draw(im)
    d.text((100, 90), s['title'], fill='#111', font=font(38))
    y = 200
    for q in s['q']:
        for line in textwrap.wrap(q, 62):
            d.text((100, y), line, fill='#222', font=font(32))
            y += 48
        y += 90
    if s['id'] in POOR:
        im = im.rotate(4, expand=True, fillcolor='#6b6257').filter(ImageFilter.GaussianBlur(1.6))
        im = ImageEnhance.Brightness(im).enhance(0.62)
    im.save(os.path.join(out, s['id'] + '.jpg'), quality=80)
print('Saved pages to', out)
