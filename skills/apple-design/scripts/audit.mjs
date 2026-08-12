#!/usr/bin/env node
/**
 * Liquid Glass — mechanical self-check
 *
 *   node scripts/audit.mjs src/**\/*.{css,html,jsx,tsx}
 *
 * Only checks what a machine can check honestly: missing accessibility
 * fallbacks, stacked glass, more than one tinted primary, hard-coded material
 * values. Everything about hierarchy, restraint and whether the thing is
 * actually good stays in references/checklist.md, because a script guessing at
 * those produces confident noise.
 *
 * Exit code 1 if any ERROR-level finding survives.
 */

import { readFileSync, statSync } from "node:fs";
import { readdirSync } from "node:fs";
import { join, extname } from "node:path";

const ERROR = "ERROR";
const WARN = "WARN";
const INFO = "INFO";

const EXTS = new Set([".css", ".scss", ".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage", ".svelte-kit"]);

/* ── file collection ─────────────────────────────────────────────────────── */

function walk(path, out = []) {
  let st;
  try { st = statSync(path); } catch { return out; }
  if (st.isDirectory()) {
    for (const entry of readdirSync(path)) {
      if (SKIP_DIRS.has(entry)) continue;
      walk(join(path, entry), out);
    }
  } else if (EXTS.has(extname(path))) {
    out.push(path);
  }
  return out;
}

/* ── normalisation ───────────────────────────────────────────────────────── */

/**
 * Blank out comments and string-ish prose while preserving byte offsets, so line
 * numbers stay correct and a sentence *about* `backdrop-filter` in a comment
 * isn't reported as a missing prefix.
 */
