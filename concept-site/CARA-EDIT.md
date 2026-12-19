# Cara edit laman web Inkspire / How to edit the Inkspire website

Semua fail laman web ada dalam folder ini. All website files are in this folder.

| Fail / File | Isi / What's inside |
|---|---|
| `index.html` | Seluruh laman: teks, kisah, merch, podcast, borang. The whole page. |
| `img/` | Gambar halaman majalah dan merch. Magazine pages and merch photos. |
| `shorts/` | Video pendek (Shorts). Short videos. |

## Tukar teks / Change text

1. Buka `index.html` di GitHub, tekan ikon pensel ✏️ (Edit). Open `index.html` on GitHub and press the pencil icon.
2. Tekan Ctrl+F dan cari ayat yang mahu ditukar. Press Ctrl+F and search for the sentence.
   - **Teks Bahasa Inggeris** ada dalam HTML, contoh `<h2 data-t="m0">Carry a piece of it home</h2>`.
   - **Teks Bahasa Melayu** ada dalam senarai `const MS={...}` dalam skrip, dengan kunci yang sama, contoh `m0:'...'`.
   - Tukar kedua-duanya supaya BM dan EN sepadan. Change both so BM and EN match.
3. Senarai lain dalam skrip / Other lists in the script:
   - `const STORIES=[...]` : 30 kisah (tajuk, penulis, pantang, ringkasan). Each `['English','Melayu']`.
   - `const MERCH=[...]` : kad merch. Gambar produk ada dalam `img/m-*.jpg` (hoodie, mirror, journal, candle, pen); ganti fail dengan nama sama untuk tukar gambar. Product photos are `img/m-*.jpg`; replace a file with the same name to change it.
   - `const CHAP=[...]` : bab podcast.
4. Tekan **Commit changes**. Press **Commit changes**.

Petua: jangan padam tanda `'` , `,` atau `` ` `` di sekeliling teks. Tip: keep the quotes and commas around the text, or the page stops working.

## Lihat hasil / Preview

Muat turun folder ini (Code > Download ZIP), buka `concept-site/index.html` dengan Chrome. Perlu internet untuk 3D dan fon.
Download the repo (Code > Download ZIP) and open `concept-site/index.html` in Chrome. Needs internet for 3D and fonts.

## Kemas kini pautan awam / Update the shared link

Selepas edit, minta Claude: "publish the website from the repo". Claude akan muat naik versi baharu ke pautan yang sama.
After editing, ask Claude to "publish the website from the repo" and the same link gets your changes.

Live link: https://claude.ai/artifact/2ShanKQedrwgvQDJ2hdVXp
