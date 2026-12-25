"""Cuts the shadow puppets for the backdrop and saves them as distance fields.

usage: python3 tools/shadows.py

Everything is drawn here: a gunungan (the tree of life), a prince and a dancer.
The leather is filled with scrollwork by packing circles into each shape and
coiling one tendril inside every circle, which is how the real pieces read when
the lamp is behind them.
"""
import math
from pathlib import Path

import cv2
import numpy as np
from scipy import ndimage as ni

OUT = Path(__file__).parent.parent / 'public/tex/shadow'
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1536, 2048
# Blue, green, red.
CRIMSON = (28, 28, 185)
BURGUNDY = (14, 4, 74)
WHITE = (235, 242, 245)
SH = 4  # fixed-point bits, for smooth edges


def curve(points, closed=True, n=24):
    """Catmull-Rom through the points. A point given twice stays a sharp corner."""
    p = np.array(points, np.float64)
    out = []
    count = len(p)
    for i in range(count if closed else count - 1):
        a, b, c, d = (p[(i + k) % count] if closed else p[min(max(i + k, 0), count - 1)] for k in (-1, 0, 1, 2))
        if np.allclose(b, c):
            continue
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.concatenate(out + ([] if closed else [p[-1:]]))


def fill(img, pts, v=255):
    cv2.fillPoly(img, [np.round(np.asarray(pts) * (1 << SH)).astype(np.int32)], v, cv2.LINE_AA, SH)


def brush(img, pts, w0, w1, v=255):
    """A stroke that tapers from w0 to w1."""
    pts = np.asarray(pts, np.float64)
    d = np.gradient(pts, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-9)
    w = np.linspace(w0, w1, len(pts))[:, None] / 2
    fill(img, np.concatenate([pts + n * w, (pts - n * w)[::-1]]), v)
    dot(img, pts[0], w0 / 2, v)
    dot(img, pts[-1], w1 / 2, v)


def dot(img, c, r, v=255):
    cv2.circle(img, tuple(int(round(a * (1 << SH))) for a in c), int(max(r, 0.6) * (1 << SH)), v, -1, cv2.LINE_AA, SH)


def leaf(img, at, angle, length, width, v=255):
    t = np.linspace(0, 1, 14)
    side = np.sin(t * math.pi) ** 0.8 * (1 - t * 0.45) * width / 2
    along = np.stack([t * length, side + np.sin(t * 3) * width * 0.16], 1)
    back = np.stack([t * length, -side + np.sin(t * 3) * width * 0.16], 1)[::-1]
    p = np.concatenate([along, back])
    c, s = math.cos(angle), math.sin(angle)
    fill(img, p @ np.array([[c, s], [-s, c]]) + np.array(at), v)


def tendril(img, c, r, turn, phase, v):
    """One coil with leaves springing from its back."""
    t = np.linspace(0, 1, 70)
    a = phase + turn * t * 2.1 * math.pi
    q = r * (0.98 - 0.76 * t**0.85)
    pts = np.stack([c[0] + np.cos(a) * q, c[1] + np.sin(a) * q], 1)
    brush(img, pts, r * 0.2, r * 0.1, v)
    dot(img, pts[-1], r * 0.15, v)
    for k in (0.1, 0.24, 0.4, 0.58):
        i = int(k * 69)
        leaf(img, pts[i], a[i] + math.pi + turn * 0.75, r * (0.42 - 0.2 * k), r * 0.22, v)


