/* ─────────────────────────────────────────────────────────────────────────────
   Liquid Glass — React wrappers
   Thin layer over liquid-glass.css. Deliberately unstyled beyond the material:
   spacing, type and colour belong to the design, not to the material.

   import "./tokens.css";
   import "./liquid-glass.css";
   ───────────────────────────────────────────────────────────────────────────── */

import {
  createContext, forwardRef, useContext, useEffect, useLayoutEffect,
  useRef, useState,
  type ComponentPropsWithoutRef, type CSSProperties, type ElementType,
  type ReactNode, type RefObject,
} from "react";

/* ── Shared props ──────────────────────────────────────────────────────── */

type Variant = "regular" | "clear";
type Size = "sm" | "lg";

/* Passthrough props come from the real DOM prop types rather than an
   `[key: string]: unknown` index signature. An index signature widens every
   destructured member to `unknown`, so `as` stops being a valid JSX component
   and `{...rest}` stops being spreadable — three `tsc --strict` errors that only
   show up once someone actually typechecks the file. */
type PassThrough = Omit<
  ComponentPropsWithoutRef<"div">,
  "style" | "color" | "children" | "className"
>;

export interface GlassProps extends PassThrough {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** `regular` is legible over anything and is right ~90% of the time.
   *  `clear` is only valid over media, with a dimming layer, under bold content. */
  variant?: Variant;
  /** Size changes the material, not just the dimensions: `lg` simulates thicker
   *  glass and never flips light/dark. */
  size?: Size;
  /** Flip light/dark based on the `data-lg-bg` zone underneath. Ignored on `lg`. */
  adaptive?: boolean;
  /** Tint the background — reserve for the ONE primary action in the view. */
  tinted?: boolean;
  /** Adds press/hover illumination and a 44px minimum target. */
  interactive?: boolean;
  /** Dimming layer required by `clear` over bright media. */
  dimmed?: boolean;
  /** Opt into the SVG refraction tier (needs <LensFilter /> mounted). */
  refract?: boolean;
  radius?: string | number;
  as?: ElementType;
}

function glassClasses({
  variant = "regular", size, adaptive, tinted, interactive, dimmed, refract, className,
}: GlassProps) {
  return [
    "lg",
    variant === "clear" ? "lg-clear" : "lg-regular",
    dimmed && variant === "clear" && "lg-clear--dimmed",
    size && `lg-${size}`,
    tinted && "lg-tint",
    interactive && "lg-interactive",
    refract && "lg-refract",
    className,
  ].filter(Boolean).join(" ");
}

/* ── Glass: the primitive ──────────────────────────────────────────────── */

