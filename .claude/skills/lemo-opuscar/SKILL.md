---
name: lemo-opuscar
description: Make a short film entirely in code in one of the 99 Lemo-Opuscar film styles (watercolour, shadow puppetry, paper-cut, 1920s silent film, Swiss motion, neon and more). Use when the user names one of these styles, asks for a film "in the style of", wants to choose a film style, or asks which film styles there are.
---

# Lemo-Opuscar

The library by Lemomo (LemoLab) is downloaded on first use, not stored in this repository.

1. Run `sh "<this folder>/scripts/fetch.sh"`. It downloads one fixed, reviewed version to `~/lemo-opuscar` and prints `LIB=<path>`. If it says a different copy is already there, use it only with the user's agreement.
2. Install the core tools: `cd "$LIB" && sh plugin/skills/lemo-opuscar/scripts/setup.sh deps` (a few minutes the first time). Add `voice` or `music` only when the film needs them. It lists missing system tools; it wants ffmpeg 7 or newer. Where the system's is older (cloud containers have 6.1), install `imageio-ffmpeg` with pip in a virtual environment and put a link named `ffmpeg` to its binary first on `PATH`.
3. Read `$LIB/AGENTS.md` and follow it. Then read the chosen `styles/<slug>/STYLE.md`.

Put each film in its own folder outside `$LIB`, and run the tools from `$LIB` with that folder's absolute path. For a style's demo source, run `sh "<this folder>/scripts/fetch.sh" demo <slug>`.

**Licence.** Films made with it belong to the user, including commercial ones, and need no credit. The library's guides may not be republished commercially, so do not copy them into this repository. Clawd and anything recreated from existing films are not covered: keep them out of INKSPIRE and SIRAT work.

Three styles (Manga Panels, Text Flash Cuts, Comic History Cartoon) also need an image generator. Do not start those without one.
