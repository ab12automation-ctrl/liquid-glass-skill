# Self-check

Run `node scripts/audit.mjs <paths>` first — it catches the mechanical failures
for free. Then walk this. It's ordered by how often each item is actually wrong,
and each one says what to look for rather than just naming a virtue.

**Most of this is answered by reading your own code, not by rendering it.** Only
the items marked 👁 need eyes on a screenshot, and reading one costs 1–2k tokens —
so the honest budget is one desktop view, one phone view, and for shipping work a
dark pass and a reduced-transparency pass. Everything else you already know from
what you just wrote.

## 1. Layers

- [ ] **Is there any glass in the content layer?** Cards, list rows, article
      surfaces, page backgrounds — these must be solid or standard-material.
      The only exception is a control with a transient interactive part (slider
      knob, toggle) taking glass *while touched*.
- [ ] **Is any glass stacked on glass?** Anything sitting on a glass bar should
      use a fill or vibrancy (`lg-inset`), not a second pane.
- [ ] **At rest — page just loaded, list at scroll top — does content sit under
      the glass?** Overlap is for scrolling. Reposition or scale so the first
      impression is clean.
- [ ] **Is the material doing real work everywhere it appears,** or did it spread
      because it looks nice? It exists to bring attention to content; on more
      than a few elements it does the opposite.

## 2. Is there anything behind the glass?

- [ ] 👁 **Look at what sits under the floating chrome at rest.** Media, a rich
      gradient or dense scrolling text — good. A flat light surface — the material
      has nothing to refract and will render as a white capsule no matter how
      correct the CSS is.
- [ ] **If it's flat:** did you give the content layer something, or consciously
      accept quiet chrome? Raising the veil on a small bar is not the fix — it
      produces a grey pill. Thickness and physical size are.
- [ ] 👁 **Does the bar have presence?** A 44px capsule adrift in white reads as an
      afterthought.

## 3. The content layer holds up on its own

- [ ] 👁 **Would the table or list look right with the chrome removed?** If the
      answer is "it looks like a web admin panel," the glass is carrying the whole
      design and the largest part of the screen is letting it down.
- [ ] **Hairline separators and background levels**, not 1px borders and arbitrary
      greys?
- [ ] **Section and column headers title-case**, not uppercase with tracking?
- [ ] **Rows given real height and padding?** Density reads as cheap.
- [ ] **Money and metrics: tabular figures, right-aligned**, unit secondary?
- [ ] **State carried by text plus a shape**, so it survives greyscale?
- [ ] **Selection is a full-row fill**, not an outline?

## 4. The material itself

- [ ] 👁 **Squint at it. Does it read as an object, or as fog?** Fog means the rim
      layer is missing or too weak — that's the layer that says "there is
      something here."
- [ ] 👁 **Does it look grey over colourful content?** Blur averages colour toward
      grey; saturation has to push back.
- [ ] **Regular or clear — and is clear earned?** Clear is valid only over
      media-rich content, with a dimming layer the content layer tolerates, under
      bold bright foreground. Otherwise regular.
- [ ] **If clear: is the dimming layer actually there?** Without it, labels are
      unreadable. ~35% black over bright media; skip it over already-dark content;
      localized dimming for small elements.
- [ ] **Are the two variants mixed?** They shouldn't be.
- [ ] **Does the size match the material?** Small elements thin and flipping;
      large elements thicker, deeper-shadowed, and **not** flipping.

## 5. Shape

- [ ] 👁 **Any pinched or flared corners?** Look hardest at nested containers
      (artwork in a card) and at elements near a screen or window edge.
- [ ] **Is every container one of the three types** — fixed, capsule, concentric?
      A radius typed by hand is the usual source of drift.
- [ ] **Do nested radii derive from the parent** (radius − padding) rather than
      being guessed?
- [ ] **Capsules only where they belong:** touch layouts and standout actions. In
      dense desktop layouts, small and medium controls stay rounded rectangles.

## 6. Colour and emphasis

