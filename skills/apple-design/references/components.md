# Components

Per-component rules, condensed from the HIG. Read the entry for what you're
building. Everything here assumes the two-layer model from `liquid-glass.md`.

## Contents

- [Toolbars](#toolbars) · [Tab bars](#tab-bars) · [Sidebars](#sidebars)
- [Sheets and modals](#sheets-and-modals) · [Menus](#menus) · [Buttons](#buttons)
- [Search](#search) · [Scroll views](#scroll-views) · [Lists and collections](#lists-and-collections)
- [Web markup patterns](#web-markup-patterns)

## Toolbars

The toolbar answers *where am I* and *what can I do here* — the two questions a
screen must answer instantly. That's why a title beats a menu (vague and
unpredictable) and beats branding (looks nice, communicates nothing, and gets
skipped along with whatever sits next to it).

- **Give every screen a real title.** Concise, the name of the screen, not the app
  name. A large title helps people stay oriented as they navigate and scroll.
- **Choose items deliberately; overcrowding is the default failure.** If it feels
  crowded, that's the cue to remove things, not to shrink them. Push secondary
  actions into a More menu.
- **Group by function and frequency.** Related actions go together. Keep groupings
  and placement consistent across platforms. Minimize the number of groups.
- **Don't group symbols with text** — "Select" next to a share icon reads as one
  button. Text buttons sit in their own container.
- **Keep navigation and critical actions (Done, Close, Save) in their own visually
  distinct section.** The primary action stays separate and appears tinted — a
  blue checkmark on iOS/iPadOS, a prominent text button on macOS.
- **Prefer symbols over text** for common actions, to declutter. Every icon still
  needs an accessibility label, whatever the interface shows.
- **Stop adding backgrounds and borders** to give buttons weight. That was correct
  for years and is now noise; emphasis comes from layout and grouping.
- **Avoid similar colours between toolbar labels and the content behind them.**

## Tab bars

- **Navigation, never actions.** A primary action ("Add") belongs in the section
  where it's used, not in the tab bar. Tabs are for going places.
- **Every extra tab is another decision** and makes the product look more complex
  than it is. Merge tabs that are just a view of the same thing.
- **Always visible**, across sections. Don't disable or hide tab buttons even when
  their content is empty — an empty state is more useful than a missing tab.
- **Label and symbol for every tab**, so people can tell what a tab leads to
  without tapping it. Rename anything vague.
- **Avoid overflow tabs.** If they overflow, the architecture is wrong.
- **Search gets its own tab on iOS**, at the trailing end, via the semantic API so
  the system can separate it.
- **Accessory views** may carry persistent features that span the app — media
  playback controls, for example. Screen-specific actions (a checkout button)
  belong with the content they support; mixing the two blurs what's persistent
  and what's contextual.
- **A badge** signals critical information; don't decorate with it.
- On iOS the bar can **minimize on scroll** to elevate content, expanding again
  when the person scrolls back.

## Sidebars

The sidebar and tab bar are one navigational idea that scales with the canvas, not
two separate components. Consider a tab bar first; reach for a sidebar when the
canvas is wide enough to earn it.

- **Inset and built with glass**, so content flows behind for a more immersive feel.
- **Extend visually rich content beneath it** with a background extension effect —
  hero images, tinted surfaces. Layer text and controls above so nothing distorts.
  Scroll views extend beneath by default, so carousels glide through uninterrupted.
- **Two levels of hierarchy, maximum.** With two, title each group succinctly.
  Deeper than that, put a sidebar inside a tab.
- **Familiar symbols** for items; any colour you give a sidebar icon must serve a
  clear purpose, because a fixed-colour icon won't be overridden by the system.
- **Let people hide it**, and consider hiding/revealing automatically as the window
  resizes.
- **Nothing critical at the bottom** — it's the least reliable place on screen.

## Sheets and modals

- **Springs from its source.** An action sheet originates from the element that
  triggered it, not from the bottom edge, and the anchor sits next to that control.
  This is the difference between a modal that feels connected and one that feels
  teleported.
- **Dim only when the task interrupts.** A task that genuinely blocks the main flow
  pairs glass with a dimming layer to centre attention. A task running in parallel
  uses glass alone for separation, keeping the flow intact.
- **Depth on engagement.** Dragging a sheet upward makes the glass recede — more
  opaque, gently larger — signalling a deeper level of engagement. At full height
  it goes more opaque still, to hold focus.
- **One sheet at a time** from the main interface.
- **Half sheets are inset** from the display edge so content peeks through. Check
  both the content near the rounder corners and what shows in the gap.
- **Support swipe to dismiss**, and provide an alternative to Done.
- **Include a grabber** in a resizable sheet, and support the medium detent on
  iPhone for progressive disclosure.
- **For complex or prolonged flows, don't use a sheet.** For repeated input with
  observed results, use a panel instead.

## Menus

- **Symbols where they aid recognition.** For closely related actions — several ways
  to copy — introduce the group with the symbol a single time and let the wording carry the
  distinctions. Don't invent near-identical icon variants.
- **A menu opens by inflating out of its button**, in place, keeping the
  relationship between tap and result visible. Not a panel sliding in from
  elsewhere.
- **Top actions in a contextual menu should match the swipe actions** for the same
  item, so the two ways of doing something agree.
- **Shared anatomy across platforms.** A macOS popup menu and an iOS context menu
  look different but carry the same pieces: selection indicator, icon, label,
  accessory item.

## Buttons

- **One prominent action per view.** Use style, not size, to mark the preferred
  choice. Never give the primary role to a destructive action, even when it's the
  likeliest choice.
- **Prefer a discernible background shape and fill.** Circular or capsule shapes in
  general. Avoid a custom button with a white fill and black content — it fights
  the material.
- **Easy to hit:** 44px minimum, with real space around it. Spacing between
  controls matters as much as their size.
- **Always a press state.** Glass flexes and illuminates; a custom button that
  doesn't respond feels broken next to controls that do.
- **Icon or text, chosen honestly.** Familiar actions can take familiar icons; when
  a short label communicates more clearly, use the label. Append an ellipsis when
  the button opens another window or view.
- **Feedback for slow actions** — swap in an activity indicator rather than leaving
  the button inert.
- Full-width primary buttons are fine and often right on phone widths.

## Search

- **Give it a primary position** if it matters, and make content searchable from a
  single place.
- **Show the current scope** clearly, and offer suggestions.
- On iOS, search is a dedicated tab at the trailing end. When focused, the field
  slides up with the keyboard — test that it moves like the rest of the system.
- Take privacy into account before showing search history.

## Scroll views

- **Scroll edge effect only where floating UI overlaps content.** One per view.
  Never mix or stack soft and hard. In split views, one per pane, consistent in
  height.
- **Soft** is the default (touch platforms, interactive elements); **hard** is for
  pinned headers and controls without backgrounds, mostly desktop.
- **Make it apparent that content is scrollable** — a cropped item at the edge does
  more than any affordance.
- **Never nest scroll views of the same orientation.**
- Prefer vertical scrolling; keep a paged item to a single screen height.

## Lists and collections

- **Match the display to the content.** A grid for two items wastes space and
  handles long text badly; a list scans faster and fits more. Use a collection for
  many images, with consistent spacing and little text on the items.
- **Group by a theme people already think in:** time (recent, seasonal, continue
  watching), progress (drafts, resume), or pattern (related, same genre). This
  works for non-visual content too — it cuts choice overload and makes the product
  feel one step ahead.
- **Progressive disclosure.** Show a few, reveal the rest behind a disclosure
  control. When the expanded screen opens, arrange it the same way as the screen it
  came from so it reads as an expansion, not a new place.
- **Rows have more room now** — larger row heights and padding, sections with an
  increased corner radius matching the controls. Section headers are title-case,
  not uppercase; uppercase with wide tracking is a tell.
- **Separators are inset hairlines**, aligned to the row's text — not full-bleed
  1px borders. Selection is a full-row fill, not an outline.
- **Two-line rows** carry a primary and a secondary line (name over context).
  Numbers get tabular figures and right alignment. A trailing chevron in a
  tertiary colour means navigation.
- **List rows are content, not chrome.** No glass on them.

A table is most of the screen on a platform product, and it's where generic web
patterns show up hardest. Full guidance — including what makes a table read as
Apple rather than as an admin panel — is in `content-layer.md`.

## Web markup patterns

```html
<!-- Floating toolbar over a hero, adapting as it passes -->
<nav class="lg lg-sm lg-interactive" data-lg-adaptive aria-label="Main">
  <a class="lg-inset" href="/">Home</a>
  <button class="lg lg-sm lg-tint lg-interactive">Add to Bag</button>
</nav>

<!-- Content layer declares what the glass flies over -->
<section data-lg-bg="media"><img src="hero.jpg" alt=""></section>
<article data-lg-bg="text">…</article>

<!-- Scroll edge effect, tied to its scroller -->
<div class="lg-edge lg-edge--soft" data-lg-scroller="#main" aria-hidden="true">
  <i></i><i></i><i></i><i></i><i></i>
</div>

<!-- Concentric nesting -->
<div class="card" style="--radius-outer: var(--radius-card); --pad: var(--sp-3);
                         border-radius: var(--radius-outer); padding: var(--pad);">
  <!-- the calc lives on the CHILD; a :root token would compute to 0 here -->
  <img class="concentric" src="…" alt="">
</div>
```

Note the two glass elements in the nav are **siblings**, not nested — the link
inside the bar uses `lg-inset` (a fill), because stacking glass on glass produces
mud. `scripts/audit.mjs` catches this case.
