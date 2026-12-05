"""python3 tools/thumb_sheet.py [ep ep ...]   -> out/thumbs/_sheet.jpg

Every thumbnail in out/thumbs/ (or the ones named) at the size a phone feed shows it, to judge whether it still reads:
  top half   on YouTube's white background: the full 9:16 picture, 190 px wide (a Shorts shelf tile)
  bottom half on YouTube's dark background: the centre 4:5 crop that some surfaces show, 190 px wide
Read it with the image viewer at 100%. If the words or his face don't read here, they don't read in the feed."""
import os, sys, glob
from PIL import Image, ImageDraw, ImageFont
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
d = f'{root}/out/thumbs'
eps = sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(f'{d}/*.jpg') if not os.path.basename(f).startswith('_'))
W, H, H45, PAD, LAB, COLS = 190, 338, 238, 14, 26, 9
rows = (len(eps) + COLS - 1) // COLS
top_h = rows * (H + LAB + PAD) + PAD + 40
bot_h = rows * (H45 + LAB + PAD) + PAD + 40
sheet = Image.new('RGB', (COLS * (W + PAD) + PAD, top_h + bot_h), '#ffffff')
dr = ImageDraw.Draw(sheet)
dr.rectangle([0, top_h, sheet.width, sheet.height], fill='#0f0f0f')
try: font = ImageFont.truetype(f'{root}/public/fonts/Poppins-Medium.ttf', 15); big = ImageFont.truetype(f'{root}/public/fonts/Poppins-Bold.ttf', 22)
except Exception: font = big = ImageFont.load_default()
dr.text((PAD, 8), 'feed size, white theme, full 9:16', fill='#0f0f0f', font=big)
dr.text((PAD, top_h + 8), 'feed size, dark theme, centre 4:5 crop', fill='#f1f1f1', font=big)
for i, ep in enumerate(eps):
    im = Image.open(f'{d}/{ep}.jpg').convert('RGB')
    c, r = i % COLS, i // COLS
    x = PAD + c * (W + PAD)
    y = 40 + PAD + r * (H + LAB + PAD)
    t = im.resize((W, H), Image.LANCZOS)
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, W - 1, H - 1], 12, fill=255)
    sheet.paste(t, (x, y), mask)
    dr.text((x, y + H + 4), ep[:24], fill='#0f0f0f', font=font)
    crop = im.crop((0, 285, 1080, 1635)).resize((W, H45), Image.LANCZOS)
    y2 = top_h + 40 + PAD + r * (H45 + LAB + PAD)
    mask2 = Image.new('L', (W, H45), 0); ImageDraw.Draw(mask2).rounded_rectangle([0, 0, W - 1, H45 - 1], 12, fill=255)
    sheet.paste(crop, (x, y2), mask2)
    dr.text((x, y2 + H45 + 4), ep[:24], fill='#f1f1f1', font=font)
sheet.save(f'{d}/_sheet.jpg', quality=90)
print(f'{d}/_sheet.jpg', sheet.size, len(eps), 'thumbnails')
