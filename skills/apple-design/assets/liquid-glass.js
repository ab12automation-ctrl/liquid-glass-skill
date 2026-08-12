/* ─────────────────────────────────────────────────────────────────────────────
   Liquid Glass — behaviour layer
   No dependencies. A classic script — load it with <script defer src="…">,
   NOT type="module" (see the note at the bottom for why).

   Apple's glass samples its backdrop continuously on the GPU. A browser can't
   read its own backdrop, so the three behaviours that depend on it are driven
   by DECLARED ZONES instead: mark the regions of your page with
   `data-lg-bg="dark|light|media|text"` and small glass elements flip to match
   whatever they are currently over. That is an approximation, but it is the
   honest one — it reproduces the behaviour people actually notice (chrome
   staying legible as you scroll past a dark hero) without pretending to sample
   pixels.

     <section data-lg-bg="media">…hero…</section>
     <article data-lg-bg="text">…copy…</article>
     <nav class="lg lg-sm" data-lg-adaptive>…</nav>

   Everything degrades safely: without JS the CSS defaults still render glass.
   ───────────────────────────────────────────────────────────────────────────── */

const REDUCED_MOTION = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Pointer illumination ────────────────────────────────────────────────
   The material illuminates from under the fingertip and spreads outward.
   We only track position; the glow itself is a CSS :hover/:active state, so
   nothing animates when the pointer is idle. */

function trackPointer(root = document) {
  const move = (e) => {
    const el = e.target.closest?.('.lg-interactive');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--lg-px', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--lg-py', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  root.addEventListener('pointermove', move, { passive: true });
  root.addEventListener('pointerdown', move, { passive: true });
}

/* ── Adaptive light/dark + shadow depth ──────────────────────────────────
   Small glass (bars, buttons) flips wholesale to stay legible. Large glass
   (sidebars, sheets, menus) deliberately does NOT flip — the surface is too
   big and mid-scroll appearance changes are distracting — so `.lg-lg` is
   skipped even if marked adaptive.

   `data-lg-bg` on a zone drives two things:
     dark | media  → glass goes dark, shadow deepens
     text          → shadow deepens (separation matters most over text)
     light         → glass goes light, shadow lightens                        */

const SCHEME_FOR = { dark: 'dark', media: 'dark', light: 'light', text: 'light' };
const OVER_FOR = { dark: 'flat', media: 'media', light: 'flat', text: 'text' };

function createAdapter() {
  let zones = [];
  let targets = [];
  let queued = false;

  const collect = () => {
    zones = [...document.querySelectorAll('[data-lg-bg]')];
    targets = [...document.querySelectorAll('.lg[data-lg-adaptive]')]
      .filter((el) => !el.classList.contains('lg-lg'));
  };

  const measure = () => {
    queued = false;
    if (!targets.length || !zones.length) return;

    const zoneRects = zones.map((z) => ({
      kind: z.dataset.lgBg,
      rect: z.getBoundingClientRect(),
    }));

    for (const el of targets) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;

      let best = null;
      let bestArea = 0;
      for (const { kind, rect } of zoneRects) {
        const w = Math.min(r.right, rect.right) - Math.max(r.left, rect.left);
        const h = Math.min(r.bottom, rect.bottom) - Math.max(r.top, rect.top);
        if (w <= 0 || h <= 0) continue;
        const area = w * h;
        if (area > bestArea) { bestArea = area; best = kind; }
      }
      if (!best) continue;

      const scheme = SCHEME_FOR[best];
      const over = OVER_FOR[best];
      if (el.dataset.lgScheme !== scheme) el.dataset.lgScheme = scheme;
      if (el.dataset.lgOver !== over) el.dataset.lgOver = over;
    }
  };

  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(measure);
  };

  return { collect, measure, schedule };
}

/* ── Morph origin ────────────────────────────────────────────────────────
   A surface should inflate out of the control that opened it, so the
   relationship between tap and result stays visible. Action sheets, menus and
   popovers all spring from their source rather than from the screen edge. */

function morphFrom(surface, trigger) {
  if (!surface || !trigger) return;
  const t = trigger.getBoundingClientRect();
  const s = surface.getBoundingClientRect();
  if (!s.width || !s.height) return;
  const x = ((t.left + t.width / 2 - s.left) / s.width) * 100;
  const y = ((t.top + t.height / 2 - s.top) / s.height) * 100;
  surface.style.setProperty('--lg-origin-x', `${Math.max(0, Math.min(100, x))}%`);
  surface.style.setProperty('--lg-origin-y', `${Math.max(0, Math.min(100, y))}%`);
  if (!REDUCED_MOTION()) surface.classList.add('lg-morph');
}

/* ── Scroll edge effect height ───────────────────────────────────────────
   The effect should only be present while content is actually beneath the
   floating element — it exists to clarify where UI meets content, not as a
   permanent gradient. */

function bindScrollEdges() {
  for (const edge of document.querySelectorAll('.lg-edge')) {
    // The PAGE is the default scroller. An earlier version required
    // `data-lg-scroller` to point at an element, which quietly pushed people
    // into wrapping the whole page in `overflow-y: auto` just to get the
    // effect — and an inner scroll container breaks scroll restoration,
    // address-bar hiding on phones, anchor links and find-in-page. Only name a
    // scroller when the thing that actually scrolls is a pane, not the page.
    const sel = edge.dataset.lgScroller;
    const el = sel ? document.querySelector(sel) : null;
    if (sel && !el) continue;

    const target = el || window;
    const top = () => (el ? el.scrollTop : window.scrollY || document.documentElement.scrollTop);

    const update = () => {
      edge.style.transition = 'opacity var(--dur-fast) var(--ease-out)';
      edge.style.opacity = top() > 2 ? '1' : '0';
    };
    target.addEventListener('scroll', update, { passive: true });
    update();
  }
}

/* ── Init ────────────────────────────────────────────────────────────────── */

function initLiquidGlass(options = {}) {
  const { root = document } = options;
  const adapter = createAdapter();

  trackPointer(root);
  adapter.collect();
  adapter.measure();
  bindScrollEdges();

  window.addEventListener('scroll', adapter.schedule, { passive: true, capture: true });
  window.addEventListener('resize', adapter.schedule, { passive: true });

  // Zones and glass elements can arrive later (route change, lazy content).
  const mo = new MutationObserver(() => { adapter.collect(); adapter.schedule(); });
  mo.observe(document.body, { childList: true, subtree: true });

  return {
    refresh: () => { adapter.collect(); adapter.measure(); },
    destroy: () => {
      mo.disconnect();
      window.removeEventListener('scroll', adapter.schedule, true);
      window.removeEventListener('resize', adapter.schedule);
    },
  };
}

/* Shipped as a CLASSIC script, not an ES module, and deliberately so: browsers
   refuse `type="module"` over `file://`, so a module here means the page is dead
   the moment anyone double-clicks the HTML to look at it. That happened in three
   separate builds before this changed. For a bundler, append:

     export { initLiquidGlass, morphFrom };

   and load it with `type="module"`.                                          */
if (typeof window !== 'undefined') {
  window.LiquidGlass = { initLiquidGlass, morphFrom };
}

if (typeof window !== 'undefined' && !window.__lgManualInit) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initLiquidGlass());
  } else {
    initLiquidGlass();
  }
}