export const Glass = forwardRef<HTMLElement, GlassProps>(function Glass(props, ref) {
  const {
    as: Tag = "div", children, style, radius, adaptive, size,
    variant, tinted, interactive, dimmed, refract, className, ...rest
  } = props;

  return (
    <Tag
      ref={ref}
      className={glassClasses(props)}
      data-lg-adaptive={adaptive && size !== "lg" ? "" : undefined}
      style={{ ...(radius != null ? { ["--lg-radius" as string]: typeof radius === "number" ? `${radius}px` : radius } : null), ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
});

/* ── Concentric: nested radii that actually nest ───────────────────────────
   radius = parent radius − padding. Guessing here is what produces corners
   that read pinched or flared. */

const RadiusContext = createContext<string>("var(--radius-card)");

export function Concentric({
  padding = "var(--sp-3)", radius, children, className, style, as: Tag = "div", ...rest
}: PassThrough & {
  padding?: string; radius?: string; children?: ReactNode;
  className?: string; style?: CSSProperties; as?: ElementType;
}) {
  const parent = useContext(RadiusContext);
  const outer = radius ?? parent;
  const inner = `max(0px, calc(${outer} - ${padding}))`;

  return (
    <RadiusContext.Provider value={inner}>
      <Tag
        className={className}
        style={{ padding, borderRadius: outer, ...style }}
        {...rest}
      >
        {children}
      </Tag>
    </RadiusContext.Provider>
  );
}

/** Read the radius a child should use to sit concentrically in its parent. */
export const useConcentricRadius = () => useContext(RadiusContext);

/* ── Bars ──────────────────────────────────────────────────────────────────
   Toolbars and tab bars are small glass: thin, adaptive, capsule.
   Group items by function and frequency; emphasis comes from layout and
   grouping, not from added backgrounds or borders. */

export function GlassBar({
  children, position = "top", className, ...rest
}: GlassProps & { position?: "top" | "bottom" | "static" }) {
  return (
    <Glass
      as="nav"
      size="sm"
      adaptive
      radius="var(--radius-capsule)"
      className={["lg-bar", className].filter(Boolean).join(" ")}
      style={{
        display: "flex", alignItems: "center", gap: "var(--sp-2)",
        padding: "var(--sp-2) var(--sp-3)",
        ...(position !== "static" && {
          position: "fixed", left: "50%", transform: "translateX(-50%)",
          zIndex: 50, [position]: "max(var(--sp-4), env(safe-area-inset-" + position + "))",
        }),
      }}
      {...rest}
    >
      {children}
    </Glass>
  );
}

/* ── Button ────────────────────────────────────────────────────────────────
   `prominent` is the tinted primary action. Exactly one per view — when
   everything is tinted, nothing reads as primary. Never give the primary role
   to a destructive action, even when it is the likeliest choice. */

export function GlassButton({
  children, prominent = false, className, ...rest
}: GlassProps & { prominent?: boolean }) {
  return (
    <Glass
      as="button"
      size="sm"
      interactive
      adaptive={!prominent}
      tinted={prominent}
      radius="var(--radius-capsule)"
      className={className}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        gap: "var(--sp-2)", padding: "var(--sp-2) var(--sp-5)",
        font: `${prominent ? 600 : 400} var(--text-body)/1 var(--font-ui)`,
        border: "none", color: "var(--lg-fg)",
      }}
      {...rest}
    >
      {children}
    </Glass>
  );
}

/* ── Sheet ─────────────────────────────────────────────────────────────────
   Large glass: thicker material, no light/dark flip, inset from the edges so
   content peeks through beneath it. Springs from its trigger rather than from
   the bottom of the screen. Pair with a dimming layer when the task interrupts
   the main flow; omit it when the task runs in parallel. */

export function GlassSheet({
  open, onClose, triggerRef, children, dim = true, className, ...rest
}: GlassProps & {
  open: boolean;
  onClose?: () => void;
  triggerRef?: RefObject<HTMLElement | null>;
  dim?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !ref.current || !triggerRef?.current) return;
    const t = triggerRef.current.getBoundingClientRect();
    const s = ref.current.getBoundingClientRect();
    if (!s.width || !s.height) return;
    const x = ((t.left + t.width / 2 - s.left) / s.width) * 100;
    const y = ((t.top + t.height / 2 - s.top) / s.height) * 100;
    ref.current.style.setProperty("--lg-origin-x", `${Math.max(0, Math.min(100, x))}%`);
    ref.current.style.setProperty("--lg-origin-y", `${Math.max(0, Math.min(100, y))}%`);
  }, [open, triggerRef]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {dim && (
        <div
          onClick={onClose}
          style={{
            position: "fixed", inset: 0, zIndex: 60,
            background: "rgb(0 0 0 / 0.28)",
            animation: "lg-fade var(--dur-fast) var(--ease-out) both",
          }}
        />
      )}
      <Glass
        ref={ref as never}
        as="div"
        size="lg"
        role="dialog"
        aria-modal={dim ? "true" : undefined}
        radius="var(--radius-window)"
        className={["lg-morph", className].filter(Boolean).join(" ")}
        style={{
          position: "fixed", zIndex: 61,
          left: "var(--sp-2)", right: "var(--sp-2)",
          bottom: "max(var(--sp-2), env(safe-area-inset-bottom))",
          maxHeight: "88dvh", overflow: "auto",
          padding: "var(--sp-5)",
        }}
        {...rest}
      >
        {children}
      </Glass>
    </>
  );
}

/* ── Scroll edge effect ────────────────────────────────────────────────────
   Only where floating UI actually overlaps scrolling content. One per view;
   never stack soft and hard. */

export function ScrollEdge({
  style: edgeStyle = "soft", position = "top", height = 120, scrollerRef,
}: {
  style?: "soft" | "hard";
  position?: "top" | "bottom";
  height?: number;
  scrollerRef?: RefObject<HTMLElement | null>;
}) {
  const [visible, setVisible] = useState(!scrollerRef);

  useEffect(() => {
    const el = scrollerRef?.current;
    if (!el) return;
    const onScroll = () => setVisible(el.scrollTop > 2);
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, [scrollerRef]);

  return (
    <div
      aria-hidden="true"
      className={[
        "lg-edge", `lg-edge--${edgeStyle}`, position === "bottom" && "lg-edge--bottom",
      ].filter(Boolean).join(" ")}
      style={{
        ["--lg-edge-h" as string]: `${height}px`,
        opacity: visible ? 1 : 0,
        transition: "opacity var(--dur-fast) var(--ease-out)",
      }}
    >
      {edgeStyle === "soft" && <><i /><i /><i /><i /><i /></>}
    </div>
  );
}

/* ── Zones ─────────────────────────────────────────────────────────────────
   Declare what the glass is flying over so it can adapt. Wrap sections of the
   page; adaptive small glass overlapping them flips to match. */

export function GlassZone({
  kind, children, as: Tag = "section", ...rest
}: { kind: "light" | "dark" | "media" | "text"; children?: ReactNode; as?: ElementType; [k: string]: unknown }) {
  return <Tag data-lg-bg={kind} {...rest}>{children}</Tag>;
}