def scrolls(img, region, big, small, v, seed=0, gap=3):
    """Packs coils into a region, largest first."""
    free = cv2.resize((region > 128).astype(np.uint8), (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    turn = 1
    for i in range(260):
        d = cv2.distanceTransform(free, cv2.DIST_L2, 5)
        r = d.max()
        if r * 4 < small:
            break
        r = min(r, big / 4)
        ys, xs = np.where(d >= r - 0.01)
        k = (i * 7919 + seed) % len(ys)
        # Hug what is already there rather than floating free.
        k = np.argmin(d[ys, xs] + 0.002 * np.abs(np.arange(len(ys)) - k))
        c = (float(xs[k]) * 4 + 2, float(ys[k]) * 4 + 2)
        cv2.circle(free, (int(xs[k]), int(ys[k])), int(math.ceil(r)), 0, -1)
        tendril(img, c, r * 4 - gap, turn, i * 2.4 + seed, v)
        turn = -turn


def blank():
    return np.zeros((H, W), np.uint8)


def inset(mask, n):
    return ((ni.distance_transform_edt(mask > 128) > n) * 255).astype(np.uint8)


def mirror(img):
    half = img[:, : W // 2]
    return np.concatenate([half, half[:, ::-1]], 1)


# ---- gunungan ----------------------------------------------------------------
def gunungan():
    cx = W / 2
    side = [(0, 60), (0, 60), (40, 200), (128, 360), (270, 560), (420, 800), (520, 1060), (560, 1290), (530, 1500), (440, 1650), (330, 1720), (300, 1720)]
    left = curve([(cx - x, y) for x, y in side], closed=False)
    body = np.concatenate([left, [(cx - 300, 1750), (cx, 1750)], [(cx, 60)]])
    img, outer = blank(), blank()
    fill(outer, body)
    outer = mirror(outer)
    # Flames along the rim.
    d = np.gradient(left, axis=0)
    step = 0.0
    for i in range(1, len(left) - 26):
        step += np.linalg.norm(left[i] - left[i - 1])
        if step > 62:
            step = 0
            a = math.atan2(d[i][1], d[i][0])
            leaf(img, left[i] + np.array([6, 4]), a + 2.35, 74, 40)
    img = np.maximum(img, outer)
    # A solid rim, a thin cut line, then the open field.
    img[inset(outer, 20) > 0] = 0
    img = np.maximum(img, inset(outer, 27))
    field = inset(outer, 46)
    img[field > 0] = 0
    keep = field.copy()

    # The tree, its gate and steps stay solid.
    solid = blank()
    trunk = curve([(cx - 74, 1290), (cx - 40, 1180), (cx - 30, 980), (cx - 22, 760), (cx - 12, 500), (cx, 300), (cx, 300), (cx + 40, 300), (cx + 40, 1290)])
    fill(solid, trunk)
    for y, x1, y1, w in ((1120, 330, 800, 34), (960, 250, 640, 28), (800, 170, 500, 22), (640, 96, 400, 16)):
        brush(solid, curve([(cx, y + 60), (cx - x1 * 0.35, y - 20), (cx - x1 * 0.8, y1 + 150), (cx - x1, y1 + 20), (cx - x1 * 0.78, y1 - 20)], closed=False), w, w * 0.3)
        for k in range(5):
            leaf(solid, (cx - x1 * (0.3 + 0.15 * k), y - 20 - (y - y1 - 130) * (0.22 * k)), -2.2 + 0.5 * (k % 2) * 2, 58, 30)
    for i, (hw, y) in enumerate(((210, 1330), (166, 1270), (120, 1216))):
        fill(solid, curve([(cx - hw - 34, y + 14), (cx - hw - 34, y + 14), (cx - hw * 0.8, y - 18), (cx - hw * 0.6, y - 46), (cx - hw * 0.6, y - 46), (cx + 9, y - 46), (cx + 9, y - 46), (cx + 9, y + 26), (cx + 9, y + 26)]))
        leaf(solid, (cx - hw - 24, y + 8), -2.4, 60, 26)
    fill(solid, [(cx - 188, 1350), (cx + 9, 1350), (cx + 9, 1610), (cx - 188, 1610)])
    for i in range(4):
        fill(solid, [(cx - 210 - i * 18, 1612 + i * 26), (cx + 9, 1612 + i * 26), (cx + 9, 1632 + i * 26), (cx - 210 - i * 18, 1632 + i * 26)])
    # A bird on either side of the tree.
    bx, by = cx - 330, 1130
    bird = curve([(bx + 128, by - 72), (bx + 128, by - 72), (bx + 92, by - 100), (bx + 60, by - 84), (bx + 46, by - 40), (bx - 30, by - 10), (bx - 120, by + 66), (bx - 150, by + 150), (bx - 150, by + 150), (bx - 70, by + 84), (bx + 20, by + 62), (bx + 76, by + 20), (bx + 88, by - 40)])
    fill(solid, bird)
    leaf(solid, (bx + 62, by - 92), -2.0, 56, 20)
    leaf(solid, (bx + 70, by - 96), -1.5, 50, 18)
    solid = mirror(solid)
    solid[keep == 0] = 0
    room = keep.copy()
    room[ni.binary_dilation(solid > 40, iterations=10)] = 0
    half = room.copy()
    half[:, W // 2 :] = 0
    work = blank()
    scrolls(work, half, 78, 13, 255, 3, 2)
    img = np.maximum(img, np.maximum(solid, mirror(work)))
    # Cuts inside the solid parts.
    cut = blank()
    for hw, y in ((210, 1330), (166, 1270), (120, 1216)):
        for k in range(int(hw / 26)):
            dot(cut, (cx - 14 - k * 26, y + 2), 6.5)
    fill(cut, curve([(cx - 66, 1600), (cx - 66, 1600), (cx - 66, 1470), (cx - 40, 1420), (cx, 1392), (cx, 1392), (cx + 6, 1600), (cx + 6, 1600)]))
    for y in range(1380, 1600, 34):
        for x in (90, 122, 154):
            leaf(cut, (cx - x, y + 24), -math.pi / 2, 28, 15)
    dot(cut, (bx + 96, by - 74), 6)
    for k in range(6):
        leaf(cut, (bx + 40 - k * 27, by + 4 + k * 15), 2.5, 30, 12)
    for y in range(420, 1170, 34):
        dot(cut, (cx, y), 2.5 + (y - 420) / 170)
    img[mirror(cut) > 128] = 0
    fill(img, [(cx - 11, 1740), (cx + 11, 1740), (cx + 6, H), (cx - 6, H)])
    return img


# ---- figures -----------------------------------------------------------------
def figure(kind):
    """A figure in profile, facing right, standing on a dragon boat."""
    prince = kind == 'prince'
    img = blank()
    ornate = blank()  # parts to be filled with cut scrollwork

    # Dragon boat.
    hull = curve([(300, 1660), (300, 1660), (330, 1760), (460, 1832), (760, 1850), (1040, 1826), (1160, 1740), (1196, 1630), (1160, 1560), (1210, 1530), (1262, 1580), (1330, 1600), (1330, 1600), (1290, 1640), (1262, 1760), (1140, 1900), (780, 1950), (420, 1916), (270, 1800), (246, 1690), (200, 1610), (200, 1610)])
    fill(img, hull)
    fill(ornate, hull)
    for k in range(9):
        leaf(img, (420 + k * 84, 1836 + 14 * math.sin(k * 0.8)), -1.9, 50, 26)
    leaf(img, (1190, 1550), -2.2, 120, 40)
    leaf(img, (1214, 1536), -1.7, 96, 32)

    # Skirt or trousers, wide and flared.
    if prince:
        cloth = curve([(642, 1170), (642, 1170), (820, 1160), (820, 1160), (872, 1290), (1010, 1500), (1074, 1690), (1100, 1800), (1100, 1800), (1000, 1800), (1000, 1800), (930, 1640), (800, 1450), (752, 1400), (700, 1500), (620, 1680), (596, 1810), (596, 1810), (470, 1806), (470, 1806), (510, 1610), (580, 1380)])
    else:
        cloth = curve([(650, 1170), (650, 1170), (810, 1160), (810, 1160), (850, 1330), (910, 1600), (1000, 1800), (1000, 1800), (560, 1810), (560, 1810), (470, 1790), (560, 1640), (610, 1400)])
    fill(img, cloth)
    fill(ornate, cloth)
    # Loose ends of the sash trail behind.
    for dx, dy, w in ((0, 0, 44), (-54, 40, 36), (-20, 130, 30)):
        brush(img, curve([(660, 1180), (540 + dx, 1250 + dy), (470 + dx, 1400 + dy), (400 + dx, 1470 + dy), (330 + dx, 1450 + dy)], closed=False), w, 9)

    # Body, narrow at the waist.
    body = curve([(664, 1180), (664, 1180), (690, 1060), (640, 930), (612, 830), (680, 772), (770, 760), (850, 790), (880, 860), (846, 980), (800, 1080), (812, 1180), (812, 1180)])
    fill(img, body)
    fill(ornate, body)
    fill(img, curve([(690, 800), (712, 700), (704, 640), (800, 640), (796, 716), (830, 800)]))

    # Head in profile: long nose, small smile.
    fill(img, curve([(690, 660), (672, 560), (700, 470), (770, 436), (842, 452), (872, 492), (884, 520), (978, 566), (978, 566), (900, 584), (892, 600), (916, 616), (892, 628), (902, 646), (880, 664), (850, 690), (800, 706), (740, 700)]))

    # Headdress.
    if prince:
        crown = curve([(668, 520), (668, 520), (690, 440), (780, 400), (880, 440), (896, 486), (896, 486), (930, 420), (900, 340), (850, 300), (830, 220), (772, 80), (772, 80), (742, 210), (700, 290), (640, 340), (612, 430)])
        fill(img, crown)
        fill(ornate, crown)
        brush(img, curve([(640, 520), (520, 500), (420, 400), (430, 270), (530, 230), (590, 310), (540, 370)], closed=False), 74, 14)
        for k, a in enumerate((-2.9, -2.6, -2.2, -1.8)):
            leaf(img, (450 + k * 22, 420 - k * 62), a, 110, 46)
    else:
        hair = curve([(700, 700), (640, 640), (630, 520), (690, 430), (790, 400), (880, 440), (890, 482), (890, 482), (800, 470), (740, 500), (730, 600), (740, 690)])
        fill(img, hair)
        dot(img, (610, 520), 84)
        ring = blank()
        dot(ring, (610, 520), 84)
        ornate = np.maximum(ornate, ring)
        for k in range(7):
            leaf(img, (700 + k * 30, 440 - 26 * math.sin(k / 6 * math.pi)), -2.0 + k * 0.17, 90 + 34 * math.sin(k / 6 * math.pi), 32)
        for k in range(5):
            dot(img, (560 - 10 * k, 600 + k * 34), 17 - k * 1.6)

    # Wing at the shoulder.
    brush(img, curve([(660, 830), (560, 780), (470, 700), (400, 720), (390, 800), (450, 830), (480, 780)], closed=False), 66, 16)
    for k in range(5):
        leaf(img, (610 - k * 48, 800 - k * 24), -2.3 - k * 0.12, 96, 38)

    # Long thin arms, jointed with pegs.
    def arm(pts, w):
        brush(img, pts[:2], w, w * 0.72)
        brush(img, pts[1:3], w * 0.74, w * 0.46)
        dot(img, pts[0], w * 0.62)
        dot(img, pts[1], w * 0.52)
        x, y = pts[2]
        a = math.atan2(pts[2][1] - pts[1][1], pts[2][0] - pts[1][0])
        for k, l in ((-0.62, 78), (-0.24, 104), (0.06, 108), (0.36, 92), (1.0, 60)):
            brush(img, curve([(x, y), (x + math.cos(a + k * 0.6) * l * 0.5, y + math.sin(a + k * 0.6) * l * 0.5), (x + math.cos(a + k) * l, y + math.sin(a + k) * l)], closed=False), 15, 6)

    if prince:
        front, rear = [(850, 830), (1070, 1090), (1250, 850)], [(650, 850), (560, 1130), (800, 1290)]
    else:
        front, rear = [(840, 830), (1030, 1100), (1190, 1010)], [(650, 850), (520, 1080), (380, 940)]
    arm(rear, 60)
    arm(front, 62)
    for pts in (front, rear):
        a, b = np.array(pts[1]), np.array(pts[2])
        for k in (0.72, 0.84):
            c = a + (b - a) * k
            dot(img, c, 27)

    # Everything ornate is pierced with scrollwork, leaving a rim.
    cut = blank()
    scrolls(cut, inset(ornate, 15), 62, 13, 255, 5 if prince else 11, 3)
    clear = blank()
    for pts, w in ((front, 62), (rear, 60)):
        brush(clear, pts[:2], w + 20, w + 10)
        brush(clear, pts[1:3], w + 10, w)
    cut[clear > 0] = 0
    img[cut > 128] = 0
    eye = blank()
    brush(eye, curve([(806, 540), (836, 524), (870, 536)], closed=False), 5, 9)
    brush(eye, curve([(796, 508), (836, 490), (876, 508)], closed=False), 4, 7)
    brush(eye, curve([(870, 622), (846, 630), (822, 616)], closed=False), 6, 3)
    for pts in (front, rear):
        dot(eye, pts[0], 11)
        dot(eye, pts[1], 10)
        a, b = np.array(pts[0]), np.array(pts[1])
        for k in np.linspace(0.24, 0.8, 5):
            dot(eye, a + (b - a) * k, 7)
    for k in range(8):
        dot(eye, (664 + k * 20, 1192 - k), 6)
    for k in range(5):
        dot(eye, (736 + k * 20 - 40, 792 + 10 * math.sin(k / 4 * math.pi)), 6)
    img[eye > 128] = 0
    brush(img, [(760, 1700), (752, H)], 16, 12)
    return img


def save(name, img, size=(768, 1024), reach=20):
    d = ni.distance_transform_edt(img > 128) - ni.distance_transform_edt(img <= 128)
    f = cv2.resize(d.astype(np.float32), size, interpolation=cv2.INTER_AREA)
    f = np.clip(f / (2 * reach) + 0.5, 0, 1)
    f[0], f[-1], f[:, 0], f[:, -1] = (np.minimum(a, 0.2) for a in (f[0], f[-1], f[:, 0], f[:, -1]))
    cv2.imwrite(str(OUT / f'{name}.webp'), (f * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])


def alpha(path, img, size, bgr=CRIMSON, q=80):
    """A flat cut-out with transparency, crimson unless told otherwise."""
    a = cv2.resize(img, size, interpolation=cv2.INTER_AREA)
    rgba = np.dstack([np.full_like(a, c) for c in bgr] + [a])
    cv2.imwrite(str(path), rgba, [cv2.IMWRITE_WEBP_QUALITY, q])


def border():
    """One repeat of the carved band that runs between sections."""
    w, h = 1200, 200
    img = np.zeros((h, w), np.uint8)
    t = np.linspace(-0.5, 1.5, 400)
    brush(img, np.stack([t * w, 100 + 34 * np.sin(t * 4 * math.pi)], 1), 10, 10)
    for k in range(-1, 6):
        x = 150 + k * 300
        up = 1 if k % 2 == 0 else -1
        tendril(img, (x, 100 - up * 22), 52, -up, up * math.pi / 2, 255)
        for s in (-1, 1):
            leaf(img, (x + s * 78, 100 - up * 6), -up * math.pi / 2 + s * 0.7, 58, 24)
            leaf(img, (x + s * 100, 100 + up * 12), up * math.pi / 2 + s * 0.5, 44, 18)
        fill(img, [(x + 150 - 15, 100), (x + 150, 76), (x + 150 + 15, 100), (x + 150, 124)])
    img[2:8] = 255
    img[-8:-2] = 255
    for x in range(20, w, 40):
        dot(img, (x, 20), 3.4)
        dot(img, (x, h - 20), 3.4)
    return img


def corner():
    """Scrollwork that fills the corner of a frame, heaviest at the angle."""
    n = 1200
    global W, H
    keep, (W, H) = (W, H), (n, n)
    img = np.zeros((n, n), np.uint8)
    region = np.zeros((n, n), np.uint8)
    fill(region, curve([(50, 50), (50, 50), (1050, 50), (1050, 50), (760, 130), (560, 250), (400, 400), (250, 560), (130, 760), (50, 1050), (50, 1050)]))
    scrolls(img, region, 128, 15, 255, 9, 2)
    for a, b in ((8, 8), (30, 3)):
        cv2.rectangle(img, (a, a), (n, a + b), 255, -1)
        cv2.rectangle(img, (a, a), (a + b, n), 255, -1)
    W, H = keep
    # Mirrored into a whole frame, to be stretched by its middle in CSS.
    img = img[:1100, :1100]
    top = np.concatenate([img, img[:, ::-1]], 1)
    return np.concatenate([top, top[::-1]])


if __name__ == '__main__':
    import sys
    for name, img in (('gunungan', gunungan()), ('prince', figure('prince')), ('dancer', figure('dancer'))):
        save(name, img)
        if len(sys.argv) > 1:
            cv2.imwrite(f'{sys.argv[1]}/{name}.png', 255 - cv2.resize(img, (W // 2, H // 2), interpolation=cv2.INTER_AREA))
    IMG = OUT.parent.parent / 'img'
    alpha(IMG / 'band.webp', border(), (600, 100), CRIMSON)
    alpha(IMG / 'frame.webp', corner(), (900, 900), WHITE)
    alpha(IMG / 'frame-dark.webp', corner(), (900, 900), BURGUNDY)
    alpha(IMG / 'gunungan.webp', gunungan(), (576, 768), (7, 4, 18), 60)
