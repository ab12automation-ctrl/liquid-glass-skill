// Type-checks every SwiftUI symbol that references/swiftui.md tells people to use.
// Nothing here is meant to run — `swiftc -typecheck` either resolves the symbol
// against the installed SDK or it doesn't, which is exactly the claim being tested.

import SwiftUI

@available(macOS 26.0, iOS 26.0, *)
struct MaterialSurface: View {
    @Namespace private var ns

    var body: some View {
        VStack(spacing: 20) {

            // ── glassEffect: default, explicit shape, configured ─────────────
            Text("Hello")
                .padding()
                .glassEffect()

            Text("Hello")
                .padding()
                .glassEffect(in: .rect(cornerRadius: 16.0))

            Text("Hello")
                .padding()
                .glassEffect(.regular.tint(.orange).interactive())

            Text("Clear over media")
                .padding()
                .glassEffect(.clear)

            // ── container: performance, blending, morphing ───────────────────
            GlassEffectContainer(spacing: 40.0) {
                HStack(spacing: 40.0) {
                    Image(systemName: "scribble.variable")
                        .frame(width: 80, height: 80)
                        .glassEffect()
                        .glassEffectID("a", in: ns)
                        .glassEffectUnion(id: "group", namespace: ns)

                    Image(systemName: "eraser.fill")
                        .frame(width: 80, height: 80)
                        .glassEffect()
                        .glassEffectID("b", in: ns)
                        .glassEffectUnion(id: "group", namespace: ns)
                }
            }

            // ── button styles: the tinted primary is `glassProminent` ────────
            Button("Add to Bag") {}.buttonStyle(.glass)
            Button("Done") {}.buttonStyle(.glassProminent)

            // ── shapes: concentric with the container, not guessed ───────────
            Rectangle()
                .frame(width: 120, height: 60)
                .clipShape(ConcentricRectangle())

            // ── standard materials live in the CONTENT layer ─────────────────
            Text("content surface")
                .padding()
                .background(.regularMaterial)
                .background(.thinMaterial)
                .background(.ultraThinMaterial)
                .background(.thickMaterial)
        }
    }
}

@available(macOS 26.0, iOS 26.0, *)
struct ScreenChrome: View {
    var body: some View {
        NavigationStack {
            ScrollView {
                Form { Text("row") }
                    .formStyle(.grouped)
            }
            // scroll edge effect: the boundary between chrome and content
            .scrollEdgeEffectStyle(.soft, for: .top)
            .scrollEdgeEffectStyle(.hard, for: .bottom)

            // background extension under a sidebar / inspector
            .background {
                Color.clear.backgroundExtensionEffect()
            }
        }
    }
}

@available(macOS 26.0, iOS 26.0, *)
struct GlassTypes {
    // The two variants, named explicitly, plus the modifier chain.
    let regular: Glass = .regular
    let clear: Glass = .clear
    let tinted: Glass = .regular.tint(.blue)
    let interactive: Glass = .regular.interactive()
    let transition: GlassEffectTransition = .matchedGeometry
}