- [ ] **Exactly one tinted element per view?** Count them. More than one and
      nothing reads as primary.
- [ ] **Is the tint on the background, not the label?**
- [ ] **Does the tinted control still look like glass,** or has it become an opaque
      coloured rectangle? (On web: `mix-blend-mode: color`, not a solid fill.)
- [ ] **Are chrome labels monochrome** — following the glass — unless there's a
      real reason otherwise? Over a colourful content layer, monochrome is the
      correct answer, not a compromise.
- [ ] **Does every custom colour have four values** — light, dark, and
      increased-contrast variants of each?
- [ ] **Is anything conveyed by colour alone?**

## 7. Legibility

- [ ] **Check labels over the worst backdrop the glass will ever cross,** not the
      screenshot you designed against. Scroll the page and watch.
- [ ] **Does the shadow deepen over text** and lighten over flat light areas?
- [ ] **Scroll edge effect present wherever floating UI overlaps content** — and
      absent where nothing floats?
- [ ] **One effect per view; soft and hard not mixed or stacked?**
- [ ] 👁 **Any visible seam under a bar?** That's a single blur with a gradient mask
      where progressive blur is needed.
- [ ] **Text over imagery** — is there a gradient, blur or dim behind it?

## 8. Structure

- [ ] **Where am I?** A title, top of screen, on every screen. Not a menu, not
      branding.
- [ ] **What can I do here?** Screen actions present, recognizable, not crowded.
- [ ] **Where can I go?** Next steps obvious.
- [ ] **Does the tab bar contain an action?** Move it to where it's used.
- [ ] 👁 **Squint again: is the first thing you see the most important thing?** If
      your eye lands on a colourful block below the headline, the hierarchy is
      wrong however good each piece looks.
- [ ] **Icons without an unambiguous reading — do they have a text label?**
      ("Select" and "Edit" have no glyph that works.)
- [ ] **Symbols and text grouped separately** in bars, so they don't read as one
      control?

## 9. Motion

- [ ] **Do surfaces spring from the element that opened them?**
- [ ] **Does glass materialize by modulating the material,** or cross-fade?
- [ ] **Press feedback present** on every interactive glass element?
- [ ] **Anything animated that repeats constantly?** Take it out.
- [ ] **Can every animation be interrupted?**

## 10. Accessibility

- [ ] 👁 **Turn on Reduce Transparency and look.** Does it become a legible opaque
      interface, or does it fall apart?
- [ ] **Turn on Increase Contrast.** Predominantly black/white with a contrasting
      border?
- [ ] **Turn on Reduce Motion.** Elastic and morphing gone, information still
      arriving?
- [ ] **Tab through it.** Focus visible against the glass, not swallowed by the
      rim highlight?
- [ ] **Targets ≥44px with real spacing between them?**
- [ ] **Accessibility label on every icon,** regardless of what's shown?
- [ ] **Larger text sizes:** does the layout stack instead of truncating? Do
      meaningful icons grow with it? Does the hierarchy survive?

## 11. Adaptation

- [ ] 👁 **Both appearances** — does it hold up in light and dark, including glass
      flipping independently of the app's setting?
- [ ] **Narrow to wide** — one anatomy scaling, not three different designs.
      Grouped content stays grouped.
- [ ] **Longer text, another language, a larger text size** — does the hierarchy
      you built survive all three?
- [ ] **Real device, real content.** Placeholder text and a desktop GPU hide most
      of what's wrong here.

## 12. Performance

- [ ] **Count the glass elements.** More than a handful of `backdrop-filter`
      surfaces will drop frames — and usually means glass leaked into the content
      layer.
- [ ] **Is blur being animated on scroll?** Animate opacity and transform instead.
- [ ] **Tested on a mid-range phone**, not just the laptop?

---

**The last question, and the one worth sitting with:** does the material serve the
content, or is the content now a backdrop for the material? Liquid Glass exists to
get out of the way. Delight is not decoration — if the glass is the most memorable
thing on the page, something in the content layer isn't doing its job.
