"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** A share of the group in percent, or a fixed number of pixels. */
type Limit = number | `${number}px`;

type Pane = { id: string; min: Limit; max: Limit; collapsible: boolean; collapsed: boolean };

type Group = {
  across: boolean;
  panes: Pane[];
  sizes: number[];
  extent: number;
  /** Moves the edge after a pane by a number of pixels, counted from where `start` measured the panes. */
  move: (index: number, offset: number, start: number[]) => void;
  measure: () => number[];
  finish: () => void;
  toggle: (index: number) => void;
};

const GroupContext = React.createContext<Group | null>(null);
const IndexContext = React.createContext(0);

const toPixels = (limit: Limit, extent: number) =>
  typeof limit === "number" ? (limit / 100) * extent : parseFloat(limit);

export type ResizablePanelGroupProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** `ResizablePanel`s with a `ResizableHandle` between each two, as direct children. */
  children: React.ReactNode;
  orientation?: "horizontal" | "vertical";
  /** The share of each panel in percent, after a handle was moved. Pass them back as `defaultSize` to restore them. */
  onSizesChange?: (sizes: number[]) => void;
};

/** Fills its container, so give that a height. */
export function ResizablePanelGroup({
  children,
  orientation = "horizontal",
  onSizesChange,
  className,
  ...props
}: ResizablePanelGroupProps) {
  const across = orientation === "horizontal";
  const root = React.useRef<HTMLDivElement>(null);
  const baseId = React.useId();
  const [extent, setExtent] = React.useState(0);
  const [moved, setMoved] = React.useState<number[]>([]);
  const [folded, setFolded] = React.useState<Record<number, boolean>>({});

  const parts = React.Children.toArray(children).filter(React.isValidElement);
  const panels = parts.filter((part): part is React.ReactElement<ResizablePanelProps> => part.type === ResizablePanel);
  const given = panels.map((panel) => panel.props.defaultSize);
  const left = 100 - given.reduce<number>((sum, size) => sum + (size ?? 0), 0);
  const free = given.filter((size) => size === undefined).length;
  const sizes = given.map((size, index) => moved[index] ?? size ?? left / free);
  const panes = panels.map(({ props: panel }, index): Pane => ({
    id: panel.id ?? `${baseId}${index}`,
    min: panel.minSize ?? 10,
    max: panel.maxSize ?? 100,
    collapsible: panel.collapsible ?? false,
    collapsed: panel.collapsed ?? folded[index] ?? false,
  }));

  React.useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setExtent(across ? node.offsetWidth : node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, [across]);

  const fold = (index: number, collapsed: boolean) => {
    if (panes[index].collapsed === collapsed) return;
    setFolded((now) => ({ ...now, [index]: collapsed }));
    panels[index].props.onCollapsedChange?.(collapsed);
  };

  const measure = () =>
    panes.map(({ id }) => {
      const rect = document.getElementById(id)?.getBoundingClientRect();
      return (across ? rect?.width : rect?.height) ?? 0;
    });

  const move = (index: number, offset: number, start: number[]) => {
    const [before, after] = [panes[index], panes[index + 1]];
    const all = start.reduce((sum, size) => sum + size, 0);
    const both = start[index] + start[index + 1];
    const wanted = start[index] + offset;
    const [minBefore, minAfter] = [toPixels(before.min, all), toPixels(after.min, all)];
    const foldBefore = before.collapsible && wanted < minBefore / 2;
    const foldAfter = after.collapsible && both - wanted < minAfter / 2;
    fold(index, foldBefore);
    fold(index + 1, foldAfter);
    if (foldBefore || foldAfter) return;
    const least = Math.max(minBefore, both - toPixels(after.max, all));
    const most = Math.min(toPixels(before.max, all), both - minAfter);
    const size = Math.max(least, Math.min(most, wanted));
    const share = (pixels: number) => Math.round((pixels / all) * 10000) / 100;
    setMoved(
      sizes.map((now, entry) => {
        if (entry === index) return share(size);
        if (entry === index + 1) return share(both - size);
        return panes[entry].collapsed ? now : share(start[entry]);
      }),
    );
  };

  const finish = () => onSizesChange?.(sizes);

  /** Closes or opens the collapsible panel next to a handle. */
  const toggle = (index: number) => {
    const target = panes[index].collapsible ? index : index + 1;
    if (panes[target].collapsible) fold(target, !panes[target].collapsed);
  };

  let panel = -1;
  return (
    <GroupContext value={{ across, panes, sizes, extent, move, measure, finish, toggle }}>
      <div ref={root} className={cn("flex size-full min-h-0 min-w-0", !across && "flex-col", className)} {...props}>
        {parts.map((part, index) => {
          if (part.type === ResizablePanel) panel += 1;
          return (
            <IndexContext key={part.key ?? index} value={panel}>
              {part}
            </IndexContext>
          );
        })}
      </div>
    </GroupContext>
  );
}

function useGroup() {
  const group = React.use(GroupContext);
  if (!group) throw new Error("Place ResizablePanel and ResizableHandle directly inside a ResizablePanelGroup.");
  return { ...group, index: React.use(IndexContext) };
}

export type ResizablePanelProps = React.ComponentProps<"div"> & {
  /** In percent. Panels without one share what is left. */
  defaultSize?: number;
  minSize?: Limit;
  maxSize?: Limit;
  /** Closes when it is dragged below half of `minSize`, and with Enter or a double click on the handle. */
  collapsible?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
};

