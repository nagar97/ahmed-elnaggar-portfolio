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

## Signature element: the profile receipt

The hero shows a payment terminal printing a **profile receipt**: name, role, employer, dates, domain, certifications and the terminals worked with, all taken from the CV. The idea comes from the first version of the site and is restyled for this design:
- **Terminal head:** a graphite terminal head with a pass-green status LED, a cyan contactless symbol, and a "PROFILE" label.
- **Receipt:** a thermal-paper receipt with a serrated tear edge.

The receipt prints once when the page opens, with a cyan "busy" LED. After that, the contactless symbol pulses quietly. There's no constant motion. Without JavaScript, or with `prefers-reduced-motion`, the receipt appears fully printed and nothing moves.

## Motion layer (v3)

- **Reveal system** (`data-reveal`):
  - Variants are `up` (default), `left`, `right`, `fade`, `scale` and `mask`. Section titles and the contact email rise from behind a mask.
  - `data-stagger` groups children with timed delays.
  - Side reveals become upward reveals on screens 900 px wide and below, to avoid horizontal overflow.
- **Hero:** the name's three lines rise from behind masks, staggered, followed by the receipt, the title line and the buttons.
- **Receipt:** prints once when the page opens; a light pointer-depth effect on desktop.
- **Hero parallax:** the hero responds slightly to the pointer on desktop. Light scroll parallax applies to the hero scene, the date block and the Ghana route.
- **Project showcase:**
  - A sliding selection indicator and hover nudges on the categories.
  - A panel cross-fade with a small lift and scale.
  - An animated flow per category: packets travel between meter, app, gateway and backend, and states appear in sequence (read → collect → sync; pay → token → credit; AZKA Pay → gateway → biller → paid; field route steps; resident app → backend → unit meter; collector app ⇄ eCollector SDK ⇄ meter card).
- **How I work** (illustrative and clearly labelled):
  - A Kanban: stories move Backlog → Prioritised → In progress → Testing → Completed with owner tags (PO, Dev, QA), and a bug from testing flows back through the board.
  - A test runner: a request and response, data validation, a failure, a bug logged, Fixed, a regression run, and Closed.
- **Micro-interactions:**
  - Scroll progress line, active-section nav underline and a back-to-top button.
  - Button press and icon feedback.
  - A theme cross-fade that runs only while switching.
- **Performance:**
  - Every loop pauses off-screen.
  - Only `transform`, `opacity`, `clip-path` and `stroke-dashoffset` animate.
  - One requestAnimationFrame-throttled scroll handler.
  - Under `prefers-reduced-motion`, everything shows its final static state.

## Layout correction (v9): density and composition

- **Frame:** `--max` was raised from 1280px to 1600px, so content spans about 1,400px at 1920 (it was 1,088px).
- **Spacing:** section spacing is now `clamp(60px, 6vw, 104px)` (it was up to 136–180px).
- **Result:** the page is 13% shorter at 1440 (13,654px → 11,827px), with no content removed.
- **Hero:** the portrait now sits inside the same frame as the text.
  - It is 4:5, with its width `min(50% of content, 0.8 × (viewport height − 116px))`, vertically centred.
  - In dark mode all four edges dissolve into the page.
  - In light mode it is a printed plate aligned to the frame.
- **About:** the title and Profile Receipt sit on the left; the statement, intro and three discipline columns (Product · Quality · Domains) sit on the right.
- **Project portfolio:** the nested cards are gone; the layout is category list | large diagram | project text.
- **Skills:** a matrix with one row per group, the group label on the left and the items flowing across. Tools is the last row. The duplicate check marks are fixed: the API demo's check style is now scoped to `.api`.
- **Certifications:** compact horizontal cards.
- **Contact:** the email address as the headline, then one row of Email (with a Copy button), LinkedIn, Based in, and Résumé. Only the existing details are used.
- **Selected fintech projects:** the detail items run three per row on wide screens.
- **AzkaPay:** the header title is aligned to the top of its column.

## Hero: cover composition

Two editorial compositions were considered: a **split field** (text column beside a photo field), and a **cover**, in which image and type form one layered composition. The cover was chosen.

- **Desktop (≥1000px, landscape):** the portrait is a 4:5 photographic stage. It runs from under the header to the bottom of the hero and off the right edge, and is sized to `min(0.8 × (100svh − 68px), 56vw)`, about 666×832 at 1440px.
- **The name:** set at cover scale (`clamp(64px, 8.1vw, 124px)`), with its longest line running into the photograph's dark side. Measured at 16 viewports, it never reaches the face; the closest gap is 58px.
- **Intro and actions:** anchored low-left, beside the photograph, never over it.
- **Dark theme:** the photo's inner edges (left and top) dissolve into the page black. The fades stop short of the face, which is verified pixel-identical (≤3 grey levels) with and without them at 11 sizes.
- **Light theme:** the photograph stays a printed plate with its natural black background. Where the name crosses onto it, the name changes from ink to white.
  - It uses a two-colour text fill, split at the plate edge (`--split`, measured in JS on load, resize and font load).
  - The real colours stay readable to assistive tech; forced-colours mode falls back to system text. Without JS the name is plain ink.
- **Tablet (portrait) and mobile:**
  - A full-bleed portrait band whose height is tied to its width (0.86×), so the face always sits above the cover line.
  - The name's first line is set across the photo's lower edge in white; then the kicker, role, intro and actions follow.
  - On a 390×844 phone the actions are visible without scrolling.
- **Photograph:** the owner's original, resized only (`full-480/720/911`, AVIF/WebP/JPEG). The 4:5 crop is done by `object-fit: cover`.
  - The source is 911×902px, so on large high-density screens it is shown slightly larger than its native resolution. A higher-resolution original would sharpen it.

