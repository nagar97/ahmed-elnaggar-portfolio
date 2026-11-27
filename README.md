# Ahmed AbdElmaksoud Elnaggar — Portfolio Website

**Live site:** https://nagar97.github.io/ahmed-elnaggar-portfolio/  
**Hosting:** GitHub Pages (HTTPS). Every push to `main` redeploys automatically.

A responsive, single-page portfolio for **Ahmed AbdElmaksoud Elnaggar**, Product Owner & Senior Software Testing Engineer (Fintech & Payment Systems). All content comes from the latest CV (`assets/cv/Ahmed_Elnaggar_CV.pdf`).

It is plain HTML, CSS and JavaScript, with no framework, no build step and no third-party requests (fonts are self-hosted).

## Using a custom domain later

The SEO and social tags (canonical, `og:url`, `og:image`, `twitter:image`) currently point to the GitHub Pages address. If you add a custom domain (*Settings → Pages → Custom domain*), update them in one step:

```bash
# example: your site will live at https://ahmed-elnaggar.dev  (use your real domain)
sed -i 's#https://nagar97.github.io/ahmed-elnaggar-portfolio#https://ahmed-elnaggar.dev#g' index.html     # macOS: sed -i '' 's#...#...#g' index.html
```

Social platforms need an absolute image URL. After changing it, check the preview with LinkedIn's Post Inspector (linkedin.com/post-inspector) or another Open Graph validator.

## Project structure

```
index.html                 All page content and SEO metadata (title, description, canonical, Open Graph, Twitter Card, JSON-LD Person)
css/styles.css             Design tokens (colours, type), components and responsive layouts
css/fonts.css              Self-hosted @font-face rules
js/main.js                 Mobile menu, project filters, light/dark theme toggle, scroll reveal, animation lazy-load/pause, footer year
favicon.svg                Site icon
assets/og-image.png        1200×630 social preview image (Open Graph / Twitter Card)
assets/cv/                 Downloadable CV (PDF) used by every "Download CV" button
assets/logos/              Official logos: AZKA, El Sewedy Electrometer, ISTQB CTFL, ISTQB CT-MAT, Microsoft AZ-900
assets/fonts/              Archivo, Public Sans, JetBrains Mono (woff2) + their OFL licences
```

### Page sections
1. Hero (with the "profile receipt" terminal illustration)
2. About me
3. Professional experience: AZKA Technology | El Sewedy Electrometer Group, 2022 – Present
4. Project portfolio: filterable cards for Gas, Workforce Management, Electricity, FinTech, Private Sector, eCollector SDK Support
5. AzkaPay: featured fintech project case study
6. Skills & expertise
7. Certifications: ISTQB CTFL, ISTQB CT-MAT, Microsoft AZ-900, shown with their official logos
8. International experience: Ghana
9. Selected project experience: Bab Rezq, E-Khales, Trust Smart Solutions – Jordan
10. Education & professional development
11. Contact: email, LinkedIn, location, Download CV

### Reusable components (CSS classes)
| Class | Used for |
|---|---|
| `.band`, `.band.alt` | Full-width section with standard padding (white / light-blue background) |
| `.head` | Section heading with icon and optional intro |
| `.card` | Bordered content card |
| `.chips` | Tag lists (skills, terminals, services) |
| `ul.ticks` | Bullet lists with the blue diamond marker |
| `.btn` + `.btn-primary` / `.btn-ghost` / `.btn-light` | Buttons and button-style links |
| `.date`, `.code` | Date and certification-code labels |
| `<svg class="ic"><use href="#i-NAME"/></svg>` | Icons from the inline Lucide sprite at the top of `index.html` |

## Preview locally

Any static file server works. From this folder, run one of these:

```bash
# Python 3
python3 -m http.server 8080
# or Node.js
npx serve .
```

Then open http://localhost:8080. Opening `index.html` directly from disk also works, but a server matches production behaviour.

