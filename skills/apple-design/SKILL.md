---
name: apple-design
description: Apple's design system and the Liquid Glass material, applied to real interfaces — web (CSS/React) and native (SwiftUI). Use this skill whenever the user asks for an Apple-like, iOS-like, macOS-like, glassy, frosted, translucent, or "Liquid Glass" interface; whenever they mention Apple's Human Interface Guidelines, HIG, glassmorphism, or Apple's design language; and whenever they ask to design or build a store, storefront, product page, platform, dashboard, landing page, marketing site, or app UI and want it to feel like an Apple product. Also use it when building navigation chrome — toolbars, tab bars, sidebars, sheets, floating bars, command palettes — that should read as a distinct layer floating above content. Pairs with the frontend-design skill — that one sets brand character, while this one supplies the material system, shape geometry, hierarchy, motion, and accessibility.
---

# Apple design system — Liquid Glass

Liquid Glass is Apple's 2025 material: a dynamic layer that bends and concentrates light
rather than scattering it, so controls can float above content while staying legible. It is
not a blur filter, and treating it as one is why most imitations look cheap. This skill
carries the system behind it — the two-layer model, the shape geometry, the tinting rule,
the motion character, and the accessibility fallbacks that Apple's OS provides for free and
the web does not.

## How this composes with `frontend-design`

Read `frontend-design` too when building anything substantial. The two skills do not
compete, because they own different layers — and that split is the same one Apple's own
system draws:

| | Owns | Governed by |
|---|---|---|
| **Content layer** | The thing itself — photography, product shots, editorial type, palette, personality, the memorable moment | `frontend-design`. Be bold here. |
| **Functional layer** | Navigation and controls floating above it — bars, sheets, sidebars, buttons, menus | This skill. Be disciplined here. |

When the two seem to conflict — "use a distinctive display font" vs. "controls should recede" —
apply the bold choice to content and the disciplined choice to chrome. A shop can have a
gorgeous, opinionated product canvas and a quiet glass toolbar over it. That combination is
the whole point; it is what makes Apple's own apps look like Apple rather than like each other.

## Workflow

**1. Spec the layers first (screens and products only — skip for a single component).**
Four lines, before any code:

```
Content layer:    what lives underneath (hero, grid, article, canvas)
Behind the glass: what the floating chrome sits over AT REST — media / text / flat
Functional layer: which elements float in glass (toolbar / tab bar / sidebar / sheet)
Shapes:           which container uses fixed / capsule / concentric
Primary action:   the ONE tinted element, and its color
```

The second line is short but it decides whether the material has anything to do. If the
answer is "flat", fix that or plan for quiet chrome — see below.

This is short on purpose. It exists because the most common failure is deciding the layer
split while writing code, which reliably ends with glass in the content layer — the one
thing the HIG forbids outright.

**2. Copy the assets — do not read them.** `cp` them in and reference them; opening
`liquid-glass.css` and `tokens.css` costs ~9k tokens and tells you nothing you need. The
whole public surface is the table below. Override only the brand block at the top of
`tokens.css` (accent RGB triplets, `--font-display`, the three base radii).

| Class / attribute | What it does |
|---|---|
| `lg` | the material — required on every glass element |
| `lg-regular` · `lg-clear` | variant; `clear` also needs `lg-clear--dimmed` over bright media |
| `lg-sm` · `lg-lg` | thin, flips light/dark · thick, never flips |
| `lg-tint` | the ONE primary action |
| `lg-interactive` | press/hover illumination, 44px minimum target |
| `lg-inset` | a **fill** for anything sitting ON glass — never nest `lg` inside `lg` |
| `lg-lift` | content-layer control that takes glass only while touched |
| `lg-edge lg-edge--soft` + five `<i>` | scroll edge effect; `lg-edge--hard` for pinned headers |
| `lg-extend` | background extension under a sidebar |
| `lg-enter` · `lg-morph` | materialize · inflate out of its trigger |
| `concentric` | radius = parent radius − padding |
| `data-lg-bg="media\|dark\|text\|light"` | on content sections: declares what the glass flies over |
| `data-lg-adaptive` | on small glass: flip to match the zone underneath |
| `data-lg-over="text\|flat\|media"` | manual shadow depth when zones aren't in play |

Per-element overrides, set as inline custom properties: `--lg-radius`, `--lg-blur`,
`--lg-veil-a`, `--lg-sat`, `--lg-rim`, `--lg-specular`, `--lg-tint-a`, `--lg-tint-blend`,
`--lg-shadow-y/-blur/-a`, `--lg-edge-h`, `--lg-dim`.

`liquid-glass.js` is a **classic script** (`<script defer src>`, never `type="module"` —
modules are blocked on `file://`). It auto-initialises and exposes
`window.LiquidGlass.morphFrom(surface, trigger)`.

**3. Build.** Never re-derive the material — it is five stacked layers and hand-rolling it
produces a flat frosted rectangle. Recipe and rationale: `references/web.md`. Native:
`references/swiftui.md`.

