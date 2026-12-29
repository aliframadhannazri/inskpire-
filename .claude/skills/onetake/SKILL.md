---
name: onetake
description: Make a 10 to 60 second product, app or feature film as one continuous camera move with no cuts, built in HTML and rendered with motion blur. Use for "onetake", "one continuous shot", an app demo or UI reel, or a motion video that feels like a slideshow. Free for noncommercial use only.
---

# OneTake

The skill by Patrick (feitangyuan) is downloaded on first use, not stored in this repository.

**Licence, check first.** OneTake is free for noncommercial use only (PolyForm Noncommercial 1.0.0): personal, study and research work is fine. A film that sells or advertises something, such as SIRAT merch or the paid magazine, needs the paid OneTake Pro licence (https://onetakemotion.com). If the film is for that, tell the user before starting and offer `hyperframes` or `lemo-opuscar` instead.

1. Run `sh "<this folder>/scripts/fetch.sh"`. It downloads one fixed, reviewed version to `~/onetake` and prints `ONETAKE=<path>`.
2. Read `$ONETAKE/SKILL.md` and follow it.
3. Install its Python packages in a virtual environment, never system-wide: `playwright numpy scipy Pillow matplotlib fonttools brotli opencv-python-headless`. ffmpeg is needed too. In a cloud container, install the `playwright` version that matches the browser already there (`npm ls -g playwright` shows it).

Put each film in its own folder outside `$ONETAKE`. The sample films' videos are not downloaded, only their notes.
