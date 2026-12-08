# Modular Midrise design system

The site is a drawing set (D26). Every page is a sheet with a sheet number and title, every section opens with a detail bubble and a dimension line rule, and the footer carries a title block. The mood is industrial precision at night.

## Tokens (`src/styles/global.css`)

| Token | Value | Use |
|---|---|---|
| `--stage` | #060706 | Page background, the dark stage |
| `--raised`, `--raised-2` | #0d100d, #141914 | Cards, form fields, 3D stage fallback |
| `--rule`, `--rule-soft` | #263026, #1a211a | Hairlines, schedules, borders |
| `--paper` | #ece8de | Primary text |
| `--paper-2` | #c9c5bb | Secondary text |
| `--mute` | #9aa097 | Labels, sheet numbers, meta (passes AA on stage) |
| `--lime` | #b4f03c | The one signal color: actions, Target tags, factory finished edges, active states |
| `--amber` | #e6b04a | In discussion, Pilot, In progress, form errors |
| `--timber` | #b88a5b | Raw material in imagery and 3D only |

Lime is never decoration. If something is lime it is either interactive, a Target, or factory finished.

## Type

- Geist Variable for all text. Headings 520 to 560 weight with tight negative tracking; body 17 px, line height 1.55, measure 38rem.
- IBM Plex Mono 400 and 500 only for tags, sheet numbers, labels and data.
- Scale: `--s-0` 13, `--s-1` 15, `--s-2` 17, `--s-3` 21, `--s-4` 28, `--s-5` to `--s-7` fluid display sizes.
- Self hosted through fontsource; no third party font requests.

## Spacing and layout

- `.wrap`: max 84rem, gutter `clamp(1.25rem, 4vw, 3rem)`.
- `.section`: vertical padding `clamp(4.5rem, 10vw, 9rem)`.
- Two column splits collapse to one column under about 900 px. Grids collapse to two, then one column under 560 px.

## Components (`src/components/`)

| Component | Role |
|---|---|
| `Base.astro` (layout) | Header, footer title block, metadata, JSON LD, `html.js` flag |
| `SectionHead` | Detail bubble, label, h2, lede |
| `Dim` | Dimension line rule with ticks and a measure |
| `Fact` | A figure from the fact register with its tag; the only way numbers reach a page |
| `Tag` | Target (lime), Company estimate (paper), Source (linked, dated) |
| `Status` | Dot plus label: Engaged, In discussion, Planned, Pilot, In production worldwide, Research |
| `Figure` | Responsive AVIF and WebP with a Concept label on by default |
| `Stage3D` | Live 3D stage over a still poster; gating in `scripts/three/loader.ts` |
| `HeroModel`, `WallXray`, `WalkTheLine` | The three signature scenes with their HTML controls and text alternatives |
| `Meter` | The 80% meter, labeled Company estimate, method shown |
| `InquiryForm` | One form, type from `?type=`, posts to `/api/contact`, works without JavaScript |
| `TeamGrid`, `PartnerList`, `Doors` | Team cards, partner schedule with status, the three doors |
| `AskFactory` | Fact register assistant; renders only when `PUBLIC_ASSISTANT_ENABLED=1` |

## Motion

- Easing `--ease: cubic-bezier(0.65, 0, 0.35, 1)`: mechanical, precise, no bounce, no overshoot.
- 3D starts automatically only on desktop (fine pointer, width 900+, WebGL2, no save data, no reduced motion), after first paint, near the viewport (D19). Everyone else sees a rendered poster and a "Play live 3D" button.
- Reduced motion and no JavaScript both get the full static page.

## 3D (`src/scripts/three/`)

- Vanilla three.js loaded on demand (D18). Geometry is parametric from the kit rules in `kit.ts`: bay 3.6 m, floor 3.0 m, 6 by 2 bays, 12 floors.
- Robots are stylized two segment arms, never a vendor model. No logos in any image (vendor lettering in concept art is blurred by `scripts/optimize-images.mjs`).
- Posters are rendered from the live scenes (`?poster` exposes a snapshot hook) and converted by `scripts/make-posters.mjs`.

## Claims and copy rules

- Every figure comes from `src/content/facts.ts` and carries Target, Company estimate or Source.
- No returns, IRR, raise size, terms or cost per square foot anywhere (D5, D25). `npm run audit:claims` after every build must report zero site hits.
- Every generated or rendered image is labeled Concept. Real photos only for the team.
- No em dashes; no dashes in compound words (net zero, mid rise, kit of parts).

## Accessibility

- Skip link, visible lime focus ring, 44 px minimum tap targets on controls.
- Each 3D scene has an equivalent text control: the X ray range input and layer buttons, the station button list, the phase rail and counter.
- Canvas elements are `aria-hidden`; the poster carries the alt text.