/** Cuts off what does not fit. Put a `ScrollArea` with `h-full` inside when the content can be longer. */
export function ResizablePanel({
  defaultSize,
  minSize,
  maxSize,
  collapsible,
  collapsed,
  onCollapsedChange,
  className,
  style,
  ...props
}: ResizablePanelProps) {
  const { across, panes, sizes, index } = useGroup();
  const { id, min, collapsed: closed } = panes[index];
  const least = closed || typeof min === "number" ? 0 : min;
  return (
    <div
      {...props}
      id={id}
      inert={closed}
      data-collapsed={closed || undefined}
      style={{
        flex: closed ? "0 0 0px" : `${sizes[index]} 1 0px`,
        [across ? "minWidth" : "minHeight"]: least,
        ...style,
      }}
      className={cn("min-h-0 min-w-0 overflow-clip data-collapsed:invisible", className)}
    />
  );
}

export type ResizableHandleProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Names the handle for screen readers, such as "Width of the file list". */
  "aria-label": string;
};

/** Drag it, or focus it and use the arrow keys. With Shift they move further. */
export function ResizableHandle({ className, ...props }: ResizableHandleProps) {
  const { across, panes, sizes, extent, index, move, measure, finish, toggle } = useGroup();
  const [dragging, setDragging] = React.useState(false);
  const latest = React.useRef({ move, finish });
  React.useLayoutEffect(() => {
    latest.current = { move, finish };
  });

  const pane = panes[index];
  const visible = sizes.reduce((sum, size, entry) => sum + (panes[entry].collapsed ? 0 : size), 0);
  const percent = (limit: Limit) =>
    typeof limit === "number" ? limit : extent ? (parseFloat(limit) / extent) * 100 : 0;
  const now = pane.collapsed ? 0 : (sizes[index] / visible) * 100;
  const isRtl = (node: Element) => across && getComputedStyle(node).direction === "rtl";

  const press = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const node = event.currentTarget;
    const from = across ? event.clientX : event.clientY;
    const sign = isRtl(node) ? -1 : 1;
    const start = measure();
    const listeners = new AbortController();
    node.setPointerCapture(event.pointerId);
    setDragging(true);
    const drag = (next: PointerEvent) =>
      latest.current.move(index, ((across ? next.clientX : next.clientY) - from) * sign, start);
    const release = () => {
      listeners.abort();
      setDragging(false);
      latest.current.finish();
    };
    node.addEventListener("pointermove", drag, listeners);
    node.addEventListener("pointerup", release, listeners);
    node.addEventListener("pointercancel", release, listeners);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const start = measure();
    const both = start[index] + start[index + 1];
    const step = event.shiftKey ? 80 : 16;
    const forward = isRtl(event.currentTarget) ? "ArrowLeft" : "ArrowRight";
    const back = isRtl(event.currentTarget) ? "ArrowRight" : "ArrowLeft";
    // One step below the smallest size closes a panel, and one step opens it again.
    const opened = pane.collapsed ? toPixels(pane.min, extent) : step;
    const closing = pane.collapsible && start[index] - step < toPixels(pane.min, extent) - 1 ? start[index] : step;
    const offsets: Record<string, number> = {
      [across ? forward : "ArrowDown"]: opened,
      [across ? back : "ArrowUp"]: panes[index + 1].collapsed ? -toPixels(panes[index + 1].min, extent) : -closing,
      Home: toPixels(pane.min, extent) - start[index],
      End: both - toPixels(panes[index + 1].min, extent) - start[index],
    };
    if (event.key === "Enter") toggle(index);
    else if (event.key in offsets) move(index, offsets[event.key], start);
    else return;
    event.preventDefault();
    requestAnimationFrame(() => latest.current.finish());
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={across ? "vertical" : "horizontal"}
      aria-controls={pane.id}
      aria-valuenow={Math.round(now)}
      aria-valuemin={pane.collapsible ? 0 : Math.round(percent(pane.min))}
      aria-valuemax={Math.round(Math.min(percent(pane.max), 100 - percent(panes[index + 1].min)))}
      data-dragging={dragging || undefined}
      onPointerDown={press}
      onKeyDown={onKeyDown}
      onDoubleClick={() => toggle(index)}
      className={cn(
        "group relative z-2 shrink-0 touch-none bg-border transition-[background-color] duration-140 outline-none select-none hover:bg-mark focus-visible:bg-ring data-dragging:bg-ring",
        "before:absolute after:pointer-events-none after:absolute after:transition-[background-color] after:duration-140",
        across
          ? "w-(--dot) cursor-col-resize before:inset-y-0 before:-inset-x-3 after:inset-y-0 after:-inset-x-(--dot)"
          : "h-(--dot) cursor-row-resize before:inset-x-0 before:-inset-y-3 after:inset-x-0 after:-inset-y-(--dot)",
        "focus-visible:after:bg-ring data-dragging:after:bg-ring",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 left-1/2 z-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-input transition-[background-color] duration-140 group-hover:bg-mark group-focus-visible:bg-ring group-data-dragging:bg-ring",
          across ? "h-7 w-1.25" : "h-1.25 w-7",
        )}
      />
    </div>
  );
}
