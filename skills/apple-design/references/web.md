# Liquid Glass on the web

Read this when implementing in a browser. The material system is in
`liquid-glass.md`; this file is about getting it onto a page honestly.

## Contents

- [What transfers and what doesn't](#what-transfers-and-what-doesnt)
- [Setup](#setup)
- [The five layers in CSS](#the-five-layers-in-css)
- [Adaptivity without pixel sampling](#adaptivity-without-pixel-sampling)
- [Tinting: the blend-mode trick](#tinting-the-blend-mode-trick)
- [Scroll edge effects](#scroll-edge-effects)
- [Concentric radii in CSS](#concentric-radii-in-css)
- [Motion](#motion)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Common failures](#common-failures)

## What transfers and what doesn't

Be straight about this with the user rather than promising an effect that
doesn't arrive. Roughly:

| Behaviour | On the web |
|---|---|
| Frost, saturation, translucency | **Full.** `backdrop-filter` does this well. |
| Rim highlight, specular light | **Full.** Layered gradients and inset shadows. |
| Adaptive shadow depth | **Full**, driven by declared zones instead of sampling. |
| Light/dark flip over backdrop | **Close.** Zone-driven rather than continuous. |
| Tint mapped to backdrop brightness | **Full.** `mix-blend-mode: color` reproduces it faithfully. |
| Morphing between shapes | **Close.** Transform + origin, not a true shape interpolation. |
| Interaction illumination | **Full.** Pointer-positioned radial gradient. |
| Edge refraction / lensing | **Partial.** A masked rim gets most of it; an SVG displacement filter gets the rest in Chromium only. |
| Gyroscope-reactive light | **No.** Possible via `DeviceOrientation` behind a permission prompt; almost never worth it. |
| Continuous per-pixel backdrop sampling | **No.** The browser cannot read its own backdrop. |

The three tiers, in order of what to reach for:

1. **Baseline** (`.lg`) — layered CSS. Works everywhere, no JS. This is what most
   pages should ship.
2. **Adaptive** (`.lg` + `liquid-glass.js` + `data-lg-bg` zones) — chrome flips
   light/dark and deepens its shadow over text. This is the tier that makes it
   feel like an Apple product rather than a glass rectangle, and it's cheap.
3. **Refraction** (`.lg-refract` + `lens-filter.html`) — true geometric
   displacement at the rim. Chromium only, gated behind `@supports`, additive.
   Use on a handful of elements, never on a list.

## Setup

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="liquid-glass.css">
<script defer src="liquid-glass.js"></script>
```

Override the brand block in `tokens.css` — accent RGB triplets, the display
font, and the three base radii. Leave the material tokens alone unless you have
a reason; they're tuned to hold together across sizes.

Minimal page shape:

```html
<body>
  <!-- functional layer: floats, never wraps content -->
  <nav class="lg lg-sm lg-interactive" data-lg-adaptive>…</nav>

  <!-- content layer: declares what the glass is flying over -->
  <section data-lg-bg="media"> <img …> </section>
  <article data-lg-bg="text">  …copy… </article>
</body>
```

## The five layers in CSS

`liquid-glass.css` implements these; this is why each exists, so you can debug
when something reads wrong.

**1 — Frost and saturation.** `backdrop-filter: blur() saturate() brightness()`.
Saturation matters more than people expect: blurring averages colour toward grey,
so without pushing saturation back up the glass looks dead over vivid content.

**2 — Rim refraction.** `::before` with `padding` + a ring mask
(`mask-composite: exclude`) carrying a *second*, harder filter. A real lens bends
most at its boundary; a uniform blur has no boundary and reads as fog. This one
layer does more for perceived quality than the blur does.

**3 — Specular highlight.** Gradients in the element's **own** `background-image`
stack: a top-edge light band, a pointer-positioned radial glow, and an optional
dim for the clear variant. The light source is above, so the top edge is bright
and the bottom carries a weaker bounce.

**4 — Tint.** `::after`, full-area, `mix-blend-mode: color`. See below. It lives
on `::after` rather than `::before` because `::before` is only the rim — tinting
that gives you a coloured outline around a dark button, not stained glass.

**5 — Shadow.** Inset highlights for the material's own thickness, plus a drop
shadow whose alpha changes with what's underneath (`data-lg-over`).

Children need `position: relative; z-index: 2` or they render beneath layers 2
and 4 — `.lg > *` handles this.

## Adaptivity without pixel sampling

Apple samples the backdrop on the GPU every frame. A browser cannot read its own
backdrop, and screenshotting the page per frame is not a real option. The honest
substitute is **declared zones**:

```html
<section data-lg-bg="media">…hero video…</section>
<section data-lg-bg="dark">…dark band…</section>
<article data-lg-bg="text">…long copy…</article>
<footer  data-lg-bg="light">…</footer>
```

`liquid-glass.js` measures which zone a small glass element currently overlaps
most and sets `data-lg-scheme` (light/dark) and `data-lg-over` (text/flat/media)
on it. That reproduces the behaviour people actually notice — a toolbar staying
legible as it passes over a dark hero, its shadow deepening over body copy —
without pretending to sample pixels.

Two rules carried over from the material:

- Apply it to **small** glass only. `.lg-lg` (sidebars, sheets, menus) is
  excluded in both the CSS and the JS, because a large surface flipping
  mid-scroll is distracting.
- The measurement runs on rAF-throttled scroll and resize, and a
  `MutationObserver` picks up zones added later by routing or lazy content.

If you skip the JS entirely, everything still renders — you just lose the flip.

## Tinting: the blend-mode trick

Apple maps the tint colour to a range of tones driven by the brightness of the
backdrop, "like coloured glass in reality: changing its hue, brightness and
saturation depending on what's behind without deviating too much from the
intended colour."

`mix-blend-mode: color` is exactly that operation: it keeps the **luminance** of
what's underneath and applies only the **hue and saturation** of the tint. So a
tinted button over a dark photo stays dark-and-tinted, and over a light one stays
light-and-tinted — legible in both without any JS.

```css
.lg-tint         { background-color: rgb(var(--lg-tint-rgb) / var(--lg-tint-a)); }
.lg-tint::after  { background-color: rgb(var(--lg-tint-rgb));
                   mix-blend-mode: color; opacity: var(--lg-tint-blend); }
```

Two knobs, and they trade against each other: `--lg-tint-a` (the flat colour
floor) and `--lg-tint-blend` (how much of the backdrop's character comes
through). Push the blend up and the control becomes genuinely glassy but starts
losing its colour — a blue button reads grey over orange, which breaks Apple's
rule that the tint shifts with the backdrop *without deviating too much from the
intended colour*. Push it down and you get paint. The shipped defaults
(`0.34` / `0.68`) were chosen by rendering candidates over a bright gradient, a
dark band and a photo and comparing; don't move them by feel.

One compositing quirk worth knowing: Chrome composites a backdrop-filtered
surface outside the element's own blending group, so the effective blend lands
weaker than the raw opacity implies. Over very bright media, lower the blend and
switch `--lg-fg` to a dark label rather than pushing the tint harder.

`isolation: isolate` on `.lg` keeps the blend confined to the element.

## Scroll edge effects

Use a **progressive blur**: several stacked layers of increasing strength, each
masked to a shorter band. One blur with a gradient mask produces a visible seam,
because the mask fades opacity, not blur radius.

```html
<!-- The page is the scroller. Add data-lg-scroller="#pane" only when the thing
     that scrolls really is a pane (a split view, a sidebar list). -->
<div class="lg-edge lg-edge--soft" aria-hidden="true">
  <i></i><i></i><i></i><i></i><i></i>
</div>
```

**Never wrap the page in an `overflow-y: auto` container to make this work.** An
inner scroll container breaks scroll restoration, address-bar hiding on phones,
anchor links and find-in-page, and it produces a document that is one viewport
tall with everything hidden inside it — which reads to a user as "the page is
strangely long and scrolls oddly." The effect binds to `window` by default
precisely so nobody needs to do that.

Soft is the default and right for touch layouts. Hard is a uniform, more opaque
boundary for pinned headers, mostly on desktop. One per view; never stack them;
only where floating UI actually overlaps scrolling content. The `data-lg-scroller`
attribute fades the whole effect out at scroll top, because at rest there's
nothing beneath the bar to clarify.

## Concentric radii in CSS

The parent publishes the two inputs; the **child** does the arithmetic:

```css
.card       { --radius-outer: var(--radius-card); --pad: var(--sp-3);
              border-radius: var(--radius-outer); padding: var(--pad); }
.card > img { border-radius: max(0px, calc(var(--radius-outer) - var(--pad))); }
```

`tokens.css` ships this as a `.concentric` class if you'd rather not repeat it.

**Do not hoist that calc into a `:root` custom property.** Custom properties are
substituted at computed-value time on the element where they're *declared*, so a
`:root` token referring to `--radius-outer` resolves against `:root`'s absent
value and computes to `0px`. The child inherits the already-substituted zero and
every nested corner silently goes square — measured in Chrome: `0px` via the
token, `6px` via the identical calc on the child. The failure is silent, which is
what makes it worth knowing.

In React, `<Concentric>` threads the computed radius down through context as a
string, which lands in the child's inline style and therefore resolves correctly.
For a component that must work both nested and standalone, use a fallback on the
inputs: `border-radius: max(0px, calc(var(--radius-outer, 12px) - var(--pad, 0px)));`

## Motion

Use the tokens rather than inventing curves. `--ease-glass`
(`cubic-bezier(0.32, 0.72, 0, 1)`) is the presentation curve — sheets, morphs,
expansions. `--ease-spring` is a `linear()` approximation of a spring with a
small overshoot, which is what reads as "gel" on press.

Three behaviours worth implementing because they carry meaning:

- **Materialize, don't fade.** `.lg-enter` modulates blur and scale rather than
  cross-fading. A lens doesn't dissolve.
- **Morph from the trigger.** `morphFrom(surface, trigger)` sets the transform
  origin so a menu inflates out of the button that opened it, keeping the
  relationship between tap and result visible.
- **Flex on press.** `.lg-interactive:active` scales to 0.97 and raises the glow.
  Brief and cancellable.

Skip animation on interactions that repeat constantly — the system already
provides subtle feedback and extra motion becomes a tax.

## Accessibility

Implemented in `liquid-glass.css`; verify they actually fire:

- `prefers-reduced-transparency: reduce` → opaque surface (`--lg-solid-rgb` at
  0.94), light blur retained, rim layer removed.
- `prefers-contrast: more` → no translucency, a 2px border in the label colour,
  the high-contrast accent for tinted elements.
- `prefers-reduced-motion: reduce` → transitions collapse to 1ms, morph and
  materialize become a plain fade.

Beyond media queries:

- **Contrast against the worst backdrop**, not the demo screenshot. Check labels
  over the brightest and darkest content the glass will ever cross.
- **Never colour alone.** A tint is emphasis, not information.
- **44px minimum targets** with real spacing between them — spacing matters as
  much as size.
- **Text labels where an icon is ambiguous.** Select and Edit have no
  unambiguous glyph. Icons always carry an `aria-label` regardless.
- **Focus rings survive.** `outline-offset` clears the rim so the ring doesn't
  disappear into the highlight.

## Performance

`backdrop-filter` is a real GPU pass over everything behind the element, and it
re-runs whenever that content changes.

- **Count your glass.** A handful of floating elements is fine. Glass on every
  card in a grid will drop frames on mid-range hardware — and it's the wrong
  design anyway, since cards belong to the content layer.
- **Contain it.** Give large glass surfaces `contain: paint` where the layout
  allows.
- **Don't animate blur radius** on scroll. Animate opacity and transform;
  transition blur only on discrete state changes.
- **The refraction tier is the expensive one.** `feDisplacementMap` behind
  `backdrop-filter` is a full filter graph per frame. One or two elements.
- **Test on a real phone**, not a desktop with a discrete GPU.

## Common failures

| Symptom | Cause |
|---|---|
| Looks like a grey box, not glass | Missing saturation boost; missing rim layer |
| Looks like fog | Only layer 1 — no rim, no specular |
| Tinted button looks like a flat coloured rectangle | Solid fill instead of `mix-blend-mode: color` |
| Labels unreadable over the hero | Clear variant with no dimming layer, or no adaptive flip |
| Corners look pinched or flared | Nested radius guessed instead of derived |
| Visible seam under the toolbar | Single blur with a gradient mask instead of progressive blur |
| Everything competes, nothing reads as primary | Glass in the content layer, or more than one tinted element |
| Fine on desktop, janky on phone | Too many glass elements, or animated blur |
| Unusable with accessibility settings on | The media queries were never written |
