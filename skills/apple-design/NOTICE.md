# Notice, sources and scope

## Not affiliated with Apple

This skill is an **independent, unofficial** distillation. It is not produced,
endorsed, reviewed or sponsored by Apple Inc. "Apple", "Liquid Glass", "SwiftUI",
"UIKit", "AppKit", "SF Symbols", "San Francisco", "New York", "iOS", "iPadOS",
"macOS", "tvOS", "visionOS" and "watchOS" are trademarks of Apple Inc., used here
only to describe what the guidance refers to. Nothing here grants any right in
those marks, and this skill must not be presented as an Apple product or as
official documentation.

## Where the guidance comes from

The design rules were distilled from Apple's published material:

- **Human Interface Guidelines** — <https://developer.apple.com/design/human-interface-guidelines/>
- **Technology Overviews: Liquid Glass / Adopting Liquid Glass** — <https://developer.apple.com/documentation/technologyoverviews/liquid-glass>
- **WWDC25 session 219, "Meet Liquid Glass"** — <https://developer.apple.com/videos/play/wwdc2025/219/>
- **WWDC25 session 356, "Get to know the new design system"** — <https://developer.apple.com/videos/play/wwdc2025/356/>
- **WWDC25 session 359, "Design foundations from idea to interface"**, and session 220 on app icons

Those documents are Apple's copyrighted work. The reference files here are
paraphrase and synthesis written for a different purpose — deciding what to build
— not a reproduction. Measured against the source corpus, shared eight-word-or-
longer sequences run **~2% of the prose**, and the longest is a five-row table of
per-platform minimum text sizes, kept because it is plain factual specification and
because getting it wrong makes interfaces unreadable. Short quotations are marked
as quotations where they appear.

**No scraped source text is bundled.** If you extend this skill, keep it that way:
consult Apple's pages, then write your own account of them. Do not paste theirs.

For anything authoritative — exact metrics, current API names, the type and colour
tables — go to the source. Apple's own guidance is not to hard-code those values,
because they move between releases.

## What is original work here

Everything under `assets/` and `scripts/` is original: the CSS implementation of
the material, the token layer, the React wrappers, the behaviour script, the SVG
displacement filter, and the audit tool. Those are the author's own work and carry
no Apple content.

## Scope of verification

| Area | Status |
|---|---|
| Web (CSS/React) | **Verified.** Rendered and measured in Chrome 151 and Safari 26.5.2 on macOS: material, tint blending, rim mask, concentric radii, and the `prefers-reduced-transparency` / `prefers-contrast` / `prefers-reduced-motion` fallbacks. |
| Firefox | **Verified.** Firefox 153 (Playwright, headless): material renders, concentric radii resolve, the tint's `mix-blend-mode: color` layer composites as glass rather than flat paint, and all three `prefers-*` queries are recognised. Gecko does **not** support `-webkit-backdrop-filter`; the CSS declares the unprefixed property afterwards, so it wins. |
| SwiftUI | **API surface verified.** Every symbol in `references/swiftui.md` — `glassEffect(_:in:)`, `Glass.regular/.clear/.tint/.interactive`, `GlassEffectContainer`, `glassEffectID`, `glassEffectUnion`, `GlassEffectTransition`, `.buttonStyle(.glass/.glassProminent)`, `ConcentricRectangle`, `scrollEdgeEffectStyle(_:for:)`, `backgroundExtensionEffect()`, the `Material` set, `formStyle(.grouped)` — type-checks against the macOS 26 SDK with Swift 6.3.3, zero errors. A fake modifier in the same file fails to compile, confirming the check discriminates. **Not** run: no view was rendered on a device or simulator, so behavioural guidance is unverified. |
| UIKit / AppKit | **Reference only.** Symbols cited from Apple's documentation, not compiled. |
| The refraction tier (`lens-filter.html`) | Chromium-supported, gated behind `@supports`, additive. Not visually verified end to end. |

## Triggering

The description was measured, not guessed: **12 of 12** build-shaped queries
classified correctly — six that should reach for this skill did, and six adjacent
ones that shouldn't (a plain B2B landing page, Material Design 3 tokens, a charting
dashboard, a Laravel schema, a React date-picker bug, an Apple Pay integration) did
not. Method and its two traps: `evals/verify/README.md`.

## Freshness

Guidance and API names verified against Apple's published material on
**12 August 2026**. This material is new and still moving. Before relying on a
specific API name or metric, check it again — and if you find drift, fix it here
rather than working around it in a project.