**4. Verify — proportionally.** Run `scripts/audit.mjs <paths>` first: it is instant, it
costs nothing, and it covers the failures that are invisible on screen (missing
reduced-transparency fallback, glass on glass, accessibility overrides losing on
specificity, unpaired `-webkit-` prefix). Then look at the result — but **do not
screenshot every breakpoint × appearance × accessibility setting.** Reading a screenshot
costs 1–2k tokens, and that grid is twenty of them.

| Scope | Look at |
|---|---|
| A single component | The audit. One render if it's glass. |
| A screen | One desktop, one phone. |
| A product, or anything shipping | Add one dark-appearance pass and one reduced-transparency pass — the two that actually break — plus `references/checklist.md`. |

Everything else the checklist asks about is a reading decision, not a rendering: answer it
from the code you just wrote.

## The idea everything else follows from: two layers

Liquid Glass forms **one** functional plane floating above content. Not several planes, not
a texture you apply to whatever looks nice.

- **Never put glass in the content layer.** Cards, list rows, article surfaces, page
  backgrounds — these are solid or standard-material. Making a table view glass makes it
  compete with the navigation and muddies which things are chrome and which are content.
  Two exceptions, both narrow: a control inside content with a transient interactive part
  (slider knob, toggle) takes glass *while being touched*, then drops it; and a
  **placeholder is not content yet** — an empty photo frame, an unfilled avatar, a
  skeleton row can carry the material, and gives it up the moment real content arrives.
  See `references/content-layer.md`; the placeholder case still needs a backdrop worth
  refracting, or they are just white boxes.
- **Never stack glass on glass.** Two translucent layers over each other produce mud. For
  something sitting on top of a glass bar, use a fill, a tint, or vibrancy so it reads as
  part of the same surface rather than a second pane.
- **Glass must not touch content in the resting state.** At rest — page just loaded, list
  at scroll top — reposition or scale content so it doesn't sit under the bar. Overlap is
  for scrolling, not for the first impression.

## The content layer is not the leftovers

Two failures come from treating it as such, and both are common enough to check for
before writing anything. Details in `references/content-layer.md`.

**Glass needs something to bend.** The material's job is refracting what passes through
it. Over a flat light page there is no colour, no luminance variation, nothing — so a
perfectly correct glass bar renders as a white capsule, and the verdict is "it isn't
using Liquid Glass." Nothing is broken; there is nothing behind it. So before building,
ask what sits under the glass at rest. Photography, video, a rich gradient, or dense
scrolling text: good, that's the case the material was designed for. A flat light
surface: either give the content layer something (a hero, a tinted field, real imagery),
or accept quiet chrome — and if the chrome still needs presence, reach for **thickness**
(`lg-lg`, larger bar, real internal padding), never for a heavier veil on a small bar,
which only produces a grey pill.

**The system doesn't stop at the chrome.** A glass toolbar over a table of 1px-bordered
rows with uppercase headers reads as two different products stacked on each other — and
the table is 90% of the screen. In this system the content layer means: hairline
separators instead of borders, background *levels* instead of arbitrary greys, taller and
more generously padded rows, title-case headers (the system stopped uppercasing them),
sections with a radius matching the controls around them, selection as a full-row fill,
tabular right-aligned numerals for anything monetary, and state shown by text plus a
shape rather than colour alone. That list is what makes a table feel Apple.

## Liquid Glass: the material

Two variants, never mixed in one interface:

- **Regular** — adaptive, legible over anything, works at any size, anything can sit on it.
  This is the default and covers ~90% of uses.
- **Clear** — permanently more transparent, no adaptive behavior, for floating over
  media-rich content. Only valid when all three hold: (1) it's over photo/video, (2) the
  content layer tolerates a dimming layer beneath the glass, (3) what sits on the glass is
  bold and bright. Without the dim, labels become unreadable — use ~35% black behind it, or
  localized dimming for small elements so the media keeps its vibrancy.

Size changes the material, not just its dimensions. A small element (button, toolbar) is
thin and flips wholesale between light and dark to match what's behind it. A large one
(menu, sidebar, sheet) simulates thicker glass — deeper shadow, stronger lensing, softer
scatter — and does **not** flip, because a large surface changing appearance mid-scroll is
distracting. Larger elements also read more opaque, which is what keeps text on a sidebar
legible over a busy background.

Its behaviors, which the bundled CSS reproduces and `references/liquid-glass.md` explains:
lensing concentrated at the rim; a shadow that deepens over text and lightens over flat
light backgrounds; illumination from under the pointer on press; materializing by modulating
refraction rather than fading opacity; morphing between shapes across state changes instead
of cross-dissolving.

## Shapes and concentricity

Apple's hardware bezel now drives the UI's curvature, and shapes nest by sharing a center.
Three types, and every container is one of them:

- **Fixed** — constant corner radius.
- **Capsule** — radius = half the height. Naturally concentric, which is why it's everywhere:
  sliders, switches, bars, buttons, grouped rows.
- **Concentric** — radius = parent's radius − padding. Use for anything nested.

