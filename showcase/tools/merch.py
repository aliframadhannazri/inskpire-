"""Turns the merch photos into textures for the 3D collection.

usage: python3 tools/merch.py <folder with candle.png pen.png diary.png mirror.png jacket.png>

The photos live in the team's Drive folder. Each one is flattened to a front-on
view with its lighting evened out, so the 3D lights do the shading instead.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy import ndimage as ni

SRC = Path(sys.argv[1])
OUT = Path(__file__).parent.parent / 'public/tex/shop'
OUT.mkdir(parents=True, exist_ok=True)


def read(name):
    return cv2.imread(str(SRC / f'{name}.png'), cv2.IMREAD_UNCHANGED)


def save(name, img, q=84):
    cv2.imwrite(str(OUT / f'{name}.webp'), np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])


def blur(x, s):
    return cv2.GaussianBlur(x.astype(np.float32), (0, 0), s)


def soft(x, s):
    """A wide blur, worked at an eighth of the size."""
    h, w = x.shape[:2]
    small = cv2.resize(x.astype(np.float32), (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(small, (0, 0), s / 8), (w, h), interpolation=cv2.INTER_CUBIC)


def gold_of(img):
    b, g, r = [img[..., i].astype(np.float32) for i in range(3)]
    return blur(np.clip((g / (r + 12) - 0.54) / 0.12, 0, 1) * np.clip((r - 70) / 40, 0, 1), 0.8)


def even(img, gold, target, s=90):
    """Removes the photo's broad light and shade from the leather, leaving the grain."""
    keep = (ni.minimum_filter(1 - gold, 9))[..., None]
    base = soft(img * keep, s) / np.maximum(soft(np.repeat(keep, 3, 2), s), 0.02)
    out = img * (np.array(target, np.float32) / np.maximum(base, 4))
    return out * (1 - gold[..., None]) + img * gold[..., None]


def packed(gold, rough, gold_rough):
    """three reads roughness from green and metalness from blue."""
    o = np.zeros((*gold.shape, 3), np.float32)
    o[..., 1] = 255 * (rough * (1 - gold) + gold_rough * gold)
    o[..., 0] = 255 * gold  # BGR order, so this is blue
    return o


def tile(patch, size=512):
    """A patch that repeats without a seam."""
    p = patch.astype(np.float32)
    p = p / np.maximum(soft(p, 60), 4) * p.mean((0, 1))
    h, w = p.shape[:2]
    m = min(h, w) // 4
    for axis, n in ((0, h), (1, w)):
        p = np.moveaxis(p, axis, 0)
        t = np.linspace(0, 1, m)[:, None, None]
        p = np.concatenate([p[:m] * t + p[-m:] * (1 - t), p[m:-m]])
        p = np.moveaxis(p, 0, axis)
    return cv2.resize(p, (size, size), interpolation=cv2.INTER_AREA)


LEATHER = (33, 26, 94)

# ---- diary -------------------------------------------------------------------
diary = read('diary')[..., :3]
W, H = 1024, 1600
quad = np.float32([[430, 375], [1466, 267], [1445, 1949], [448, 2111]])
inset = np.float32([[6, 6], [-8, 6], [-8, -8], [6, -8]])
to = np.float32([[0, 0], [W, 0], [W, H], [0, H]])
cover = cv2.warpPerspective(diary, cv2.getPerspectiveTransform(quad + inset, to), (W, H), flags=cv2.INTER_LANCZOS4)
gold = gold_of(cover)
cover = even(cover, gold, LEATHER)
save('diary-front', cover)
save('diary-orm', packed(gold, 0.52, 0.26), 80)
clean = cover[int(H * 0.66):int(H * 0.80), int(W * 0.14):int(W * 0.86)]
leather = tile(clean[:, :clean.shape[0] * 2])
save('leather', leather)
# The back carries the same tooled border around plain leather.
big = np.tile(leather, (4, 3, 1))[:H, :W]
yy, xx = np.mgrid[:H, :W]
edge = np.minimum(np.minimum(xx, W - xx), np.minimum(yy, H - yy))
a = blur((edge > 68).astype(np.float32), 3)[..., None]
save('diary-back', cover * (1 - a) + big * a)

# ---- pen and its box ---------------------------------------------------------
pen = read('pen')[..., :3]
lid = np.float32([[1046, 303], [1444, 328], [1623, 743], [1412, 1980], [1039, 1980], [848, 696]])
LW, LH = 960, 2060
S = LW
shape = np.float32([[0.243, 0], [0.757, 0], [1, 0.522], [0.74, 2.145], [0.26, 2.145], [0, 0.522]]) * S
M, _ = cv2.findHomography(lid, shape)
face = cv2.warpPerspective(pen, M, (LW, LH), flags=cv2.INTER_LANCZOS4)
inside = np.zeros((LH, LW), np.uint8)
cv2.fillPoly(inside, [shape.astype(np.int32)], 1)
inside = ni.binary_erosion(inside, iterations=9)
idx = ni.distance_transform_edt(~inside, return_distances=False, return_indices=True)
face = face[idx[0], idx[1]]
gold = gold_of(face)
face = even(face, gold, (34, 24, 78))
save('box-lid', cv2.resize(face, (720, 1545), interpolation=cv2.INTER_AREA))
save('box-orm', cv2.resize(packed(gold, 0.55, 0.28), (720, 1545), interpolation=cv2.INTER_AREA), 80)
save('fleece', tile(pen[760:960, 610:770], 256) * 1.06, 80)
save('nib', cv2.resize(pen[1564:1816, 460:568], (216, 504), interpolation=cv2.INTER_CUBIC), 90)
band = pen[916:984, 432:576]
save('band', cv2.resize(band, (288, 136), interpolation=cv2.INTER_CUBIC), 90)

