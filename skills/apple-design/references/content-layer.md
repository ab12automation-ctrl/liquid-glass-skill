# The content layer

Read this when the screen is mostly *content* — a table, a list, a catalogue, an
article, a dashboard. Which is most screens. `liquid-glass.md` covers the layer
that floats; this covers the one underneath, where the product actually lives.

Two failures this file exists to prevent, both found in real review:

- *"The chrome looks Apple, the table doesn't."* The glass got all the attention
  and the content layer was left as generic web furniture.
- *"It's not using the Liquid Glass."* The material was applied correctly but the
  page had nothing behind it worth refracting, so it read as a white pill.

## Contents

- [Glass needs something to bend](#glass-needs-something-to-bend)
- [Depth without glass](#depth-without-glass)
- [Lists and tables](#lists-and-tables)
- [Numbers](#numbers)
- [Cards and collections](#cards-and-collections)
- [Typography of content](#typography-of-content)

## Glass needs something to bend

The material's whole job is bending light that passes through it. Over a flat
light background there *is* no light to bend — no colour, no luminance
variation, no edges — so a correctly implemented glass bar renders as a white
capsule with a faint shadow. Nothing is broken; there is simply nothing there.

This is the most common reason a technically correct implementation gets the
reaction "it's not using Liquid Glass." Diagnose it by asking what is behind the
glass at rest, then pick the honest fix:

| What's behind the glass | Do this |
|---|---|
| Photography, video, artwork, a rich gradient | Nothing — this is what the material is for. Turn on the adaptive flip. |
| Dense text or data scrolling under the bar | Also fine. Lean on the scroll edge effect and the shadow deepening — that *is* the effect here, and it's subtle by design. |
| A flat light page with a little grey | The material has no material to work with. Give the content layer something (a tinted section, a hero image, a colour field behind the bar), **or** accept quiet chrome and stop trying to force presence out of transparency. |
| Nothing — an empty or near-empty page | Don't float a glass bar at all. Use a plain toolbar until there's content to float over. |

When the page must stay flat and the chrome still needs presence, the answer is
**thickness, not opacity tricks**: use `lg-lg` (thicker material, deeper shadow,
stronger rim) rather than raising `--lg-veil-a` on a small bar, which just makes
a grey pill. And give the bar physical presence — a 44px capsule floating in an
ocean of white reads as an afterthought; 52–64px with real internal padding
reads as a control surface.

The deeper point: Apple's glass looks spectacular in Photos, Music and Maps
because those apps are *full of content*. The material is a frame around
something. If the something is missing, no amount of material fixes it — and
that's a content-layer problem to solve, not a glass problem.

## Placeholders and empty states — the one place glass belongs in content

The rule is that glass stays out of the content layer. A **placeholder is not
content yet**, and that distinction is worth using rather than working around.

An empty photo frame, an unfilled avatar, a card awaiting data, a drop target, a
skeleton row — these are surfaces waiting for something, and the material reads
beautifully on them: the frame refracts the page behind it, and the moment a real
photograph lands it becomes content and the glass goes away. That is coherent
with the system rather than an exception to it, and it is the honest answer when
someone looks at a wall of grey rectangles and says "these should be Liquid
Glass" — they are right, because those rectangles are not photographs, they are
placeholders.

Two conditions, or it does nothing:

- **Give the page a backdrop.** Glass placeholders over flat white are white
  boxes. A gradient field, a soft colour wash, a blurred hero — something for the
  frames to bend.
- **Keep them quiet.** They are still in the content layer's *position*, so use
  the regular variant, no tint, and no per-card shadow competing with the chrome.
  A grid of glass placeholders should read as one field of surfaces, not as forty
  floating buttons.

When the real content arrives, the frames become solid — image edge to edge,
concentric radius, no material. If the design is only good with the placeholders
in, it isn't finished.

## Length and rhythm

A one-page site is not a list of every section you can think of. Six full-height
sections stacked is roughly seven viewport-heights of scrolling, and it reads as
long regardless of how good each section is.

- **Earn each section.** If two sections make the same point, they are one
  section.
- **Vary the height.** Full-viewport for the hero, then let the rest breathe at
  their natural size. A page where every band is 100vh feels like homework.
- **Never wrap the page in an inner scroll container** to get an effect working —
  see `web.md`. The document should scroll.
- **Watch for dead space** at the seams: a section with generous top padding
  following one with generous bottom padding produces a gap nobody designed.

## Depth without glass

The content layer still has hierarchy; it just expresses it with other tools.

- **Background levels, not arbitrary greys.** Primary for the overall view,
  secondary for groups within it, tertiary for groups within those. Name them by
  role so they flip with the appearance.
- **Standard materials** (`ultraThin` → `thick`, or a semi-opaque surface plus a
  modest blur on the web) for structure *inside* content — a pinned header, a
  sidebar's inner section. Thicker gives better contrast for fine text; thinner
  keeps people oriented.
- **Hairlines, not borders.** Separation in this system is a 0.5px separator at
  low alpha, or a change of background level. A 1px solid grey border around
  everything is the single most reliable way to make an interface look like a web
  admin panel rather than an Apple app.
- **Soft, layered shadows** instead of outlines when something must lift.
- **Space is a structural element.** Rows, sections and forms got *larger* in
  2025 — more row height, more padding. Crowding reads as cheap far faster than
  any colour choice.
- **Corner radii track the system**, so sections inside a card use a concentric
  radius rather than a smaller guessed one.

## Lists and tables

This is where a "platform" screen lives or dies, and where generic patterns show
up most. The 2025 updates are concrete:

- **Rows are taller and padded more.** Give a two-line row real breathing room;
  the old dense 32–36px row reads as dated.
- **Sections have an increased corner radius** matching the controls around them,
  and sit on the secondary background rather than being outlined.
- **Section and column headers are title-case, not uppercase.** The system stopped
  rendering them in caps regardless of what you pass. Uppercase + wide tracking is
  now a tell. Use nouns or short noun phrases, no ending punctuation.
- **Separators are hairlines and inset** to align with the row's text, not
  full-bleed 1px lines.
- **Selection is a full-row treatment** — a tint or fill across the row — not a
  border or an outline.
- **Trailing chevron for navigation**, in a tertiary colour. It's a disclosure
  indicator, not decoration; use an info button only to reveal more about the
  row, never for navigation.
- **Two-line rows carry a primary and a secondary line** — name over context,
  title over location. This is what makes a list feel considered rather than a
  spreadsheet dump.
- **Text stays succinct** so rows don't wrap. If an item needs a paragraph, list
  the titles and put the body in a detail view.
- **Pinned headers use the hard scroll edge effect**, so the header separates from
  the rows scrolling beneath it without a heavy divider.
- **A table is for text.** Items that vary widely in size, or lots of imagery,
  belong in a collection instead.

Desktop-specific: let people sort by clicking a column heading (clicking an
already-sorted column reverses it), let them resize columns, and consider
alternating row backgrounds in a wide multi-column table so the eye can track a
row across it. Use an outline view, not a table, for hierarchy.

Status and state in a row: carry it with **text plus a shape**, not colour alone —
a filled dot, a ring, a diamond. It survives colour blindness, increased contrast,
and a greyscale screenshot.

## Numbers

Money and metrics are most of what a business screen shows, and they are usually
the least considered part of it.

- **Tabular figures** (`font-variant-numeric: tabular-nums`) for any column of
  numbers, so digits align down the column.
- **Right-align numerics**, left-align text. A right-aligned amount column with
  tabular figures is instantly readable; a left-aligned one never is.
- **The unit is secondary.** "1 250 €" with the amount in the row's primary style
  and "на месец" beneath it in a secondary style beats cramming both into one line.
- **Don't colour a number just because it's a number.** Colour marks exception —
  overdue, negative, expiring — and always alongside a word.

## Cards and collections

- A collection is for groups of items that scroll on and off screen — photos,
  products, videos. Consistent spacing, little text on the items themselves.
- Group by a theme people already hold in their head: time (recent, seasonal),
  progress (drafts, continue), or pattern (related, same style).
- **Cards are content, so they are solid.** Depth comes from the background level
  and a soft shadow. Glass on a card grid is the classic mistake — it multiplies
  the expensive effect across dozens of elements and flattens the hierarchy that
  makes the chrome readable.
- Nested artwork takes a concentric radius from its card.

## Typography of content

The chrome should feel native; the content is where a brand gets to speak. That
split is what lets an Apple-systems product still look like itself.

- **One display face, one text face.** More than two obscures hierarchy.
- **Bolder and left-aligned** is the 2025 direction — particularly for titles,
  alerts and onboarding.
- **Use the scale, not eyeballed sizes.** A title that's "about 26-ish" next to a
  body of "15 or so" is what makes a layout feel unresolved.
- **Long-form text wants a measure of 60–75 characters**, and more leading than a
  UI label.
- **Test the hierarchy against reality**: longer strings, another language, a
  larger text size. If the design only works at the length you typed, it doesn't
  work.