## Profile receipt (About section)

The receipt is a separate identity artifact in About. It sits under the "About" title (sticky on desktop), in its original vertical form, with a caption, and the disciplines are listed beside it. It prints once when scrolled into view, and is complete without JavaScript or with reduced motion.

## Selected fintech projects: data model

The section is generated from **`data/fintech-projects.json`**, which holds the only project relationships the UI may show:

```
organization  >  project (optional)  >  applications / platforms  >  highlights
NTG Clarity            > Bab Rezq > Merchant App, POS (eeazy), Master App, TMS, Fawry
E-Khales               >   —      > PSP, ENR
Trust Smart Solutions  >   —      > eazzy card-acceptance        (location: Jordan · Remote project)
```

To change it, edit the JSON and run `python3 tools/build_fintech.py`. The script has no dependencies. It rewrites only the block between the `fintech:start` and `fintech:end` markers in `index.html`, and it refuses to build if an application is also listed as an organization. Cards and detail panels are generated from the same record, so they can't drift apart. Each card leads with the organization, then shows the project (when there is one) and the location, and lists the applications as tags under that organization.

## Refinement round (v6)

- **Portfolio categories:** each has a glyph and a hue taken from colours already on the site. Fintech uses blue, Utilities cyan, Workforce green, Electricity amber and Gas orange. Private Sector and eCollector SDK carry a "Utilities" family chip.
- **Portfolio diagrams:** every node has a layer tag (Device / Mobile app / Platform / Integration / Biller / Partner app / Site). Device tags take the category hue.
- **Fixed:** the AZKA Pay phone header was never painted blue because of a CSS specificity bug.
- **Fintech projects:** each has a glyph and accent of its own (Bab Rezq: store, cyan · E-Khales: receipt, amber · Trust Smart Solutions: contactless, blue). The card structure is unchanged.
- **Demos:**
  - API: a stage tracker that shows where each scenario fails (422 at Validate, 409 at Process), plus Request and Response pane headings.
  - NFC: the terminal has a contactless mark and a receipt that prints on approval; the host log sits under the terminal.
  - Meter: hop icons, and a hop log next to the payload.
- **Light mode:** a `--well` token for recessed surfaces inside cards, and a `--card-shadow` token for soft elevation. Dark mode is unchanged.
- **Motion:**
  - Diagram flows and the AzkaPay journey play about twice and then rest on their completed state.
  - The hero NFC pulse plays three times.
  - Kanban and the test runner play once and have a Replay button.
  - Entrance styles vary by section, and buttons respond to presses.
- **Mobile:** touch targets are at least 42px, diagram labels are larger, and only the active tracker stage is labelled.

## Selected fintech projects and "Under the hood" demos (v5)

- **Selected fintech projects:** three index cards (NTG Clarity / Bab Rezq, E-Khales, Trust Smart Solutions) that open a detail panel showing the organization, the documented involvement and every original point, each with a short label taken from its own text. It's an ARIA tabs pattern, works with the arrow keys and Home/End, and scroll-snaps on mobile.
- **Under the hood** (`#demos`): three demos, all labelled as using sample data rather than a production integration.
  - *API request / response:* POST to a sandbox endpoint with headers and a JSON body. Three scenarios: 201 Created, 422 validation error and 409 duplicate (idempotency key), each with response checks.
  - *NFC / POS payment:* the card tap, the ISO/IEC 14443 / EMV contactless exchange (simplified APDU log), the ISO 8583 0100/0110 authorisation, and an approved (RC 00) or declined (RC 51) result.
  - *Meter communication:* a reading moves from the meter over LoRaWAN or NB-IoT to the head-end system and the backend, with the payload shown at each hop. Both networks are labelled as examples, not a statement about any specific project.
- Each demo plays once when it comes into view and can be replayed. Under `prefers-reduced-motion` it jumps straight to the final state. Screen readers hear the result through a polite live region.
- Fonts are inlined in `<head>` (no separate font stylesheet blocking render), the employer logos are lazy-loaded, and the AZKA logo is resized.
- Fonts are subset to the characters the site uses (Archivo 90 KB → 54 KB, with both variable axes kept). If you add text in another script, re-subset from the upstream fonts.
- The hero name animates with CSS only, so it isn't held back waiting for JavaScript.
- The theme switch updates the button immediately and restyles the page after that paint, using a View Transitions cross-fade. This keeps interaction latency low.

## Visual thread: the transaction trace (v4)

One motion language links the page: a cyan packet travelling a dashed wire, with a green check when the step completes. It appears in the project flows, the AzkaPay bill-payment journey (catalogue → inquiry → pay → Fawry → receipt), the API test runner and the Cairo → Accra route. All of these animations run only while they are on screen, and are switched off under `prefers-reduced-motion`. The journey is labelled illustrative: it shows the product's flow, not production data.

v4 also raised muted text to pass WCAG AA in both themes (`--ink3` #8A9099 dark / #61676E light, receipt labels #565E67), enlarged the project illustrations, fixed the nav CV button colour, and made the mobile menu full height.

## Project structure

```
index.html            All page content, SEO metadata (canonical, Open Graph, Twitter Card, JSON-LD Person), inline icon sprite and SVG illustrations
css/styles.css        Tokens (dark + light), layout, sections, choreography, responsive rules
(fonts)               Self-hosted @font-face rules, inlined in index.html <head>
js/main.js            Header state, mobile menu, theme toggle, accessible project tabs, scroll entrances, receipt print, Kanban + QA demos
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