# ---- candle label ------------------------------------------------------------
candle = read('candle')[..., :3]
LW, LH = 1024, 800
ang = np.radians(np.linspace(-39.4, 45.2, LW))
t = np.linspace(0, 1, LH)[:, None]
mx = np.repeat((958.6 + 428 * np.sin(ang))[None], LH, 0)
rise = 1 - np.cos(ang)
my = (1026 - 90 * rise) * (1 - t) + (1479 - 106 * rise) * t
label = cv2.remap(candle, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LANCZOS4).astype(np.float32)
paper = np.percentile(cv2.resize(label, (256, 200)), 78, axis=(0, 1))
ink = blur(np.clip(((label / np.maximum(ni.percentile_filter(cv2.resize(label.mean(2), (128, 100)), 85, 21).repeat(8, 0).repeat(8, 1), 1)[..., None]).mean(2) < 0.86), 0, 1), 2)
base = soft(label * (1 - ink[..., None]), 50) / np.maximum(soft(np.repeat(1 - ink[..., None], 3, 2), 50), 0.05)
label = label / base * np.array((186, 208, 222), np.float32)
# The photographed label sets its two lines off centre; bring both onto the moth's axis.
for y0, y1, dx in ((0.15, 0.41, 78), (0.62, 0.82, -30)):
    rows = slice(int(LH * y0), int(LH * y1))
    label[rows, 72:952] = np.roll(label[rows, 72:952], dx, 1)
save('label', label, 88)

# ---- jacket ------------------------------------------------------------------
# The left half of the outline, traced on the photo and mirrored on the zip.
AXIS = 496
HALF = [(496, 747), (440, 748), (390, 752), (352, 762), (336, 775), (328, 795), (322, 815), (312, 845), (297, 865), (300, 874),
        (244, 894), (200, 921), (176, 944), (162, 974), (150, 1012), (138, 1059), (121, 1132), (109, 1200), (98, 1282), (88, 1376),
        (81, 1482), (76, 1571), (77, 1624), (75, 1665), (76, 1712), (85, 1725), (93, 1738), (92, 1806), (138, 1811), (185, 1807),
        (188, 1747), (200, 1724), (202, 1712), (209, 1647), (224, 1571), (241, 1512), (237, 1582), (236, 1659), (247, 1671),
        (246, 1747), (262, 1762), (315, 1772), (403, 1775), (496, 1776)]
SLEEVE = [(196, 905), (226, 1010), (240, 1150), (243, 1300), (241, 1512), (224, 1571), (212, 1830), (40, 1830), (40, 900)]
OPENING = [(347, 768), (440, 754), (552, 754), (645, 768), (651, 800), (620, 835), (560, 890), (505, 925), (487, 925), (430, 890), (372, 835), (341, 800)]
HANGER = [(388, 822), (398, 806), (440, 760), (462, 738), (496, 718), (530, 738), (556, 760), (590, 800), (602, 822), (590, 848), (560, 822), (497, 796), (440, 820), (400, 848)]
X0, X1, Y0, Y1 = AXIS - 446, AXIS + 446, 722, 1836
JW, JH = X1 - X0, Y1 - Y0


def poly(points, s=2.0, mirror=False):
    m = np.zeros((JH * 2, JW * 2), np.uint8)
    pts = np.array(points, np.float32)
    for p in [pts] + ([np.stack([2 * AXIS - pts[:, 0], pts[:, 1]], 1)] if mirror else []):
        cv2.fillPoly(m, [((p - (X0, Y0)) * 2).round().astype(np.int32)], 255)
    return cv2.GaussianBlur(cv2.resize(m, (JW, JH), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), s)


def dome(m, r):
    """Height of a rounded solid with this outline: 0 at the edge, 1 once r pixels in."""
    d = np.minimum(ni.distance_transform_edt(m), r) / r
    return np.sqrt(np.maximum(0, 1 - (1 - d) ** 2)).astype(np.float32)


def edge_of(m):
    """Signed distance to an outline, positive inside, as 0 to 1 over 24 pixels either way."""
    d = ni.distance_transform_edt(m) - ni.distance_transform_edt(~m)
    return blur(np.clip(d / 48 + 0.5, 0, 1), 1.5)