## Deploy

The site is fully static, so upload the whole folder as-is to any of these:

- **GitHub Pages:** push the folder to a repository, then go to *Settings → Pages → Deploy from branch* and pick `main` and `/ (root)`.
- **Netlify:** drag and drop the folder at app.netlify.com/drop, or connect the repository (build command: none; publish directory: `.`).
- **Vercel:** run `vercel` in this folder, or import the repository (framework preset: *Other*).
- **Cloudflare Pages:** connect the repository (no build command; output directory: `/`).

After deploying, optionally add the live URL to `index.html` with `<link rel="canonical" href="https://your-domain/">` and `og:url`.

## Updating content

- **CV:** replace `assets/cv/Ahmed_Elnaggar_CV.pdf` with the new PDF and keep the same file name, so every Download CV button keeps working.
- **Text:** edit the matching section in `index.html`. Each section is marked with a comment (`<!-- 3. Professional experience -->` and so on).
- **Colours:** change the variables at the top of `css/styles.css` (`--blue #2873B9`, `--deep #1A4D80`, `--sky #6CAFE1`, `--alt #F5F8FB`, `--ink #263238`).
- **Logos:** the two employer logos share one CSS height (`.logos img`). Their files have identical relative margins, so they always render at the same visual height. If you replace a logo, trim its blank margin the same way.

## Animated technology layer

The hero shows a line-art technology scene around the payment-terminal receipt. It includes a contactless card and phone with NFC waves, a QA shield with an animated check, a test checklist, bug scanning, a Kanban board, a roadmap, analytics bars, and cloud/API nodes. They're linked by integration lines that carry moving data packets. Faint node networks appear in the hero text corners and in the AzkaPay and Contact bands.

- Pure inline SVG and CSS keyframes, animating only transform, opacity and stroke-dashoffset. No libraries, video or extra requests.
- Density adapts to screen size: 9 tiles on desktop, 6 on tablet, and a compact 3-tile strip on mobile.
- The band networks load only as you scroll near them, and every animated area pauses while off-screen.
- `prefers-reduced-motion` shows a static composition with no movement.
- The layer sits below all text and controls (`pointer-events: none`), so it never blocks clicks or navigation.
- Markup lives in the `.hero-art .fx` block and `<template id="netTpl">` in `index.html`, the styles in the "Animated technology layer" section of `css/styles.css`, and the logic in the "Technology animation layer" block of `js/main.js`.

## Theme

The site follows the visitor's system light or dark setting. The sun/moon button in the header switches between them, and the choice is remembered in the browser (`localStorage`). All colours come from `light-dark()` variables in `css/styles.css`. Logos and certification badges always sit on white plates, so they never change colour.

## QA checklist (verified before delivery)
- Desktop (1440px), tablet (820px) and mobile (390px), in both light and dark themes: no horizontal overflow, no console errors, every image loaded, no distorted images
- Employer logos render at exactly the same height (40px on desktop and tablet, 30px on mobile) on the same line
- Mobile menu opens and closes; every nav link scrolls to its section; no broken in-page anchors
- Project filters show the right cards for every category
- The theme toggle switches and persists after reload
- Download CV triggers `Ahmed_Elnaggar_CV.pdf`; all assets return HTTP 200 with the correct types
- LinkedIn opens in a new tab (`rel="noopener"`); email uses `mailto:`
- One `h1`, with no skipped heading levels

## Accessibility & performance notes
- Semantic landmarks, a skip link, visible keyboard focus, `aria-expanded` on the mobile menu, and `aria-pressed` on the project filters.
- `prefers-reduced-motion` disables the receipt animation and the scroll reveals.
- Content stays visible if JavaScript is disabled.
- Images carry explicit width and height to avoid layout shift. There are no external requests, and the fonts use `font-display: swap`.

## Content rules
All text is taken from the CV. There are no invented metrics, testimonials, clients or achievements, and no Languages section.
