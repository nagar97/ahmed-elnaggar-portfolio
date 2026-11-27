# Ahmed AbdElmaksoud Elnaggar — Portfolio Website

**Live site:** https://nagar97.github.io/ahmed-elnaggar-portfolio/  
**Hosting:** GitHub Pages (HTTPS). Every push to `main` redeploys automatically.

A single-page portfolio for **Ahmed AbdElmaksoud Elnaggar**, Product Owner & Senior Software Testing Engineer (Fintech & Payment Systems). All content comes from the latest CV (`assets/cv/Ahmed_Elnaggar_CV.pdf`).

It is plain HTML, CSS and JavaScript, with no framework, no build step and no third-party requests. Fonts are self-hosted.

## Design system (v2 — understated futuristic, editorial)

| | Dark (primary) | Light |
|---|---|---|
| Background | `#050505` | `#F4F5F5` |
| Secondary background | `#0A0A0A` | `#ECEEEE` |
| Surface / elevated | `#111315` / `#191C20` | `#FFFFFF` |
| Text / secondary | `#F2F2F2` / `#A1A6AD` | `#15171A` / `#575D65` |
| Accent | `#00D5E8` electric cyan | `#00B4C6`, with `#007886` for accent text (contrast) |
| Borders | `rgba(255,255,255,.10)` | `rgba(12,14,16,.10)` |

- Cyan is reserved for signal and action: buttons, the NFC waves, labels and focus rings. A small pass-green `#7BE0A1` appears only where a test passes.
- **Type:**
  - **Archivo, condensed (72–85% width):** headings and the name.
  - **Public Sans:** text.
  - **JetBrains Mono:** technical labels, logs and certification codes.
- **Layout:** a 12-column editorial grid with asymmetric splits, using hairline rules instead of boxes. Each section has its own composition:
  - **About:** a statement with a discipline index.
  - **Experience:** a date block with a spec table.
  - **Projects:** category tabs with a showcase panel.
  - **AzkaPay:** a delivery board.
  - **Skills:** a typographic index.
  - **Certifications:** a credential strip.
  - **Ghana:** a route map.
  - **Selected projects:** editorial columns.
  - **Education:** a ledger.
  - **Contact:** a large type statement.

## Signature scene and motion

The hero shows a hand-drawn smart POS terminal on one shared 10-second cycle:
1. The screen asks for a tap, a contactless card approaches, and NFC waves fire.
2. "Processing" shows a progress bar.
3. "Approved" draws a check and the receipt feeds out.

Next to it, a test log runs the matching API call and assertions, so payments and QA appear in one scene. It's all inline SVG plus CSS keyframes. It pauses while off-screen and shows the static "Approved" frame under `prefers-reduced-motion`.

Other motion is purposeful and one-time:
- Sections enter as you scroll.
- The AzkaPay board cards slide into their lanes.
- The quality-engineering skills tick off.
- The Cairo → Accra route draws in.
- Project panels redraw their line illustration when you switch categories.
- Hover states are restrained.

## Project structure

```
index.html            All page content, SEO metadata (canonical, Open Graph, Twitter Card, JSON-LD Person), inline icon sprite and SVG illustrations
css/styles.css        Tokens (dark + light), layout, sections, choreography, responsive rules
css/fonts.css         Self-hosted @font-face rules
js/main.js            Header state, mobile menu, theme toggle, accessible project tabs, scroll entrances, POS scene playback
favicon.svg           Site icon
assets/og-image.png   1200×630 social preview image
assets/cv/            Downloadable CV used by every "Download CV" button
assets/logos/         Official logos: AZKA, El Sewedy Electrometer, ISTQB CTFL, ISTQB CT-MAT, Microsoft AZ-900
assets/fonts/         Archivo, Public Sans, JetBrains Mono (woff2) + OFL licences
```

## Preview locally

```bash
python3 -m http.server 8080     # or: npx serve .
```
Then open http://localhost:8080.

## Updating content

- **CV:** replace `assets/cv/Ahmed_Elnaggar_CV.pdf` and keep the same file name.
- **Text:** edit the matching section in `index.html`. Each section is marked with a comment.
- **Colours:** change the tokens at the top of `css/styles.css` (`:root` for dark, `:root[data-theme=light]` for light).
- **Logos:**
  - The two employer logos share one CSS height (`.brands img`), and their files have identical relative margins, so they always render at the same visual height.
  - Logos sit on white plates in both themes, because the files have white backgrounds.

## Theme

Dark is the primary theme. The sun/moon button switches to light, and the choice is remembered in `localStorage`.

## Custom domain later

Add the domain in *Settings → Pages → Custom domain*. Then update the SEO URLs:

```bash
sed -i 's#https://nagar97.github.io/ahmed-elnaggar-portfolio#https://your-domain#g' index.html
```

## Accessibility & performance

- Semantic landmarks, a skip link, visible focus rings and a single `h1` with no skipped heading levels.
- `aria-expanded` on the menu, and project categories built as ARIA tabs (arrow keys, Home and End).
- Content stays visible without JavaScript.
- Certification logos lazy-load, and images carry explicit dimensions.
- The scene animates only `transform`, `opacity` and `stroke-dashoffset`, and pauses while off-screen.

## Content rules

All text comes from the CV. There are no invented metrics, testimonials, clients or achievements, and no Languages section. The amount and API lines in the hero scene are part of the illustration, not claims.