```css
/* Parent publishes the inputs; the CHILD does the arithmetic, in a real
   property. Hoisting this calc into a :root custom property makes it resolve
   against :root and compute to 0 — every nested corner silently goes square. */
.card       { --radius-outer: var(--radius-card); --pad: var(--sp-3);
              border-radius: var(--radius-outer); padding: var(--pad); }
.card > img { border-radius: max(0px, calc(var(--radius-outer) - var(--pad))); }
```

Corners that read pinched or flared are the tell that something skipped this. It shows up
most in nested containers (artwork inside a card) and near device edges. On phone-width
layouts, give edge-adjacent buttons a capsule plus extra margin; on wide layouts, use a
concentric shape aligned to the window edge. For a component that must work both nested and
standalone, use a concentric radius with a fallback value.

Density matters: capsules are for touch and for standout actions. In dense desktop layouts
(inspectors, tool panels), small and medium controls stay rounded rectangles — capsules
there waste horizontal space and shout.

## Color and tinting

Glass has no inherent color; it borrows from whatever is behind it. That's a feature —
resist the urge to paint it.

- **Tint exactly one thing per view: the primary action.** The system does this for prominent
  buttons (Done, Add to Bag). Tint everything and nothing stands out. Want color in the
  product? Put it in the content layer, where it belongs.
- **Tint the background, not the label.** Apple's tinting maps a color to a range of tones
  driven by the brightness of what's underneath, like stained glass — hue, brightness and
  saturation shift with the backdrop while staying recognizably the intended color. A flat
  opaque fill breaks the material's character instantly; the bundled CSS implements the
  mapped version.
- **Default labels and symbols to monochrome** on toolbars and tab bars, flipping with the
  glass. If the app has a colorful content layer, monochrome chrome is not a compromise, it's
  the correct answer — or pick an accent with genuinely high separation from the content.
- **Every custom color needs four values**: light, dark, and an increased-contrast variant of
  each. Even a light-only app needs the dark values, because glass adapts independently of the
  app's appearance setting.

## Motion

Motion and appearance were designed together, so borrowed easing curves read as wrong.
Liquid Glass flexes on touch with a gel-like give, illuminates from the contact point, and
**morphs** between states — a button opening a menu inflates into it in place, keeping the
relationship between the tap and the result visible. Modal presentations spring from the
element that triggered them, not from the bottom of the screen.

Keep it brief and cancellable, skip animation on frequently repeated interactions, and never
let motion be the only carrier of information. Spring tokens are in `tokens.css`.

## Accessibility is part of the material, not a coat of paint

On Apple platforms these come free. On the web nothing is free, and a translucent interface
without them is unusable for the people who need them:

- `prefers-reduced-transparency` → frostier and substantially more opaque; keep the shape and
  hierarchy, drop the see-through.
- `prefers-contrast: more` → predominantly black or white with a contrasting border.
- `prefers-reduced-motion` → kill the elastic and morphing; keep a plain opacity change.

Plus the ordinary duties that translucency makes harder: contrast against the *worst* backdrop
the glass will ever sit over, not the demo screenshot; never color alone to convey meaning;
hit targets with real spacing between them; a text label whenever an icon has no unambiguous
reading (Select and Edit famously don't); an accessibility label on every icon regardless.

## Reference map

**Read at most two of these, and only when the answer isn't already above.** Loading all
seven costs ~21k tokens and duplicates what you already have; the body of this file is
deliberately enough to build from. Pick by what you're actually stuck on.

| File | Read when |
|---|---|
| `references/liquid-glass.md` | Building anything glass. Full material anatomy, variants, adaptivity, scroll edge effects. |
| `references/content-layer.md` | The screen is mostly content — a table, list, catalogue, dashboard. Also when glass looks like a plain white pill. |
| `references/design-system.md` | Laying out a screen. Shapes, concentricity, type scale, color, spacing, continuity across sizes. |
| `references/web.md` | Implementing on web. The layered CSS recipe, fidelity tiers, adaptivity via JS, progressive blur, performance. |
| `references/swiftui.md` | Implementing native. The APIs, what you get free, what to stop doing. |
| `references/components.md` | Building a specific component — toolbar, tab bar, sidebar, sheet, button, menu, search. |
| `references/checklist.md` | Before declaring done. |
| `NOTICE.md` | Sources, trademark position, and exactly what has been verified — read before publishing anything derived from this skill, or before trusting a SwiftUI symbol. |

| Asset | What it is |
|---|---|
| `assets/tokens.css` | Material, shape, motion and type tokens. Start here; override the brand block. |
| `assets/liquid-glass.css` | The material itself, all tiers, all accessibility fallbacks. |
| `assets/liquid-glass.js` | Adaptive light/dark flipping, pointer illumination, scroll edge effect. |
| `assets/LiquidGlass.tsx` | React wrappers over the CSS. |
| `assets/lens-filter.html` | Optional SVG displacement filter for true edge refraction. |
| `scripts/audit.mjs` | Mechanical self-check. |
