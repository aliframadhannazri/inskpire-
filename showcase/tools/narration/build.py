"""Turns script.txt into public/issue/narration.json, the text the reading room reads aloud.

script.txt holds one paragraph a line, under an "@page" heading:

    3|English translation             Malay taken from block 3 of the PDF page
    3-5,8|English translation         ... from blocks 3 to 5 and 8, joined
    3=Malay as spoken|English         Malay written out, highlighted over block 3
    *=Malay as spoken|English         a page that is a picture, so nothing to highlight

Usage: python build.py issue.pdf
"""
import json, re, sys
from pathlib import Path
import fitz

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'public/issue/narration.json'
RUNNING = re.compile(
    r'^(SIRAT|EDISI 1|\d{1,2}|SEGMEN .*|JENDELA LOKA|ADAB & .*|KELUARGA ?& .*'
    r'|KEPERCAYAAN & .*|KESIHATAN & .*|[\s.]*)$', re.I)


def blocks(page):
    """The page's text blocks from top to bottom, without running heads."""
    found = []
    for b in page.get_text('blocks'):
        if b[6]:
            continue
        lines = [l.strip() for l in b[4].split('\n')]
        text = re.sub(r'\s+', ' ', ' '.join(l for l in lines if l and not RUNNING.match(l))).strip()
        if text:
            found.append(([round(v) for v in b[:4]], text))
    return sorted(found, key=lambda b: (b[0][1], b[0][0]))


def numbers(spec):
    for part in spec.split(','):
        a, _, z = part.partition('-')
        yield from range(int(a), int(z or a) + 1)


def join(parts):
    """Glues lines back together, with a drop cap back on its word."""
    out = ''
    for part in parts:
        glue = '' if not out or re.search(r'(^|\s)[“‘"]?[A-Z]$', out) and part[0].islower() else ' '
        if out.endswith('-'):
            glue = ''
        out += glue + part
    out = re.sub(r'(\w)- (?=[a-z])', r'\1-', out)
    out = re.sub(r'\s+([,.;:!?])', r'\1', out)
    out = re.sub(r'([,.;:!?”])(?=[A-Za-z]{2})', r'\1 ', out)
    out = re.sub(r'\s*\([\u4e00-\u9fff]+\)', '', out).strip()
    # Voices spell capitals out letter by letter, so a shouted heading is set down again.
    if sum(c.isupper() for c in out) > .7 * sum(c.isalpha() for c in out):
        out = re.sub(r"[^\W\d_][\w’'-]*", lambda m: m[0].capitalize(), out)
    return out


def main(pdf):
    doc = fitz.open(pdf)
    pages, page = {}, None
    for line in (HERE / 'script.txt').read_text('utf-8').splitlines():
        if line.startswith('@'):
            page = int(line[1:])
            pages[page], found = [], blocks(doc[page - 1])
            size = doc[page - 1].rect
            continue
        left, en = line.rsplit('|', 1)
        spec, _, spoken = left.partition('=')
        entry = {'en': en.strip()}
        ids = [] if spec == '*' else list(numbers(spec))
        entry['ms'] = spoken or join([found[i][1] for i in ids])
        # Boxes are kept as fractions of the page, so any picture size will do.
        entry['at'] = [[round(v / s, 4) for v, s in zip(found[i][0], [size.width, size.height] * 2)] for i in ids]
        pages[page].append(entry)
    OUT.write_text(json.dumps([pages.get(n + 1, []) for n in range(len(doc))], ensure_ascii=False, separators=(',', ':')), 'utf-8')
    return pages


if __name__ == '__main__':
    pages = main(sys.argv[1])
    if '-v' in sys.argv:
        for n, ps in pages.items():
            print('##', n)
            for p in ps:
                print('-', p['ms'])
