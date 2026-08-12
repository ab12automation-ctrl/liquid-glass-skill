# The design system — shapes, type, color, layout, continuity

Source: WWDC25 session 356 (*Get to know the new design system*), session 359 (*Design
foundations from idea to interface*); HIG *Layout*, *Typography*, *Color*, *Dark Mode*,
*Design principles*, *Accessibility*.

## Contents

- [Shapes and concentricity](#shapes-and-concentricity)
- [Typography](#typography)
- [Color](#color)
- [Layout and spacing](#layout-and-spacing)
- [Structure: how to organize a screen](#structure-how-to-organize-a-screen)
- [Continuity across sizes](#continuity-across-sizes)
- [Icons and symbols](#icons-and-symbols)
- [Design principles worth keeping in view](#design-principles-worth-keeping-in-view)

## Shapes and concentricity

Apple's hardware has a consistent bezel, and that curvature now drives the UI. Shapes align
in curvature, size and proportion so there's a unified rhythm between what you hold and what
you see. Underneath it is one idea: **shapes share a center**.

Align radii and margins around a shared center and shapes nest comfortably inside each other.
To preserve optical balance, views are mathematically centered when that reads correctly and
deliberately offset when it doesn't — trust the eye over the calculator on the last few pixels.

**Three shape types. Every container is one of them:**

| Type | Radius | Use for |
|---|---|---|
| **Fixed** | Constant | Standalone surfaces whose parent is unknown or irrelevant |
| **Capsule** | Half the height | Bars, buttons, sliders, switches, grouped rows, standout actions |
| **Concentric** | Parent's radius − padding | Anything nested inside another rounded container |

```css
.card       { --radius-outer: var(--radius-card); --pad: var(--sp-3);
              border-radius: var(--radius-outer); padding: var(--pad); }
.card > img { border-radius: max(0px, calc(var(--radius-outer) - var(--pad))); }
```

The arithmetic has to sit on the **child**, in an ordinary property. A `:root`
custom property holding that calc resolves against `:root`'s own values and
computes to `0px`, so every nested corner goes square without a single warning.
`tokens.css` ships it as a `.concentric` class.

The capsule's geometry naturally supports concentricity, which is why it recurs throughout
the system — the mirrored proportions of sliders and switches, and echoed in bars, buttons
and the rounded corners of grouped tables.

**Diagnosing bad corners.** If something feels off, look for corners that read *pinched* (inner
radius too small — the child looks squeezed) or *flared* (inner radius too large — the child's
curve outruns its parent). Both create visual tension. The fix is almost always that the
child needs a concentric radius instead of a guessed one. The usual offenders:

- **Nested containers** — artwork inside a card, an image inside a tile.
- **Near device or window edges** — on phone widths, use a capsule with extra margin to create
  breathing room at the screen edge; on iPad/Mac widths, use a concentric shape aligned to the
  window edge.
- **Components that live both nested and standalone** — give them a concentric radius with a
  fallback: the concentric value applies when nested, the fallback when it stands alone.

**Density.** Capsules bring focus and clarity to touch-friendly layouts. In dense desktop
environments they're best reserved for standout actions — mini, small and medium controls stay
rounded rectangles, which fit compact high-density layouts like inspector panels. Large
controls use capsules, alongside an extra-large size that uses glass for emphasis in more
spacious areas. Used together they create hierarchy across complex desktop layouts.

**Harmonize, don't clash.** Think of it like playing in the same musical key: your own
components should complement the system's rhythm and tone. Using the three shape types is
what keeps a custom design system aligned with the platform.

## Typography

Typography in this release is **bolder and left-aligned**, which improves readability at the
moments that matter most — alerts, onboarding, empty states.

**Sizes people can actually read.** Defaults and minimums per platform:

| Platform | Default | Minimum |
|---|---|---|
| iOS, iPadOS | 17 pt | 11 pt |
| macOS | 13 pt | 10 pt |
| tvOS | 29 pt | 23 pt |
| visionOS | 17 pt | 12 pt |
| watchOS | 16 pt | 12 pt |

Weight affects legibility as much as size: prefer Regular, Medium, Semibold and Bold, and
avoid Ultralight, Thin and Light — especially at small sizes. A thin custom face needs to run
larger than these minimums to stay readable.

**Use a text-style scale rather than eyeballing sizes.** A text style bundles weight, size and
leading for a purpose (body is tuned for comfortable multi-line reading; headline is tuned to
separate a heading from what surrounds it). Together they form a hierarchy you express content
importance with, and they scale proportionally when someone changes their text size.

The shape of the platform scales, rather than their exact numbers: a desktop body
size around 13pt with roughly 1.25 leading, titles stepping up in small increments
(about 15 · 17 · 22 · 26), captions bottoming out near the platform minimum, and an
emphasized weight defined for every step so a heading can gain weight without
changing size. iOS runs the same shape one notch larger, with a 17pt body.

Apple publishes the exact per-platform tables in Apple Design Resources and warns
against hard-coding them, since they shift between releases — so treat them as
something to look up rather than to memorise. `tokens.css` ships a web scale built
on these proportions.

The iOS scale runs larger (17 pt body) with the same shape of hierarchy. `assets/tokens.css`
ships a web scale built on these proportions. For pixel-exact platform tables, Apple Design
Resources is the authority — don't invent numbers and call them Apple's.

**Minimize the number of typefaces**, even in a highly customized interface. Mixing several
obscures hierarchy and makes the design read as internally inconsistent. On the web, one
display face plus one text face is plenty; the system voice is SF (San Francisco), with New
York as the serif companion — on web, `-apple-system`/`system-ui` gets SF on Apple devices.

**Scaling text is not just about size.** When someone picks a larger size, they want the
content they care about bigger — not every word on screen. Keep tab titles and chrome stable
while body content grows. Grow meaningful icons alongside text. Keep truncation minimal. At
large sizes, switch inline layouts (label beside value) to stacked ones and reduce column
counts, because horizontal crowding is what actually breaks. Keep the hierarchy identical at
every size — primary elements stay near the top so people don't lose them.

**Legibility over imagery.** When text overlays a photo, add a subtle gradient or blur behind
it. This is also the correct place for a scroll edge effect or a dimming layer — clarity wins
over purity of the image.

## Color

**Semantic before literal.** System colors are named for purpose (`label`,
`secondarySystemBackground`, `separator`), not appearance, so they adapt automatically to
light/dark, increased contrast, and vibrancy. Don't redefine their meanings — a separator
color used as text color will look wrong the moment the appearance changes. On the web, build
the same semantic layer: name tokens by role, not by hue.

**Four values per custom color**, always: light, dark, increased-contrast light,
increased-contrast dark. The increased-contrast variants must be *significantly* more
differentiated, not a nudge. Even an app that ships in a single appearance mode needs both
light and dark values, because glass adapts independently.

**Hierarchy through background levels.** iOS defines primary/secondary/tertiary backgrounds:
primary for the overall view, secondary for groups within it, tertiary for groups within those.
Mirror that structure rather than picking arbitrary greys.

**Consistency of meaning.** Don't use one color for two things. If your brand color signals
"interactive," don't also use it to style non-interactive text.

**Never color alone.** Anything conveyed by color must also be conveyed by text, shape or
symbol — for color blindness, for contrast settings, and for glare on a phone outdoors.

**Test in the real world.** Colors look darker and more muted in bright surroundings, brighter
and more saturated in the dark. Translucency shifts neighboring colors too — a color behind or
applied to a glass bar is not the color you picked.

The system palette (light / dark) as a proportion reference — red 255,56,60 / 255,66,69 ·
orange 255,141,40 / 255,146,48 · yellow 255,204,0 / 255,214,0 · green 52,199,89 / 48,209,88 ·
mint 0,200,179 / 0,218,195 · teal 0,195,208 / 0,210,224 · cyan 0,192,232 / 60,211,254 ·
blue 0,136,255 / 0,145,255 · indigo 97,85,245 / 109,124,255 · purple 203,48,224 / 219,52,242 ·
pink 255,45,85 / 255,55,95 · brown 172,127,94 / 183,138,102. Use these to calibrate *saturation
and lightness* for a brand palette — don't hard-code them as your palette unless the brief is
literally "look like Apple." Apple's own guidance is not to hard-code them at all, because the
values shift between releases.

## Layout and spacing

- **Group related items**; give essential information enough space to be found.
- **Place items to convey relative importance**, and align components so the eye can scan.
- **Differentiate controls from content** — the whole two-layer model depends on it.
- **Extend content to fill the screen or window.** Under this system, content runs edge to
  edge and the glass floats over it. Scroll views extend beneath sidebars by default so
  carousels glide through uninterrupted.
- **Background extension effects** let a hero image or tinted surface expand *behind* a
  sidebar — mirroring adjacent content and blurring it — so the layout feels full-width while
  the visual stays centered. Layer text and controls above it to avoid distortion. Apply per
  view, so some sections extend and others don't.
- **Use progressive disclosure.** Show enough to start, reveal more on interaction. When the
  revealed screen opens, arrange its content the same way as the screen it came from, so it
  reads as an expansion rather than a new place.
- **Respect safe areas**; keep controls and critical information away from the bottom edge of
  a window; avoid content under a camera housing.
- **Avoid full-width buttons in games**; on app screens, full-width primary actions are fine
  and often correct on phone widths.
- **Defer switching to a compact layout as long as possible** while resizing, and make the
  transition smooth. Support arbitrary window sizes rather than a few presets.

## Structure: how to organize a screen

A screen works when three questions answer themselves instantly:

1. **Where am I?** — a title, in a toolbar, at the top. Not a menu (vague and unpredictable),
   not branding (looks nice, communicates nothing, and gets skipped along with whatever sits
   next to it).
2. **What can I do here?** — screen-specific actions, in the toolbar, using recognizable
   symbols. Space is limited, so only what's essential.
3. **Where can I go from here?** — clear next steps, so there's no hesitation.

Get there by writing down everything the product does — features, workflows, nice-to-haves —
without judging; then imagining when and where someone actually uses it; then cutting what
isn't essential, renaming what isn't clear, and grouping what belongs together. You can't
communicate a purpose in an interface that you haven't sharpened first.

**Tabs are for navigation, never for actions.** A primary action ("Add") does not belong in a
tab bar; move it into the section where it's used. Every extra tab is another decision and
makes the product look more complex than it is.

**Group content by a theme people already think in:** by time (recent, continue watching,
seasonal), by progress (drafts, resume where you left off), or by pattern (related items,
same style or genre). Surfacing relationships turns a quick browse into exploration. These
work even for content that isn't visual and doesn't change often — they cut choice overload
and make the product feel one step ahead.

**Match the display to the content.** A grid for two items wastes space and handles long text
badly; a list scans faster and fits more. Use a collection for many images with consistent
spacing and little text on the items.

**Hierarchy is the first thing to check.** Squint at the screen: whatever you see first should
be what matters most. If your eye goes straight past the important thing to a colorful block
below it, the hierarchy is wrong regardless of how good each piece looks. Fix it with size,
position and contrast, then verify it survives longer text, another language, and a larger
text size.

## Continuity across sizes

When someone moves between devices or resizes a window, they're continuing the same task, not
starting over. That means designing the anatomy of the product **once** and letting platform
variation be an expression of the shared framework rather than an exception to it.

- **iPhone** — zoomed in, narrow, vertical.
- **iPad** — the middle of the stack, bridging focused utility and spacious depth. This is
  where a design learns to scale.
- **Mac** — wide, expansive canvas.

Practical consequences:

- Content that's intentionally grouped stays grouped as the layout adapts.
- The same symbol means the same thing everywhere; repetition is what builds familiarity.
- Components need a **shared anatomy** — the same pieces in familiar placements. A macOS popup
  menu and an iOS context menu don't look alike, but both carry a selection indicator, icon,
  label and accessory item.
- Where structure shifts, **behavior fills the gap**: tab bars, segmented controls and sidebars
  all signal selection, navigation and state consistently, giving the same function and
  feedback cues regardless of form.
- Sidebar and tab bar are one navigational idea that scales with the canvas, not two components.

## Icons and symbols

- Prefer a symbol library (SF Symbols natively; a coherent single-family icon set on web) so
  weights match adjacent text automatically and everything scales with type size.
- Bars and menus now lean on **symbols over text**. Populate menus with symbols where it aids
  recognition.
- **When there's no clear shorthand, use a text label.** A pencil might mean annotate; a
  checkmark might mean confirm; "Select" and "Edit" have no unambiguous glyph. Guessing costs
  more than a word.
- For a group of closely related actions (several ways to copy), use the symbol **once** to
  introduce the group and let text carry the distinctions. Don't invent near-identical variants.
- Don't mix text and icons across items that share a background — they read as one control.
- Interface icons: recognizable, highly simplified, visually consistent with each other,
  weight-matched to adjacent text, vector format, and always with an accessibility label.

App icons under this system are **layered** — background plus one or more foreground layers —
and the system applies reflection, refraction, shadow, blur and highlights. Design implications:
prefer solid, filled, overlapping semi-transparent shapes; frontal, flat-ish views over
realistic 3D perspective (it competes with the material); rounder corners and bolder line
weights over sharp edges and thin lines (light needs to travel along an edge); fewer
overlapping layers; and strip baked-in effects like drop shadows and bevels, since the system
adds its own. Prefer soft light-to-dark gradient backgrounds over pure white or black.

## Design principles worth keeping in view

From the HIG's own list, the ones that most often change a decision:

**Stay out of the way.** **Include just what's necessary.** **Establish hierarchy.**
**Preserve a person's context.** **Keep visuals and interactions consistent.** **Provide clear
feedback.** **Design for everyone.** **Don't mistake delight for decoration.** **Consider the
whole.**

That last pair is the standard to hold glass to. The material is delightful; that is not a
reason to apply it to one more thing.
