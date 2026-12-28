"use client";

import * as React from "react";

type Sizes = { anchor: { height: number }; positioner: { height: number }; side: string };
type Anchor = Element | { contextElement?: Element } | React.RefObject<Element | null> | (() => unknown) | null;

/** The nearest dot of the screen. Layout counts in 64ths of a dot, which decides what happens halfway between two. */
function whole(value: number) {
  const dots = window.devicePixelRatio;
  return Math.round(Math.round(value * dots * 64) / 64) / dots;
}

/** The distance a popup keeps from the edges of the window. */
const edge = 8;

/** Halfway between two dots an anchor is drawn on the lower one. Less than a 64th of a dot takes its popup there too. */
const nudge = 0.004;

/** Positioner props for a popup that encloses its anchor. Pair with the `panel-around` class. */
export const around = {
  align: "start",
  // Above its anchor, a popup is drawn in a whole number of dots, so its lower edge is counted from that height.
  sideOffset: ({ anchor, positioner, side }: Sizes) =>
    side === "top" ? whole(positioner.height) - positioner.height - anchor.height - nudge : nudge - anchor.height,
  collisionAvoidance: { side: "flip", align: "none", fallbackAxisSide: "none" },
  collisionPadding: edge,
} as const;

/** Positioner props for a popup that can be wider than its anchor. Pair with the `panel-step` class and a `Joint`. */
export const step = {
  align: "start",
  sideOffset: ({ anchor }: Sizes) => -anchor.height,
  arrowPadding: 0,
  collisionAvoidance: { side: "flip", align: "flip", fallbackAxisSide: "none" },
  collisionPadding: edge,
} as const;

/** Borders are drawn in whole dots of the screen, so at some scales a line is thinner than a pixel. */
const lineWidth = () => Math.max(1, Math.floor(window.devicePixelRatio)) / window.devicePixelRatio;

/** Like `step`, for an anchor whose lines belong to the frame around it. The outline then runs along those lines. */
export const cellStep = {
  ...step,
  sideOffset: ({ anchor }: Sizes) => -anchor.height - lineWidth(),
  alignOffset: () => -lineWidth(),
} as const;

/** For content that reaches the edges of a panel. Its corners follow the outline, also where that is square at the joint. */
export const panelCorners =
  "rounded-tl-(--top-left,calc(var(--radius)-1px)) rounded-tr-(--top-right,calc(var(--radius)-1px)) rounded-bl-(--bottom-left,calc(var(--radius)-1px)) rounded-br-(--bottom-right,calc(var(--radius)-1px))";

function elementOf(anchor: unknown): HTMLElement | null {
  if (typeof anchor === "function") return elementOf(anchor());
  if (anchor instanceof HTMLElement) return anchor;
  if (anchor && typeof anchor === "object" && "current" in anchor) return elementOf(anchor.current);
  return null;
}

export type JointProps = React.ComponentProps<"div"> & {
  open: boolean;
  /** The element the popup belongs to, when it is not the trigger. */
  anchor?: Anchor;
  /** Set it with `cellStep`. */
  cell?: boolean;
};

/** Whether an element has a place of its own to count dots from. */
function isMoved(element: Element) {
  const { transform, translate, scale, rotate } = getComputedStyle(element);
  return [transform, translate, scale, rotate].some((value) => value && value !== "none");
}

/**
 * Where the edges of an element are drawn. A box that lies between two dots of the screen is drawn on whole ones,
 * counted from the nearest element around it that is moved by a transform.
 */
function drawnEdges(element: Element) {
  let origin = element.parentElement;
  while (origin && !isMoved(origin)) origin = origin.parentElement;
  const { left: x, top: y } = origin?.getBoundingClientRect() ?? { left: 0, top: 0 };
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return {
    left: x + whole(left - x),
    right: x + whole(right - x),
    top: y + whole(top - y),
    bottom: y + whole(bottom - y),
  };
}

/** Lays the joint exactly over the place where its trigger is drawn. */
function align(popup: HTMLElement, joint: HTMLElement, target: HTMLElement, outside: number) {
  const { left, right, top, bottom } = drawnEdges(target);
  if (left === right) return;
  popup.style.setProperty("--joint-width", `${right - left + 2 * outside}px`);
  popup.style.setProperty("--joint-height", `${bottom - top + 2 * outside}px`);
  const now = drawnEdges(joint);
  const [byX, byY] = [left - outside - now.left, top - outside - now.top];
  // Anything further away is a popup on its way to another place. A trigger at the edge of the window is an exception,
  // because the popup keeps its distance from that edge.
  const atEdge = left < edge || right > document.documentElement.clientWidth - edge;
  if (Math.abs(byX) > (atEdge ? edge + 1.5 : 1.5) || Math.abs(byY) > 1.5) return;
  const [oldX = 0, oldY = 0] = popup.style.translate.split(" ").map((part) => parseFloat(part) || 0);
  if (Math.abs(byX) > 0.01 || Math.abs(byY) > 0.01) popup.style.translate = `${oldX + byX}px ${oldY + byY}px`;
}

/** A step narrower than this would hardly leave room for the rounded corner. */
const leastStep = 24;

/** From this width on a trigger is wide enough for a menu to have the same width, if its rows fit. */
const wideTrigger = 140;

/**
 * The part of a stepped outline that runs around the trigger. Render it as the popup's arrow, so it follows the
 * trigger when the popup has to shift. While open, the trigger gives up its own border and gets `data-joined`.
 */
export function Joint({ ref, open, anchor, cell = false, ...props }: JointProps) {
  const line = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => line.current!, []);
  React.useLayoutEffect(() => {
    const popup = line.current?.parentElement;
    if (!line.current || !popup || !open) return;
    const outside = cell ? lineWidth() : 0;
    popup.style.setProperty("--dot", `${lineWidth()}px`);
    if (cell) popup.style.setProperty("--line", `${outside}px`);
    const target = elementOf(anchor) ?? document.querySelector<HTMLElement>(`[aria-controls="${popup.id}"]`);
    if (target && target.offsetWidth >= wideTrigger) popup.style.setProperty("--menu-width", "0px");
    const spare = popup.offsetWidth - line.current.offsetWidth;
    if (spare > 1.5 && spare < leastStep) popup.style.minWidth = `${line.current.offsetWidth + leastStep}px`;
    const start = parseFloat(line.current.style.left) || 0;
    const end = popup.offsetWidth - start - line.current.offsetWidth;
    popup.dataset.joint = spare <= 1.5 ? "full" : start <= 1.5 ? "left" : end <= 1.5 ? "right" : "middle";
    if (!target) return;
    const look = getComputedStyle(target);
    const widen = (corner: string) => (parseFloat(corner) ? `${parseFloat(corner) + outside}px` : "0px");
    const { borderTopLeftRadius, borderTopRightRadius, borderBottomRightRadius, borderBottomLeftRadius } = look;
    const corners = [borderTopLeftRadius, borderTopRightRadius, borderBottomRightRadius, borderBottomLeftRadius].map(
      widen,
    );
    line.current.style.setProperty("--joint-radius", corners.join(" "));
    line.current.style.setProperty("--joint-corner", corners[popup.dataset.side === "top" ? 0 : 3]);
    target.dataset.joined = "";
    const joint = line.current;
    align(popup, joint, target, outside);
    const moved = new MutationObserver(() => align(popup, joint, target, outside));
    if (popup.parentElement) moved.observe(popup.parentElement, { attributes: true, attributeFilter: ["style"] });
    return () => {
      moved.disconnect();
      delete target.dataset.joined;
    };
  });
  return <div ref={line} {...props} className="panel-joint" />;
}
