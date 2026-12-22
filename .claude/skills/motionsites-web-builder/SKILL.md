---
name: motionsites-web-builder
description: Build cinematic, award-level websites, landing pages and hero sections (or detailed prompts for Lovable, Bolt, v0 and other builders) using tested motion recipes and design rules, then screenshot the result and fix it. Use whenever the user asks for a website, landing page, hero, portfolio or redesign.
---

# MotionSites Web Builder

AI websites look average because they start from a vague idea. This skill starts from one clear signature idea, tested effect recipes and design rules with real numbers, then a careful build and one honest look at the result.

This is a trimmed copy of the MotionSites skill (see `NOTICE.md`). The sample designs and media shelf are not included because their licence does not allow redistributing them.

## Workflow

### 1. Read the brief (decide, don't interrogate)
Settle quickly, without a round of questions:
- **What and who:** the product or person, and the visitor the page must win over.
- **Mood in three words** (e.g. "calm, expensive, nocturnal").
- **Output:**
  - In an existing project (package.json, a framework, a components folder): build **inside it**, in its stack and conventions.
  - Otherwise: one self-contained `index.html` (inline CSS and JS, pinned CDN libraries) that opens anywhere.
  - If the user asked for a prompt: a prompt for their builder (see `references/builders.md`).
- **Scope:** a hero by default; a full landing page only if asked.

Ask only when you truly can't proceed (for example, the real name of their company). Otherwise choose, and say what you chose in one line.

### 2. Pick ONE signature
Open `references/techniques/INDEX.md` and choose the one technique the page will be remembered for, plus 2-4 quiet supporting ones. If the user gave a reference site or an existing page, take the structure and brand from that. Tell the user in one line what you chose and why. Keep going; don't wait for a reply.

### 3. Make it theirs
Everything on the page belongs to this brand. If the project already has a brand (logo, palette, fonts, copy), keep it.
- **Copy:** write new headline, subline, nav, CTA and stats for this brand. Sharp, short and specific, with a point of view.
- **Palette and type:** match this brand's mood (one accent, 1–2 families).
- **Media:** in order of preference (details in `references/assets.md`):
  1. The user's own assets.
  2. Generated ones, if you have an image or video generation tool.
  3. None: a type-, gradient- and motion-led page. No fake image boxes.
- **Signature:** one memorable interaction or media moment, tuned to this brand.

Never invent media URLs. Skip any media showing recognisable characters, celebrities, logos or brands.

For a prompt-only request, write the result as a spec (`references/spec-template.md`), format it for their builder, check it against `references/review.md`, and deliver.

### 4. Build
Build with the recipes in `references/techniques/` and the rules in `references/craft.md`.
- The first CSS rule sets the page background on `html, body`, so there's no white flash.
- Semantic HTML, a real `<title>`, alt text, visible focus states, and `prefers-reduced-motion` respected.
- No lorem ipsum, no placeholder boxes, no emoji as icons (inline SVG).

### 5. Look once, fix what matters
Take screenshots. Use `python scripts/shoot.py index.html shots/` if Playwright is installed, otherwise any browser or preview tool you have. **Open and look at** the desktop and mobile shots, then check them against `references/review.md`:
- Fix every **blocking** problem (broken media, overflow, unreadable text, missing fonts).
- Fix the **two weakest** things on the rubric, then shoot once more.

One round is normal; do a second only if something blocking is still there. If you can't take screenshots at all, say so plainly instead of claiming the page was checked.

### 6. Deliver
Give the user:
- The file(s), and how to open them (or where they went in their project).
- The final desktop screenshot.
- Two lines on the signature you chose and what you changed.
- Anything worth swapping (e.g. "replace the background video with your own footage").

## Other jobs
- **Upgrade an existing page:** screenshot it first, pick a signature that fixes its weakest points, then rebuild. Show before and after.
- **Add sections below a hero:** keep the hero's tokens and type; give each section one clear idea. Fewer, stronger sections beat many weak ones.
- **Prompt for another builder:** steps 1–3, formatted with `references/builders.md`.

## Rules
- Be truthful: never invent prices, discounts or features.

## Files
- `references/techniques/INDEX.md`: signature effects with working code.
- `references/craft.md`: taste rules (type, colour, space, motion, copy) with numbers.
- `references/spec-template.md`: the spec skeleton, for prompt-only requests.
- `references/assets.md`: sourcing, generating and preparing media.
- `references/builders.md`: adapting a prompt for Lovable, Bolt, v0, Cursor, Manus, AI Studio and Kimi.
- `references/review.md`: the screenshot checklist.
- `scripts/shoot.py`: screenshots plus a QA report.
