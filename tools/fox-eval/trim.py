# Cut the empty white space off the bottom of an answer screenshot.
import sys
from PIL import Image, ImageChops

p = sys.argv[1]
im = Image.open(p).convert('RGB')
box = ImageChops.difference(im, Image.new('RGB', im.size, (255, 255, 255))).getbbox()
if box:
    im.crop((0, 0, im.width, min(im.height, box[3] + 24))).save(p)