function stripComments(src) {
  let out = src;
  const blank = (m) => m.replace(/[^\n]/g, " ");
  out = out.replace(/\/\*[\s\S]*?\*\//g, blank);   // /* … */  (css, js)
  out = out.replace(/<!--[\s\S]*?-->/g, blank);    // <!-- … --> (html)
  out = out.replace(/(^|[^:])\/\/[^\n]*/g, (m, p) => p + blank(m.slice(p.length)));
  return out;
}

/** The skill's own definition files define the classes; they don't misuse them. */
const isLibraryFile = (f) =>
  /(^|[\\/])(tokens\.css|liquid-glass\.css|liquid-glass\.js|LiquidGlass\.tsx|lens-filter\.html)$/.test(f);

/* ── checks ──────────────────────────────────────────────────────────────── */

const findings = [];
const add = (level, file, line, rule, message, why) =>
  findings.push({ level, file, line, rule, message, why });

const lineOf = (src, index) => src.slice(0, index).split("\n").length;

/** Anything that visibly declares the material. */
const usesGlass = (src) =>
  /backdrop-filter\s*:/.test(src) || /\blg-(regular|clear|sm|lg|tint|bar)\b/.test(src) || /class(Name)?=["'`][^"'`]*\blg\b/.test(src);

function checkAccessibilityFallbacks(file, src, project) {
  if (!/backdrop-filter\s*:/.test(src)) return;

  if (!project.hasReducedTransparency) {
    add(ERROR, file, lineOf(src, src.search(/backdrop-filter\s*:/)), "reduced-transparency",
      "Translucency with no `prefers-reduced-transparency` fallback anywhere in the project.",
      "People who turn this on get an interface whose controls dissolve into the content. Apple applies the frostier fallback system-wide; the browser does not.");
  }
  if (!project.hasContrast) {
    add(WARN, file, lineOf(src, src.search(/backdrop-filter\s*:/)), "increased-contrast",
      "No `prefers-contrast: more` handling found in the project.",
      "Under increased contrast, glass should become predominantly black or white with a contrasting border rather than staying translucent.");
  }
  if (!/@supports\s+not\s*\(+\s*(-webkit-)?backdrop-filter/.test(project.allCss)) {
    add(WARN, file, lineOf(src, src.search(/backdrop-filter\s*:/)), "no-backdrop-support",
      "No `@supports not (backdrop-filter: …)` fallback.",
      "Where backdrop-filter is unsupported the surface renders as a near-transparent box, so labels land directly on content.");
  }
}

function checkWebkitPrefix(file, src) {
  const re = /(^|[^-\w])backdrop-filter\s*:/g;
  let m;
  while ((m = re.exec(src))) {
    const start = Math.max(0, m.index - 400);
    const window_ = src.slice(start, m.index + 200);
    if (!/-webkit-backdrop-filter\s*:/.test(window_)) {
      add(WARN, file, lineOf(src, m.index), "webkit-prefix",
        "`backdrop-filter` without a neighbouring `-webkit-backdrop-filter`.",
        "Safari — the browser most likely to be running on Apple hardware, where this design is judged — still needs the prefix in several versions.");
    }
  }
}

function checkReducedMotion(file, src, project) {
  const animates = /(animation|transition)\s*:/.test(src) || /\blg-(morph|enter|lift)\b/.test(src);
  if (animates && !project.hasReducedMotion) {
    add(WARN, file, lineOf(src, src.search(/(animation|transition)\s*:/)), "reduced-motion",
      "Motion with no `prefers-reduced-motion` handling in the project.",
      "Reduced Motion should drop the elastic and morphing behaviour while keeping a plain opacity change — the information must still arrive.");
  }
}

/** Depth-tracked scan for a glass element inside another glass element. */
function checkNestedGlass(file, src) {
  if (!/class(Name)?\s*=/.test(src)) return;
  const GLASS = /\blg\b|\blg-(regular|clear|sm|lg|bar)\b/;
  const VOID = new Set(["img", "br", "hr", "input", "meta", "link", "source", "path", "circle", "rect", "i", "use"]);
  const tagRe = /<\/?([a-zA-Z][\w.-]*)((?:[^<>'"]|'[^']*'|"[^"]*"|\{[^{}]*\})*)\/?>/g;

  const stack = [];
  let m;
  while ((m = tagRe.exec(src))) {
    const [full, tag, attrs = ""] = m;
    if (full.startsWith("</")) {
      while (stack.length && stack[stack.length - 1].tag !== tag) stack.pop();
      stack.pop();
      continue;
    }
    const selfClosing = full.endsWith("/>") || VOID.has(tag.toLowerCase());
    const classMatch = attrs.match(/class(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/);
    const cls = classMatch ? (classMatch[1] || classMatch[2] || classMatch[3] || "") : "";
    const isGlass = GLASS.test(cls) && !/\blg-inset\b/.test(cls);

    if (isGlass && stack.some((f) => f.glass)) {
      add(ERROR, file, lineOf(src, m.index), "glass-on-glass",
        `Glass element <${tag}> nested inside another glass element.`,
        "Two translucent panes over each other produce mud. Elements sitting on glass should use a fill or vibrancy (`lg-inset`) so they read as part of the same surface.");
    }
    if (!selfClosing) stack.push({ tag, glass: isGlass || stack.some((f) => f.glass) });
  }
}

function checkSingleTint(file, src) {
  if (isLibraryFile(file)) return;

  // Only count actual USES: `lg-tint` inside a class attribute, or `prominent`
  // as a JSX prop. A selector definition or a mention in prose is not a use.
  const uses = [];
  for (const m of src.matchAll(/class(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)) {
    const cls = m[1] || m[2] || m[3] || "";
    if (/\blg-tint\b(?!-label)/.test(cls)) uses.push(m.index);
  }
  for (const m of src.matchAll(/<[A-Z][\w.]*[^>]*?\sprominent(?=[\s/>=])/g)) uses.push(m.index);

  if (uses.length > 1) {
    add(WARN, file, lineOf(src, uses[1]), "multiple-tints",
      `${uses.length} tinted/prominent elements in one file.`,
      "Tint marks the ONE primary action in a view. When everything is tinted nothing stands out — put brand colour in the content layer instead.");
  }
}

function checkHardcodedMaterial(file, src) {
  if (isLibraryFile(file)) return;
  for (const m of src.matchAll(/backdrop-filter\s*:\s*[^;]*blur\(\s*(\d+(?:\.\d+)?)(px|rem)/g)) {
    add(INFO, file, lineOf(src, m.index), "hardcoded-blur",
      `Hard-coded blur radius (${m[1]}${m[2]}).`,
      "Blur strength is part of the material and changes with element size. Drive it from `--lg-blur` so a bar and a sheet stay coherent.");
  }
  for (const m of src.matchAll(/border-radius\s*:\s*(\d+(?:\.\d+)?)(px|rem)/g)) {
    const v = parseFloat(m[1]);
    if (v > 2 && v !== 9999) {
      add(INFO, file, lineOf(src, m.index), "hardcoded-radius",
        `Hard-coded corner radius (${m[1]}${m[2]}).`,
        "Nested radii should derive from the parent (radius − padding), otherwise corners read pinched or flared. Put the calc on the child: `max(0px, calc(var(--radius-outer) - var(--pad)))`, or use the `.concentric` class.");
    }
  }
}

/**
 * Accessibility fallbacks that lose on specificity.
 *
 * Media queries add no specificity, so a rule inside
 * `@media (prefers-reduced-transparency: reduce)` written less specifically than
 * the rule it means to override simply does not apply. The setting is on, the
 * page looks unchanged, and nothing anywhere reports a problem. This shape has
 * bitten this codebase twice — once via `[data-lg-scheme]`, once via
 * `:nth-child()` — so it is worth a machine check.
 *
 * Only flags when the two rules actually compete: same leading class, same
 * declared property, and the outside rule wins.
 */
function checkA11ySpecificity(file, src) {
  const A11Y = /@media[^{]*prefers-(reduced-transparency|contrast|reduced-motion)[^{]*\{/g;

  const spec = (sel) => {
    const s = sel.trim();
    const ids = (s.match(/#[\w-]+/g) || []).length;
    const cls = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+(\([^)]*\))?/g) || []).length;
    const els = (s.match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length;
    return ids * 10000 + cls * 100 + els;
  };
  const classes = (sel) => sel.match(/\.[\w-]+/g) || [];
  const props = (body) => [...body.matchAll(/(^|[;{])\s*(-?[a-z-]+)\s*:/g)].map((m) => m[2]);
  // `.lg-edge` vs `.lg-edge--soft`, `.lg` vs `.lg-sm` — related by prefix, which
  // is exactly how the two real bugs slipped through. Exact-token matching misses
  // both.
  // The element a selector actually paints: the tag in its last compound, or ""
  // when it targets whatever carries the classes. `.lg` and
  // `.lg-edge--soft > i` are prefix-related but paint different boxes, so this
  // is what separates a real miss from noise.
  const target = (sel) => {
    const last = sel.trim().split(/[\s>+~]+/).filter(Boolean).pop() || "";
    const tag = last.match(/^[a-zA-Z][\w-]*/);
    return tag ? tag[0] : "";
  };
  const related = (a, b) =>
    target(a) === target(b) &&
    classes(a).some((x) => classes(b).some((y) => y.startsWith(x) || x.startsWith(y)));

  const ranges = [];
  let m;
  while ((m = A11Y.exec(src))) {
    let depth = 1, i = A11Y.lastIndex;
    while (i < src.length && depth > 0) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}") depth--;
      i++;
    }
    ranges.push([m.index, i]);
  }
  const inA11y = (idx) => ranges.some(([a, b]) => idx >= a && idx < b);

  // Rules outside any accessibility query, which the overrides must beat.
  const rivals = [];
  for (const r of src.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    if (inA11y(r.index)) continue;
    const ps = props(r[2]);
    if (!ps.length) continue;
    for (const sel of r[1].split(",")) {
      // A rule on `X::before` paints a different box than one on `X`; they never
      // compete, so comparing their specificity only produces false alarms.
      if (sel.includes("::") || !classes(sel).length) continue;
      rivals.push({ sel: sel.trim(), spec: spec(sel), props: new Set(ps) });
    }
  }

  for (const [a, b] of ranges) {
    // Evaluate the whole BLOCK, not rule by rule: a block routinely covers a
    // rival in one rule and mentions the same base class in another, and
    // per-rule comparison reads that as a miss.
    const covers = [];
    let firstLine = null;
    for (const r of src.slice(a, b).matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
      const ps = new Set(props(r[2]));
      if (!ps.size) continue;
      if (firstLine === null) firstLine = lineOf(src, a + r.index);
      for (const sel of r[1].split(",")) {
        if (sel.includes("::") || !classes(sel).length) continue;
        covers.push({ sel: sel.trim(), spec: spec(sel), props: ps, line: lineOf(src, a + r.index) });
      }
    }
    if (!covers.length) continue;

    const reported = new Set();
    for (const rival of rivals) {
      const related_ = covers.filter((c) => related(c.sel, rival.sel));
      if (!related_.length) continue;
      const shared = related_.filter((c) => [...c.props].some((p) => rival.props.has(p)));
      if (!shared.length) continue;
      // Covered if ANY related rule in this block both matches the specificity
      // and sets the contested property.
      const ok = shared.some((c) => c.spec >= rival.spec);
      if (ok) continue;
      const prop = [...shared[0].props].find((p) => rival.props.has(p));
      const key = `${rival.sel}|${prop}`;
      if (reported.has(key)) continue;
      reported.add(key);
      add(ERROR, file, shared[0].line, "a11y-specificity",
        `Accessibility override \`${shared[0].sel}\` is less specific than \`${rival.sel}\`, which also sets \`${prop}\`.`,
        "Media queries add no specificity, so this override never applies — the setting is on, the interface does not change, and nothing reports an error. Match the specificity of the rule you are overriding.");
    }
  }
}

function checkClearVariant(file, src) {
  if (!/\blg-clear\b/.test(src)) return;
  if (!/lg-clear--dimmed|data-lg-bg=["']media|rgb\(0 0 0 \/ 0\.3/.test(src)) {
    add(WARN, file, lineOf(src, src.search(/\blg-clear\b/)), "clear-without-dim",
      "`lg-clear` used with no dimming layer in sight.",
      "Clear glass has no adaptive behaviour, so without a dimming layer (~35% black over bright media) its labels and symbols become unreadable. If the content is already dark, say so with `data-lg-bg=\"media\"`.");
  }
}

/* ── run ─────────────────────────────────────────────────────────────────── */

const args = process.argv.slice(2);
const targets = args.length ? args : ["."];
const files = [...new Set(targets.flatMap((t) => walk(t)))];

if (!files.length) {
  console.error("No matching files found. Pass files or a directory.");
  process.exit(0);
}

// Offsets are preserved by stripComments, so line numbers stay accurate while
// prose about the material stops being mistaken for the material.
const sources = new Map();
for (const f of files) {
  try { sources.set(f, stripComments(readFileSync(f, "utf8"))); } catch { /* unreadable, skip */ }
}

const allSrc = [...sources.values()].join("\n");
const project = {
  allCss: allSrc,
  hasReducedTransparency: /prefers-reduced-transparency/.test(allSrc),
  hasContrast: /prefers-contrast/.test(allSrc),
  hasReducedMotion: /prefers-reduced-motion/.test(allSrc),
};

let glassFiles = 0;
for (const [file, src] of sources) {
  if (usesGlass(src)) glassFiles++;
  checkAccessibilityFallbacks(file, src, project);
  checkWebkitPrefix(file, src);
  checkReducedMotion(file, src, project);
  checkNestedGlass(file, src);
  checkSingleTint(file, src);
  checkHardcodedMaterial(file, src);
  checkA11ySpecificity(file, src);
  checkClearVariant(file, src);
}

/* Dedupe project-wide rules so one missing media query isn't reported 40 times. */
const PROJECT_RULES = new Set(["reduced-transparency", "increased-contrast", "no-backdrop-support", "reduced-motion"]);
const seen = new Set();
const report = findings.filter((f) => {
  if (!PROJECT_RULES.has(f.rule)) return true;
  if (seen.has(f.rule)) return false;
  seen.add(f.rule);
  return true;
});

const order = { [ERROR]: 0, [WARN]: 1, [INFO]: 2 };
report.sort((a, b) => order[a.level] - order[b.level] || a.file.localeCompare(b.file) || a.line - b.line);

const C = { ERROR: "\x1b[31m", WARN: "\x1b[33m", INFO: "\x1b[36m", dim: "\x1b[2m", off: "\x1b[0m" };

console.log(`\nLiquid Glass audit — ${files.length} files scanned, ${glassFiles} using the material\n`);

if (!report.length) {
  console.log("  Nothing mechanical to flag.\n");
} else {
  for (const f of report) {
    console.log(`${C[f.level]}${f.level}${C.off}  ${f.file}:${f.line}  ${C.dim}[${f.rule}]${C.off}`);
    console.log(`      ${f.message}`);
    console.log(`      ${C.dim}${f.why}${C.off}\n`);
  }
}

const errors = report.filter((f) => f.level === ERROR).length;
const warns = report.filter((f) => f.level === WARN).length;
console.log(`${errors} error(s), ${warns} warning(s), ${report.length - errors - warns} note(s).`);
console.log(`${C.dim}Mechanical checks only — walk references/checklist.md for the rest.${C.off}\n`);

process.exit(errors ? 1 : 0);
