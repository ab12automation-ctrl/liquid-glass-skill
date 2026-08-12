# Liquid Glass — the material in full

Source: Apple HIG *Materials*, *Color*; Technology Overviews *Liquid Glass* / *Adopting
Liquid Glass*; WWDC25 sessions 219 (*Meet Liquid Glass*) and 356 (*Get to know the new
design system*).

## Contents

- [What it actually is](#what-it-actually-is)
- [Anatomy: the stacked layers](#anatomy-the-stacked-layers)
- [Dynamics: how it behaves](#dynamics-how-it-behaves)
- [Adaptivity: how it changes](#adaptivity-how-it-changes)
- [Variants: regular and clear](#variants-regular-and-clear)
- [Scroll edge effects](#scroll-edge-effects)
- [Tinting](#tinting)
- [Where it goes and where it must not](#where-it-goes-and-where-it-must-not)
- [Accessibility modifiers](#accessibility-modifiers)
- [Standard materials](#standard-materials-the-content-layer)

## What it actually is

A digital meta-material that **bends and concentrates light in real time**, rather than a
material copied from the physical world. The distinction is load-bearing. Previous system
materials (iOS 7 blurs, macOS vibrancy) *scattered* light — they diffused what was behind
them. Liquid Glass *lenses* it: it warps and refracts the backdrop the way a transparent
object does, which is how our eyes read presence, motion and form in the real world without
being told.

That's why it can be far more transparent than an old blur and still read as a distinct
surface. Legibility comes from optical definition at the edges, not from opacity.

The second half of its character is liquid: it flexes, energizes with light on touch, and
moves in tandem with interaction with a gel-like give. Visuals and motion were designed as
one thing; separating them produces something that looks right in a screenshot and feels
dead in the hand.

The forms are rounded and floating, sized to nest into the rounded corners of modern
hardware and shaped to relate to the geometry of fingertips.

## Anatomy: the stacked layers

The material's quality comes from layers that adapt independently, not from any one effect.
Reproducing fewer of them is exactly what makes an imitation look flat:

1. **Highlights.** The material lives in a lit environment. Light sources produce specular
   highlights that respond to the element's geometry, travel around its silhouette during
   transitions (lock/unlock), and on some elements respond to device motion.
2. **Refraction / lensing.** Concentrated at the rim, where a real lens bends most. This is
   the layer that communicates "there is a physical object here."
3. **Blur / frost.** Softens and separates. Adapts in strength — as text scrolls beneath, the
   material works harder.
4. **Tint / luminosity.** Continuously balanced: enough to hold the foreground readable,
   never more than that, so the content underneath stays as visible as it can.
5. **Shadow.** Grounds the element. Opacity **increases over text** and **decreases over a
   solid light background**, so separation is strongest exactly where it's needed. On larger
   elements light reflects, scatters, and bleeds into the shadow.

On big surfaces there is a sixth behavior: ambient spill. Colorful content near a sidebar
subtly casts onto its surface, reinforcing elevation and context.

## Dynamics: how it behaves

- **Materializing, not fading.** Elements appear and disappear by gradually modulating the
  light-bending, preserving the material's optical integrity throughout. A cross-fade breaks
  the illusion — a lens doesn't dissolve.
- **Flex on interaction.** It instantly flexes and energizes with light, communicating a
  transient, malleable nature. Interaction illumination starts under the fingertip and
  spreads through the element **and onto nearby glass elements**.
- **Lift on touch.** Elements can lift *into* glass temporarily during interaction — slider
  and toggle knobs do this. The resting state stays visually quiet; it comes alive on contact.
  For a slider this is functional: the transparent lens lets you read the value underneath it.
- **Morphing between states.** Moving between sections of an app, glass morphs between the
  controls of each context, maintaining the fiction of one continuous floating plane. Opening
  a menu from a toolbar button, the button *pops open* into the menu — the content appears
  where you tapped, with a visible relationship between trigger and result.
- **Recede on defocus.** When a window loses focus on Mac or iPad, its glass shifts appearance
  and visually recedes, guiding attention elsewhere.

## Adaptivity: how it changes

The material's primary goal is to stay visually clear and defer to the content underneath,
while constantly adjusting to guarantee legibility and separation.

**By backdrop.** Unlike older materials with a fixed light or dark appearance, each layer
adapts continuously to what is behind it: shadows grow more prominent as text scrolls under;
tint amount and dynamic range shift; and when needed it switches wholesale between light and
dark independently of the app's own appearance.

**By size.** When glass flexes to a larger size — a menu opening from a toolbar button — its
characteristics change to simulate thicker, more substantial material: deeper and richer
shadows, more pronounced lensing and refraction, softer light scatter. This is not decoration;
the added depth is what makes content *inside* the glass element legible.

**By element scale, for the light/dark flip.** Small elements (navigation bars, tab bars,
buttons) flip between light and dark based on the backdrop. Large ones (menus, sidebars,
sheets) adapt but **do not flip** — the surface area is too big and the transition would be
distracting. Symbols and labels on the material mirror whatever the glass does, to maximize
contrast. On the regular variant, content placed on it gets this treatment automatically.

**By platform.** The same principles apply across iPhone, iPad and Mac; glass controls nest
into the rounded corners of windows, maintaining concentricity. Sidebar and tab bar are now
one navigational idea that scales with the canvas rather than two separate components.

## Variants: regular and clear

Never mix them in one interface — they have different characteristics and different jobs.

**Regular.** All the visual and adaptive effects. Legible regardless of context. Works at any
size, over any content, and anything can be placed on top of it. Use it when the backdrop
might create legibility problems, or when the component carries significant text — alerts,
sidebars, popovers, menus. This is the default.

**Clear.** No adaptive behavior. Permanently more transparent, letting the richness of the
content underneath come through and interact with the glass. It **requires a dimming layer**
to make symbols and labels legible. Use only when all three conditions hold:

1. the element sits over media-rich content (photo, video),
2. the content layer won't be harmed by a dimming layer,
3. what sits on top of the glass is bold and bright.

Dimming: roughly **35% black** behind the component if the underlying content is bright. If
the content is already dark — or you're using standard media playback controls that bring
their own dimming — skip it. For elements with a small footprint, use *localized* dimming so
the surrounding media keeps its full vibrancy.

## Scroll edge effects

These work in concert with glass to keep the boundary between UI and content legible, and
they replace hard dividers and hairlines.

They are **not decorative**, and not overlays: they don't block or darken. As content begins
to scroll beneath a glass element, the effect gently dissolves that content into the
background — lifting the glass visually above the moving content and keeping floating titles
clear. When darker content scrolls under and the glass flips to its dark style, the effect
switches to a subtle *dimming* instead, again preserving contrast.

Two styles:

- **Soft** — the default, a gradual fade. Right for iOS and iPadOS, and for interactive
  elements like buttons and inputs using glass.
- **Hard** — a uniform effect applied across the full height of the bar and any pinned
  accessory view, producing a stronger, more opaque boundary. Mostly macOS. Use when you need
  extra separation between a pinned accessory (column headers, table headers) and the content
  scrolling below.

Rules: apply **one per view**; don't mix or stack the two styles; only use one where floating
UI elements actually overlap scrolling content. In split-view layouts each pane may have its
own — keep them consistent in height so they align.

## Tinting

Tinting exists to mark a **primary action**, not to add brand color.

Selecting a color generates a range of tones mapped to the brightness of the content beneath
the element. It draws on how colored glass behaves in reality: hue, brightness and saturation
shift with the backdrop without straying from the intended color. This both preserves the
material's physicality and *improves* contrast, because the tint tracks the backdrop instead
of fighting it.

- A solid opaque fill instead of mapped tinting reads as completely flat and breaks the
  material's character — the single most visible tell of a bad imitation.
- Apply color to the **background** of the control, not to its symbol or label.
- Don't tint the backgrounds of multiple controls.
- Tinting composes with every other glass behavior, so there's no reason to hand-roll it.

By default glass has no color of its own and takes it from the content behind. Larger
elements like sidebars appear more opaque to preserve legibility over complex backgrounds.

## Where it goes and where it must not

**Yes:** the navigation layer floating above content — toolbars, tab bars, sidebars, sheets,
popovers, menus, floating action bars, the knob of a slider or toggle *during* interaction.

**No:**

- The content layer. A glass table view competes with the real chrome and muddies hierarchy.
  Use standard materials or solid surfaces there.
- Stacked on other glass. For elements sitting on top of glass, use fills, transparency and
  vibrancy so they read as a thin overlay that is part of the material.
- Everywhere. It seeks to bring attention to underlying content; overusing it on custom
  controls distracts from exactly what it's meant to reveal. Limit it to the most important
  functional elements.
- Intersecting content at rest. On first launch or at scroll top, reposition or scale content
  so it doesn't collide with the glass.

Also drop the habits the old system required: extra backgrounds and borders added to bars and
buttons to give them weight. Under this system emphasis comes from **layout and grouping**,
not decoration, and those customizations now fight the material.

## Accessibility modifiers

These act on the material's layers without destroying it, and on Apple platforms they apply
system-wide automatically. On the web you implement them yourself — see `web.md`.

- **Reduced Transparency** — glass becomes frostier and obscures more of what's behind it.
- **Increased Contrast** — elements become predominantly black or white, highlighted with a
  contrasting border.
- **Reduced Motion** — effect intensity drops and the elastic properties are disabled.

Users can also choose a preferred look for Liquid Glass in system settings, which changes how
the variants appear. Test custom elements, colors and animations against every combination.

## Standard materials (the content layer)

Glass is one of two material families. The other — standard materials — conveys structure
*within* the content layer, beneath the glass.

iOS/iPadOS provide four thicknesses: ultra-thin, thin, regular (default), thick. Thicker is
more opaque and gives better contrast for text and fine detail; thinner is more translucent
and helps people keep their bearings by showing what's behind. Choose by **semantic purpose
and recommended usage**, never by the apparent color it happens to produce — system settings
change that.

Use vibrant colors on top of materials rather than fixed ones, so contrast holds up in every
context. On the web the equivalent is a semi-opaque surface color plus a modest blur, with
text colors defined per surface — never a fixed hex chosen against one screenshot.
