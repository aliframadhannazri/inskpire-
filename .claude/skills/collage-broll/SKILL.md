---
name: collage-broll
description: Turn one spoken line (about 5 seconds) into an editorial halftone paper-collage B-roll clip whose cutouts pop into place. Use for "collage b-roll", "paper cutout video", "kolaj", "potongan kertas" or a script line that needs a collage-style visual. Generates video with Gemini, which is billed to the user's own API key.
---

# Collage B-roll

An English front page for gbro-collage-broll by 狗哥笔记 (MIT). The full original workflow, with prompt templates and quality checks, is in `workflow-zh.md` (Chinese): read it before the first gate and follow it, with the differences below. Speak to the user in their own language.

## The three gates

1. **Idea.** Propose one visual metaphor per line: meaning, mood, 3 to 6 key objects, background colour and the order things assemble. Generate nothing. Stop for approval.
2. **Still.** Make the finished collage as a 9:16 still, show it, and stop for approval.
3. **Video.** Animate from an empty colour field to the approved still with `scripts/generate_video.py` (default model `gemini-omni-flash-preview`), then check the result. Default output: 9:16, 5 s, silent MP4.

Never skip a gate: gate 3 costs money on every run. Say so, and give the number of clips, before the first paid run.

## Differences from the original

- **No built-in image tool.** The original uses Codex `image_gen` for gate 2. Here, use an image generator the user has connected, or ask them to supply the still. The collage may also be built from real cutouts (such as SIRAT's own artwork) and composed in HTML.
- **Free alternative to gate 3.** Without a Gemini key, or when layers must stay editable, build the still from separate cutouts and animate them with the `hyperframes` skill. Offer this first when `GEMINI_API_KEY` is not set. It is a different method, so say which one was used.
- **Setup check:** `bash "<this folder>/scripts/check_setup.sh"`. Run it before gate 3, not gate 1. It expects a Python environment at `~/hyperframes-projects/.omni-venv`; ask before creating it.
- **The API key** comes only from the `GEMINI_API_KEY` environment variable. Never ask for it in chat, print it, pass it with `--api-key` or write it to a file in this public repository.
- The original's older Veo script is not included.
