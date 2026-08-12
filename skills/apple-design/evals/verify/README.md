# Re-verifying the claims in `NOTICE.md`

Everything `NOTICE.md` asserts is reproducible from here. Re-run these when the
platform moves — which it will, because this material is young.

## SwiftUI API surface

```bash
swiftc -typecheck -sdk "$(xcrun --show-sdk-path)" \
       -target arm64-apple-macosx26.0 SwiftUIAPI.swift
```

Exit 0 means every symbol `references/swiftui.md` recommends still resolves against
the installed SDK. To confirm the check can actually fail, rename one modifier to
something fictional and run it again — it should report `has no member`. A test
that cannot fail is not a test.

This verifies **names and signatures only**. No view here has been rendered.

## Browsers

```bash
npm i playwright --no-save && npx playwright install firefox
node browser-check.mjs          # expects ../../../safari-test/index.html
```

Reports feature support, the resolved concentric radius, and whether the tint's
`::after` blend layer exists — then screenshots the material. Point it at any page
using the assets; the fixture path at the top is just what was convenient.

For Chromium, the same probe runs under `--headless=new`. For WebKit, macOS blocks
`file://` pages from reading assets outside their own folder, so **copy
`tokens.css` and `liquid-glass.css` next to the test page and use relative
hrefs** — otherwise the stylesheets silently fail to load and every measurement is
wrong. That mistake cost an afternoon and produced a confident, false bug report.

## Trigger accuracy

The description decides whether the skill is consulted at all. Claude only reaches
for a skill on work it cannot simply answer, so **every query must be a build
task** — advice questions ("is glassmorphism just blur?") never trigger a skill
regardless of how good the description is, and measuring them proves nothing.

Watch for two traps that both produce a confident 0%: an installed copy of the
skill shadowing the temporary one under test, and per-query timeouts short enough
to cut the run off before the model gets to the tool call.