def grow(img, m, n):
    """Carries the colours inside a mask outwards, so its edge never shows the backdrop."""
    ix = ni.distance_transform_edt(~ni.binary_erosion(m, iterations=n), return_distances=False, return_indices=True)
    return img[ix[0], ix[1]]


jacket = read('jacket')[..., :3]
outline = np.maximum(poly(HALF, 2.4, True), 0)
solid = outline > 0.5
sleeves = poly(SLEEVE, 1, True) > 0.5
front = jacket[Y0:Y1, X0:X1].astype(np.float32)
# Take the hanger out: each row of the hood lining is carried across from either side.
gone = poly(HANGER, 1) > 0.02
rng = np.random.default_rng(4)
for y in np.where(gone.any(1))[0]:
    xs = np.where(gone[y])[0]
    a, b = xs[0], xs[-1]
    left, right = front[y, a - 14:a - 4].mean(0), front[y, b + 5:b + 15].mean(0)
    t = np.linspace(0, 1, b - a + 1)[:, None]
    row = left * (1 - t) + right * t
    hole = gone[y, a:b + 1]
    front[y, a:b + 1][hole] = row[hole]
seam = blur(gone.astype(np.float32), 4)[..., None]
front = front * (1 - seam) + blur(front, 7) * seam + (rng.normal(0, 2.2, front.shape[:2])[..., None] * seam)
front = grow(front, solid, 5)

k = 1.022
M = np.float32([[1 / k, 0, 1242 - (AXIS - X0) / k], [0, 1 / k, 747 - (747 - Y0) / k]])
back = cv2.warpAffine(jacket, M, (JW, JH), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP).astype(np.float32)
# The photo hides one sleeve behind the front view, so it is mirrored from the other.
side = np.clip((AXIS - X0 - 258 - np.mgrid[:JH, :JW][1]) / 14 + 0.5, 0, 1)[..., None]
back = back * (1 - side) + back[:, ::-1] * side
cloth = solid & (back[..., 0] - back[..., 1] > 1) & (back[..., 2] > 26)
cloth = ni.binary_fill_holes(ni.binary_closing(cloth, iterations=14)) & ni.binary_erosion(solid, iterations=3)
back = grow(back, cloth, 3)

size = (900, round(900 * JH / JW))
fit = lambda x: cv2.resize(x.astype(np.float32), size, interpolation=cv2.INTER_AREA)
for name, img in (('front', front), ('back', back)):
    g = gold_of(img) * (img[..., 1] > 62)
    save(f'jacket-{name}', fit(np.clip(img * 1.12, 0, 255)), 86)
    save(f'jacket-{name}-orm', fit(packed(g, 0.93, 0.4)), 78)
# The hem hangs open rather than closing to a point, so the body is measured as if it carried on.
torso = np.pad(solid & ~sleeves, ((0, 260), (0, 0)))
torso[1650 - Y0:] = torso[1700 - Y0]
body = dome(torso, 210)[:JH] * solid
arms = dome(solid & sleeves, 56) * 0.52
height = np.maximum(blur(np.maximum(body, arms), 7), 0) * np.clip(ni.distance_transform_edt(solid) / 12, 0, 1) ** 0.5
opening = poly(OPENING, 7)
rim = edge_of(solid)
h2 = np.dstack([rim, height * (1 - 0.8 * opening), outline])
save('jacket-front-shape', fit(h2 * 255), 92)
save('jacket-back-shape', fit(np.dstack([rim, height, outline]) * 255), 92)

# ---- mirror ------------------------------------------------------------------
mirror = read('mirror')
alpha = mirror[..., 3] > 128
photo = mirror[..., :3]
alpha = ni.binary_opening(alpha, iterations=2)
lb, n = ni.label(alpha)
alpha = lb == 1 + np.argmax(ni.sum(alpha, lb, range(1, n + 1)))
hsv = cv2.cvtColor(photo, cv2.COLOR_BGR2HSV).astype(int)
yy, xx = np.mgrid[:photo.shape[0], :photo.shape[1]]
rr = np.sqrt(((xx - 865) / 388) ** 2 + ((yy - 799) / 531) ** 2)
glass = (rr < 1.02) & (hsv[..., 1] < 44) & (hsv[..., 2] > 105)
glass = ni.binary_opening(glass, iterations=3)
frame = alpha & ~glass
frame = ni.binary_opening(frame, iterations=2)
lb, n = ni.label(frame)
frame = lb == 1 + np.argmax(ni.sum(frame, lb, range(1, n + 1)))
lb, n = ni.label(~frame)
sizes = np.bincount(lb.ravel())
frame |= (sizes[lb] < 260) & ~frame
edge = blur(frame.astype(np.float32), 2.2)
frame = ni.binary_erosion(edge > 0.5, iterations=2)
box = (slice(100, 2222), slice(344, 1386))
size = (820, round(820 * 2122 / 1042))
colour = grow(photo, frame, 4)
save('mirror', fit(colour[box]), 86)
tall = dome(frame, 24)
save('mirror-shape', fit(np.dstack([edge_of(frame), blur(tall, 2.5) * frame, blur(frame.astype(np.float32), 1.6)])[box] * 255), 92)
