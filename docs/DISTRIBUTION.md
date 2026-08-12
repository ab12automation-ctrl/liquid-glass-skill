# Getting this in front of people

Written to be executed in order. Everything before "Week one" should be done
before a single link goes out — a repo that gets attention once and looks
unfinished doesn't get a second look.

## The angle

Not "I made a skill." There are hundreds of those and nobody clicks.

The story that earns attention is the one the work actually produced:

> **I built a Liquid Glass skill for Claude Code, and building with it found nine
> bugs in itself — every one of which would have passed code review.**

That's specific, verifiable and slightly uncomfortable, which is why it travels.
The nine defects are listed in the README with what each looked like on screen.
The three specificity bugs are the best of them: an accessibility fallback that
silently never applied, found only because someone turned the setting on.

Second angle, for design-leaning audiences: **Liquid Glass is not a blur filter**,
with the five-layer breakdown and the side-by-side of tint-as-paint versus
tint-as-glass. Designers argue about this; arguing is distribution.

Third, for the sceptical: **verified, not asserted** — three browsers, a Swift
type-check with a negative control, 12/12 trigger accuracy, and a measured 2%
overlap with Apple's own prose. Most skill repos assert. Almost none measure.

## Before anything ships

- [ ] **Decide the name.** `apple-design` is descriptive but sits close to a
      trademark for a public repo. `liquid-glass-skill` or `hig-design-skill` carry
      the same meaning with less exposure. Whatever you pick, `NOTICE.md` must stay
      prominent and the README must open with "unofficial".
- [ ] **Smoke-test the plugin path.** `.claude-plugin/marketplace.json` is written
      against the schema Anthropic's own marketplace uses, but the self-hosted
      `path: "."` form has not been exercised. Run
      `/plugin marketplace add OWNER/REPO` then `/plugin install apple-design@apple-design`
      in a scratch project. If it fails, delete the plugin section from the README
      rather than shipping a broken install command — a failed first command is
      worse than one fewer channel.
- [ ] **Replace `OWNER/REPO`** in README, `plugin.json` and `marketplace.json`.
- [ ] **Tag `v1.0.0` and attach the packaged `.skill`** to a GitHub release.
- [ ] **Set repo topics:** `claude-code`, `claude-skill`, `claude-code-plugin`,
      `liquid-glass`, `design-system`, `css`, `swiftui`, `accessibility`.
- [ ] **Set the repo description** to one sentence with the hook, not a category.
- [ ] **Record a 20-second screen capture** of the material over a scrolling hero —
      the adaptive flip and the scroll edge effect are motion, and stills undersell
      them badly. Put it at the top of the README as a GIF or MP4.

## Week one

**Day 1 — the places that index.** GitHub topics do real work for skills; so do
the community lists. Open PRs to the "awesome" lists for Claude Code skills and
plugins. These are slow but permanent, and they're how people find things six
months from now.

**Day 2 — Reddit.** r/ClaudeAI and r/ClaudeCode. Lead with the nine-bugs story and
the before/after screenshots, not the install command. Reddit punishes launches and
rewards write-ups; make it a write-up that happens to have a repo at the bottom.

**Day 3 — X.** A thread built on images: the material closeup, the tint comparison,
the dashboard before/after, the gallery placeholders. One claim per image. Tag the
Claude Code account. The screenshots do the work — this is a visual subject and the
prose is what people skip.

**Day 5 — a write-up.** dev.to or your own site. Title it after the defect class,
not the skill: *"Three accessibility fallbacks that silently never applied"*, and
explain specificity inside media queries with the real CSS. It's a genuinely
useful article for anyone doing translucent UI, and the skill is the artefact at
the end. This is the piece that keeps earning traffic.

**Day 7 — Show HN**, only if the demo GIF is good. HN is unforgiving about
polish and about anything that reads as marketing. The honest framing — "unofficial,
here's exactly what's verified and what isn't" — is what that audience responds to,
and `NOTICE.md` is an asset there rather than a liability.

## After

- **Designer communities** (Designer Hangout, local design Slacks) respond to the
  five-layer breakdown far better than to anything about Claude.
- **Bulgarian dev communities** — a Bulgarian-language version of the write-up has
  almost no competition and the CRM dashboard screenshot is already in Bulgarian.
- **Keep it current.** The material is new; API names will move. A repo whose
  README says "verified 12 August 2026" and then never changes reads as abandoned
  by winter. Re-run `evals/verify/` when a major OS ships and update the date —
  that update is itself a reason to post again.
- **Respond to every issue in the first month**, even the low-effort ones. Early
  responsiveness is what converts a starred repo into a used one.

## What not to do

- Don't claim or imply Apple endorsement anywhere, including in a post title.
- Don't ship Apple's documentation text. The current overlap is ~2% and the longest
  shared passage is a factual table; keep it that way if you extend the references.
- Don't promise native behaviour. SwiftUI symbols are type-checked; no view has been
  rendered on a device. The README says so, and it should keep saying so until
  someone actually runs one.
- Don't lead with the pass-rate number. 96% vs 61% is real but it's three build
  tasks with one run each — it's directional evidence, and someone will ask.
  Present it as what it is and the honesty buys more than the number does.
