# Liquid Glass natively — SwiftUI, UIKit, AppKit

Read this when the target is an Apple platform rather than a browser.

**Every symbol below type-checks against the macOS 26 SDK** (Swift 6.3.3,
`swiftc -typecheck`, zero errors; a deliberately fake modifier in the same file
fails, so the check has teeth). What has *not* been done is running an app: no
view here has been rendered on a device or simulator, so treat the behavioural
claims as guidance and the API names as verified. See `../NOTICE.md`.

## Contents

- [The first rule: stop building it](#the-first-rule-stop-building-it)
- [What to remove from an existing app](#what-to-remove-from-an-existing-app)
- [Applying glass to custom views](#applying-glass-to-custom-views)
- [Containers, unions and morphing](#containers-unions-and-morphing)
- [Buttons and controls](#buttons-and-controls)
- [Concentric shapes](#concentric-shapes)
- [Scroll edge effects](#scroll-edge-effects)
- [Navigation](#navigation)
- [Windows, sheets and modals](#windows-sheets-and-modals)
- [Lists, forms and search](#lists-forms-and-search)
- [Standard materials](#standard-materials)
- [Platform differences](#platform-differences)
- [Opting out](#opting-out)

## The first rule: stop building it

Standard components from SwiftUI, UIKit and AppKit adopt Liquid Glass
automatically. Bars, sheets, popovers and controls pick up the material, and the
frameworks adapt them dynamically in response to element overlap and focus state
— behaviour that is genuinely hard to reproduce by hand.

So the correct first move on an existing app is not to write glass code. It is to
build against the latest SDK, run it, and look. Most of the work after that is
*subtraction*.

Adopting the new design does not mean rebuilding the app from the ground up.

## What to remove from an existing app

**Custom backgrounds on bars and controls.** Anything you added to a split view,
tab bar or toolbar to give it weight now overlays or interferes with the glass
and with the scroll edge effect. Under the new system emphasis comes from layout
and grouping, not from added backgrounds and borders — those were a reasonable
workaround for years and are now actively harmful.

**Custom backgrounds on sheets and popovers.** If you inserted a visual effect
view into a popover's content view, remove it; the system provides a consistent
appearance.

**Hard-coded layout metrics on controls.** Shapes and sizes changed. If you
didn't hard-code them, rebuilding picks up the new geometry for free. Prefer
standard spacing metrics over overrides, and check for crowding or overlapping.

**Uppercased section headers.** Lists, tables and forms now use title-style
capitalization for section headers regardless of what you pass; update your
strings to match rather than fighting it.

**Empty toolbar items.** If you see a blank item, you're probably hiding the
*view inside* the toolbar item instead of the item itself. Hide the whole item.

**Custom Liquid Glass on things that shouldn't have it.** Overusing the material
on custom controls distracts from exactly the content it exists to reveal.

## Applying glass to custom views

`glassEffect(_:in:)` adds the material. By default it uses the `regular` variant
of `Glass` and applies the effect within a `Capsule` behind the view's content.

```swift
Text("Hello, World!")
    .font(.title)
    .padding()
    .glassEffect()

// A different shape — use a rounded rectangle for larger components that
// would look odd as a Capsule or Circle.
Text("Hello, World!")
    .padding()
    .glassEffect(in: .rect(cornerRadius: 16.0))

// Tint suggests prominence; interactive() gives the same responsive, fluid
// reactions that the standard `glass` button style provides.
Text("Hello, World!")
    .padding()
    .glassEffect(.regular.tint(.orange).interactive())
```

Apply `glassEffect(_:in:)` **after** other modifiers that affect the view's
appearance — the modifier captures the content to send to the container to render.

Variants are `Glass.regular` and `Glass.clear`. Everything in `liquid-glass.md`
about when each is valid applies unchanged; `clear` still needs its dimming
layer, and standard AVKit playback controls bring their own.

## Containers, unions and morphing

`GlassEffectContainer` is not optional polish — it's how you get correct
rendering performance *and* the blending and morphing behaviour when several
glass views sit near each other.

```swift
GlassEffectContainer(spacing: 40.0) {
    HStack(spacing: 40.0) {
        Image(systemName: "scribble.variable")
            .frame(width: 80, height: 80).font(.system(size: 36))
            .glassEffect()

        Image(systemName: "eraser.fill")
            .frame(width: 80, height: 80).font(.system(size: 36))
            .glassEffect()
    }
}
```

Container `spacing` controls how eagerly the effects blend: a value larger than
the interior stack's spacing makes them merge **at rest**, which usually isn't
what you want. Animating views in or out then morphs the shapes apart or together
as the space changes.

- `glassEffectUnion(id:namespace:)` — make several views contribute to a single
  glass shape even at rest. Useful for dynamically created views, or views that
  don't share a layout container.
- `glassEffectID(_:in:)` — coordinate transitions between glass views inside a
  container.
- `GlassEffectTransition` — choose the transition type when adding or removing
  effects; the default for effects within the container's spacing is
  `matchedGeometry`.

## Buttons and controls

Don't hand-roll glass buttons. Use the styles:

```swift
Button("Add to Bag") { }.buttonStyle(.glass)
Button("Done") { }.buttonStyle(.glassProminent)   // the tinted primary action
```

`glassProminent` is the tinted one — **one per view**. Never assign the primary
role to a destructive action, even when it's the likeliest choice.

Controls come with an extra-large size that uses the material for emphasis in
spacious areas. Sliders and toggles transform their knob into glass during
interaction; buttons fluidly morph into menus and popovers. All of that is free
with standard controls.

Keep colour scarce in controls and navigation — legibility there is the constraint. If you
do apply colour, use system colours, or define a custom colour with light and
dark variants plus an increased-contrast option for each.

## Concentric shapes

`ConcentricRectangle` exists so nested shapes derive their radius from the
container instead of being guessed. Use it — along with `.rect(cornerRadius:)`
for fixed shapes and `Capsule` — rather than typing radii, so curvature stays
concentric with the window and the hardware.

## Scroll edge effects

`scrollEdgeEffectStyle(_:for:)` on a scroll view. System bars adopt the behaviour
by default. If you build a **custom** bar whose labels, glyphs or
controls sit above scrolling content, register those views so they get the effect too —
otherwise your custom bar is the one place in the app where text collides with
content.

Prefer the automatic style. Use it only where a scroll view sits behind floating
interface elements, one per view, consistent in height across split-view panes.

## Navigation

Glass applies to the topmost layer, where navigation lives. Establish a clear
navigation hierarchy that is genuinely distinct from content — it matters more
under this system than it did before, because the material is what expresses the
distinction.

- **Tab bar ↔ sidebar.** These are now one navigational idea that scales with the
  canvas. Let a tab bar adapt into a sidebar depending on context rather than
  maintaining two structures.
- **Split views** for sidebar-plus-inspector layouts; they're optimized for a
  consistent experience across platforms and reflow content fluidly at every size.
- **Content safe areas.** Audit the safe-area compatibility of content next to
  sidebars and inspectors so underlying content peeks through as intended.
- **`backgroundExtensionEffect()`** mirrors adjacent content under a sidebar or
  inspector and blurs it, giving an edge-to-edge feel while keeping the visual
  centred. Ideal for hero images on product pages.
- **Tab bar minimization.** iOS tab bars can recede as a person scrolls, elevating
  the content. Opt in and pick the direction.
- **Search** belongs in a dedicated tab on iOS; use the standard API so the system
  separates it and places it at the trailing end.

## Windows, sheets and modals

Windows adopt rounder corners to fit controls and navigation. iPadOS shows window
controls and supports continuous resizing down to a minimum size, so **support
arbitrary window sizes** rather than presets, use split views for fluid column
reflow, and specify safe areas so the system can position window controls
relative to your content.

Sheets have an increased corner radius, and half sheets are inset from the display
edge so content peeks through beneath them. Expanding to full height transitions
to a more opaque appearance to hold focus on the task. Check content near the
rounder corners, and check that what peeks through between the sheet and the
display edge looks intentional.

Action sheets now originate **from the element that initiated the action**, not
from the bottom edge, and let people interact with the rest of the interface
while active. Set the source view or item so the anchor sits next to its control.

## Lists, forms and search

Lists, tables and forms have larger row heights and padding, and sections have an
increased corner radius matching the controls. Use SwiftUI forms with the
`grouped` style to pick up the platform layout metrics automatically.

## Standard materials

Glass is the functional layer. Beneath it, use standard materials for structure
inside the content layer: SwiftUI `Material` (`.ultraThin`, `.thin`, `.regular`,
`.thick`), UIKit `UIVisualEffectView` with `UIBlurEffect`/`UIVibrancyEffect`,
AppKit `NSVisualEffectView` with its `Material` and `BlendingMode`.

Choose by semantic purpose and recommended usage, never by the colour it happens
to produce — system settings change that. Put vibrant colours on top of materials
so contrast holds in every context. Thicker materials give better contrast for
text and fine detail; thinner ones help people keep their bearings.

iOS vibrancy levels for labels run `label` → `secondaryLabel` → `tertiaryLabel` →
`quaternaryLabel` (highest to lowest contrast). Avoid `quaternaryLabel` on `thin`
and `ultraThin` — the contrast is too low.

## Platform differences

- **iOS / iPadOS** — the full behaviour; the reference implementation.
- **macOS** — mini, small and medium controls stay rounded rectangles for dense
  layouts; large controls use capsules, plus the new extra-large size. Hard scroll
  edge effects are mostly a macOS pattern. Glass recedes when a window loses focus.
- **tvOS** — buttons and controls take glass **on focus**. Adopt the standard
  focus APIs so custom controls match. Apple TV 4K (2nd gen) and newer support the
  effects; older devices keep the current appearance.
- **watchOS** — changes are minimal and appear automatically on the latest release
  even without rebuilding. To pick them up properly, adopt standard toolbar APIs
  and button styles from watchOS 10.
- **visionOS** — windows use an unmodifiable system glass. Prefer translucency to
  opaque colour; there is no separate Dark Mode, since glass adapts to the
  luminance of what's behind it.

## Opting out

`UIDesignRequiresCompatibility` in the Info plist ships against the latest SDKs
while keeping the previous appearance. This is a stopgap for a release you can't
finish auditing in time, not a strategy — the whole system is moving.

Before shipping: test with reduced transparency, reduced motion and increased
contrast on; test the preferred-look-for-Liquid-Glass setting; profile on device,
because the material has a real GPU cost; and combine custom effects in a
`GlassEffectContainer` rather than scattering them.
