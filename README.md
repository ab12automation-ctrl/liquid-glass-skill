# apple-design — a Claude Code skill for Liquid Glass

Apple's design system, turned into something Claude can build with: the two-layer
model, the material as it actually works, shape geometry, and the accessibility
fallbacks the browser doesn't give you.

Unofficial. Not affiliated with Apple — see [`NOTICE.md`](skills/apple-design/NOTICE.md).

![Liquid Glass over a media hero](docs/images/hero.png)

## Liquid Glass is not a blur filter

It bends and concentrates light instead of scattering it. That is why controls can
be far more transparent than an old blur and still read as objects — legibility
comes from optical definition at the edges, not from opacity. Reproduce it as
`backdrop-filter: blur()` and you get a grey rectangle, which is why most
imitations look cheap.

The bundled CSS implements it as five stacked layers: frost and saturation, rim
refraction concentrated where a real lens bends most, a specular highlight, a tint
that maps colour onto the backdrop's luminance, and a shadow that deepens over text
and lightens over flat ground.

![Material closeup](docs/images/material.png)

## What it changes

|  | Without | With |
|---|---|---|
| Accessibility | `prefers-reduced-motion` only | reduced transparency, increased contrast and reduced motion, all firing |
| Emphasis | three competing primary buttons | exactly one tinted action |
| Chrome vs content | glass and content blur together | a functional layer that floats, a content layer that stays solid |
| Nested corners | guessed radii | derived from the parent, so nothing reads pinched |

Measured across three build tasks, with and without the skill: **96% vs 61%** on
objective checks. The full method, prompts and per-assertion results are in
[`evals/`](skills/apple-design/evals/).

## The content layer matters as much as the glass

A glass toolbar over a table of 1px-bordered rows with uppercase headers reads as
two different products stacked on each other — and the table is most of the screen.

![Dashboard](docs/images/dashboard.png)

Hairline separators instead of borders, background *levels* instead of arbitrary
greys, taller rows, title-case headers, selection as a full-row fill, tabular
right-aligned numerals, state carried by shape **and** word so it survives
greyscale.

## Glass needs something to bend

Over a flat white page there is no colour and no luminance variation, so a
perfectly correct glass bar renders as a white capsule. Nothing is broken — there
is nothing behind it. Give the content layer something, or accept quiet chrome and
take presence from thickness rather than a heavier veil.

![Gallery with glass placeholders](docs/images/gallery.png)

*(Above: empty photo frames carrying the material — a placeholder is not content
yet, which is the one place glass belongs below the functional layer. When the real
photograph lands it becomes content: solid, edge to edge, no material.)*

## Install

**As a plugin, from inside Claude Code.** Run these **one at a time** — the first
opens a prompt, and pasting both together makes it read the second line as the
marketplace address:

```
/plugin marketplace add ab12automation-ctrl/liquid-glass-skill
```

then, once the marketplace is added:

```
/plugin install apple-design@liquid-glass-skill
```

**Or copy the skill folder:**

```bash
git clone https://github.com/ab12automation-ctrl/liquid-glass-skill.git /tmp/apple-design-skill
cp -R /tmp/apple-design-skill/skills/apple-design ~/.claude/skills/     # personal
cp -R /tmp/apple-design-skill/skills/apple-design .claude/skills/       # this project only
```

Or grab the packaged `.skill` from [Releases](../../releases).

Then just describe what you're building — "a storefront that feels like an Apple
product page", "a floating filter bar over this grid", "make this table look like
it belongs to the same app as the chrome".

`skills/apple-design/scripts/audit.mjs` needs Node 18+. Nothing else has dependencies.

## Verified, not asserted

| | |
|---|---|
| Chrome 151 · Safari 26.5.2 · Firefox 153 | material, tint blending, rim mask, concentric radii, all three `prefers-*` fallbacks |
| SwiftUI | every documented symbol type-checks against the macOS 26 SDK (Swift 6.3.3, zero errors; a deliberately fake modifier fails, so the check discriminates) |
| Triggering | 12/12 build-shaped queries classified correctly — six that should reach for it did, six adjacent ones didn't |
| Source overlap | ~2% of prose shares any 8-word sequence with Apple's documentation; longest is a 26-word factual table |

Re-run any of it from [`evals/verify/`](skills/apple-design/evals/verify/). Not verified: native
*behaviour* — no view has been rendered on a device or simulator.

## Nine defects it found in itself

Every one came from building with it, not from re-reading it, and every one would
have passed a code review and a screenshot of the happy path:

- `--radius-concentric` declared in `:root` resolved to `0` — every nested corner
  silently square
- the tint blend sat on the rim pseudo-element — a coloured outline around a dark
  button instead of stained glass
- three separate accessibility fallbacks lost on specificity, so Reduce
  Transparency changed nothing; `scripts/audit.mjs` now has a machine check for
  that entire class
- an index signature in the React props widened `as` to `unknown` — three
  `tsc --strict` errors
- `liquid-glass.js` was an ES module, so any page opened from disk was dead
- the scroll edge effect required an element scroller, which pushed builds into
  wrapping the whole page in `overflow-y: auto` and breaking scroll restoration
- the YAML frontmatter was invalid — an unquoted colon inside the description

## Pairs with `frontend-design`

They own different layers, and the split is the same one Apple's system draws.
`frontend-design` sets the brand character of the **content** — be bold there. This
skill governs the **chrome** — be disciplined there.

## Licence

Original code and prose: [MIT](LICENSE). The design guidance it describes belongs
to Apple — see [`NOTICE.md`](skills/apple-design/NOTICE.md).
