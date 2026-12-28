"use client";

import * as React from "react";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { X } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };
type Side = "top" | "right" | "bottom" | "left";
type SnapPoint = BaseDrawer.Root.SnapPoint;

const DrawerContext = React.createContext<{
  setSide: (side: Side) => void;
  snapPoints?: SnapPoint[];
  snapPoint: SnapPoint | null;
  setSnapPoint: (point: SnapPoint | null) => void;
}>({ setSide: () => undefined, snapPoint: null, setSnapPoint: () => undefined });

const swipes = { top: "up", right: "right", bottom: "down", left: "left" } as const;

export type DrawerProps<Payload = unknown> = Omit<
  BaseDrawer.Root.Props<Payload>,
  "swipeDirection" | "snapPoints" | "onSnapPointChange"
> & {
  /** Rest heights for `side="bottom"`, lowest first: `0.5` is half the screen, `"20rem"` a fixed height. */
  snapPoints?: SnapPoint[];
  onSnapPointChange?: (snapPoint: SnapPoint | null) => void;
};

export function Drawer<Payload>({
  snapPoints,
  snapPoint: controlledPoint,
  defaultSnapPoint = snapPoints?.[0] ?? null,
  onSnapPointChange,
  ...props
}: DrawerProps<Payload>) {
  const [side, setSide] = React.useState<Side>("right");
  const [ownPoint, setOwnPoint] = React.useState(defaultSnapPoint);
  const snapPoint = controlledPoint === undefined ? ownPoint : controlledPoint;
  const setSnapPoint = (point: SnapPoint | null) => {
    setOwnPoint(point);
    onSnapPointChange?.(point);
  };
  return (
    <DrawerContext value={{ setSide, snapPoints, snapPoint, setSnapPoint }}>
      <BaseDrawer.Root
        swipeDirection={swipes[side]}
        snapPoints={snapPoints}
        snapPoint={snapPoint}
        defaultSnapPoint={defaultSnapPoint}
        onSnapPointChange={setSnapPoint}
        {...props}
      />
    </DrawerContext>
  );
}

export const DrawerTrigger = BaseDrawer.Trigger;
export const DrawerClose = BaseDrawer.Close;

const viewports = {
  top: "items-start justify-center",
  right: "",
  bottom: "items-end justify-center",
  left: "",
};

/* `before` fills the gap at the screen edge while the panel is pulled inward.
   An action bar is square where it meets the edge of the screen. */
const sides = {
  top: cn(
    "max-h-[calc(100dvh-1.5rem)] w-full max-w-160 rounded-b-xl border-t-0 max-sm:border-x-0 before:inset-x-0 before:bottom-full before:h-8 after:-inset-x-(--dot) after:top-0 after:-bottom-(--dot) max-sm:after:inset-x-0",
    "h-(--drawer-height) data-nested-drawer-open:h-(--drawer-frontmost-height)",
    "[transform:translateY(calc(var(--drawer-swipe-movement-y)+var(--nested-drawers)*0.75rem))]",
    "data-ending-style:[transform:translateY(-1rem)] data-starting-style:[transform:translateY(-1rem)]",
    "data-swipe-dismiss:data-ending-style:[transform:translateY(-100%)]",
    "[--frame-top:0px]",
  ),
  right: cn(
    "ml-auto h-full w-[min(26rem,calc(100vw-3rem))] rounded-l-xl border-y-0 border-r-0 before:inset-y-0 before:left-full before:w-8 after:inset-y-0 after:right-0 after:-left-(--dot)",
    "[transform:translateX(calc(var(--drawer-swipe-movement-x)-var(--nested-drawers)*1.25rem))]",
    "data-ending-style:[transform:translateX(1rem)] data-starting-style:[transform:translateX(1rem)]",
    "data-swipe-dismiss:data-ending-style:[transform:translateX(100%)]",
    "[--bottom-right:0px] [--top-right:0px]",
    "[&>*>:not([data-slot])>*]:rounded-br-none [&>*>:not([data-slot])>*]:after:rounded-br-none",
  ),
  bottom: cn(
    "max-h-[calc(100dvh-1.5rem)] w-full max-w-160 rounded-t-xl border-b-0 max-sm:border-x-0 before:inset-x-0 before:top-full before:h-8 after:-inset-x-(--dot) after:-top-(--dot) after:bottom-0 max-sm:after:inset-x-0",
    "h-(--drawer-height) data-nested-drawer-open:h-(--drawer-frontmost-height)",
    "[transform:translateY(calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y)-var(--nested-drawers)*0.75rem))]",
    "data-ending-style:[transform:translateY(calc(var(--drawer-snap-point-offset)+1rem))] data-starting-style:[transform:translateY(calc(var(--drawer-snap-point-offset)+1rem))]",
    "data-swipe-dismiss:data-ending-style:[transform:translateY(100%)]",
    "[--frame-bottom:0px]",
    "[&>*>:not([data-slot])>*]:rounded-b-none [&>*>:not([data-slot])>*]:after:rounded-b-none",
  ),
  left: cn(
    "mr-auto h-full w-[min(26rem,calc(100vw-3rem))] rounded-r-xl border-y-0 border-l-0 before:inset-y-0 before:right-full before:w-8 after:inset-y-0 after:-right-(--dot) after:left-0",
    "[transform:translateX(calc(var(--drawer-swipe-movement-x)+var(--nested-drawers)*1.25rem))]",
    "data-ending-style:[transform:translateX(-1rem)] data-starting-style:[transform:translateX(-1rem)]",
    "data-swipe-dismiss:data-ending-style:[transform:translateX(-100%)]",
    "[--bottom-left:0px] [--top-left:0px]",
    "[&>*>:not([data-slot])>*]:rounded-bl-none [&>*>:not([data-slot])>*]:after:rounded-bl-none",
  ),
};

export type DrawerContentProps = WithClass<BaseDrawer.Popup.Props> & {
  /** The edge of the screen the panel is attached to. Swiping toward it closes the panel. */
  side?: Side;
  /** Adds a close button in the corner. */
  closable?: boolean;
  /** Names that button. */
  closeLabel?: string;
  /** Names the handle that changes the height. */
  handleLabel?: string;
};

/** Compose with `DrawerHeader`, `DrawerBody` and, last, an `ActionBar`. The body scrolls between the two. */
export function DrawerContent({
  side = "right",
  closable = false,
  closeLabel: ownCloseLabel,
  handleLabel: ownHandleLabel,
  className,
  children,
  ...props
}: DrawerContentProps) {
  const closeLabel = useText("Close", ownCloseLabel);
  const handleLabel = useText("Panel height", ownHandleLabel);
  const { setSide, snapPoints } = React.useContext(DrawerContext);
  React.useLayoutEffect(() => setSide(side), [side, setSide]);
  const rests = side === "bottom" && !!snapPoints;
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop
        className={cn(
          "fixed inset-0 z-40 bg-overlay transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-none",
          !rests && "opacity-[calc(1-var(--drawer-swipe-progress))]",
        )}
      />
      <BaseDrawer.Viewport className={cn("fixed inset-0 z-50 flex", viewports[side])}>
        <BaseDrawer.Popup
          data-closable={closable || undefined}
          className={cn(
            "group/drawer frame relative flex flex-col border border-transparent bg-popover bg-clip-padding text-popover-foreground shadow-panel outline-none dark:border-input",
            "transition-[transform,opacity,height,padding] duration-180 ease-out data-swiping:select-none motion-reduce:transition-none",
            "data-ending-style:opacity-0 data-starting-style:opacity-0 data-swipe-dismiss:data-ending-style:opacity-100",
            "before:absolute before:bg-popover",
            "after:pointer-events-none after:absolute after:rounded-[inherit] after:bg-overlay after:opacity-0 after:transition-opacity after:duration-180 data-nested-drawer-open:after:opacity-100",
            sides[side],
            rests &&
              "h-[calc(100dvh-1.5rem)] pb-[max(0px,calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y)))]",
            className,
          )}
          {...props}
        >
          {side === "bottom" && <DrawerHandle label={handleLabel} />}
          <BaseDrawer.Content className="flex min-h-0 flex-auto flex-col">{children}</BaseDrawer.Content>
          {closable && (
            <BaseDrawer.Close
              render={
                <Button variant="ghost" size="icon-sm" aria-label={closeLabel} className="absolute end-3 top-3">
                  <X weight="bold" className="size-4" />
                </Button>
              }
            />
          )}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

/** With rest heights it takes focus: the arrow keys and a click change the height, as dragging does. */
function DrawerHandle({ label }: { label: string }) {
  const { snapPoints, snapPoint, setSnapPoint } = React.useContext(DrawerContext);
  const className = "grid h-5 shrink-0 place-items-center rounded-t-xl";
  const bar = (
    <span
      aria-hidden
      className="mt-1 h-1 w-9 rounded-full bg-input outline-offset-3 outline-ring group-focus-visible/handle:outline-2"
    />
  );
  if (!snapPoints || snapPoints.length < 2) return <div className={className}>{bar}</div>;

  const index = Math.max(0, snapPoints.indexOf(snapPoint ?? snapPoints[0]));
  const last = snapPoints.length - 1;
  const move = (to: number) => setSnapPoint(snapPoints[Math.min(last, Math.max(0, to))]);
  const keys: Record<string, number> = { ArrowUp: index + 1, ArrowDown: index - 1, Home: 0, End: last };

  // The panel captures the pointer for dragging, so a click never reaches the handle.
  const press = (down: React.PointerEvent) => {
    const listeners = new AbortController();
    const release = (up: PointerEvent) => {
      listeners.abort();
      if (up.type === "pointerup" && Math.abs(up.clientY - down.clientY) < 4) move(index === last ? 0 : index + 1);
    };
    window.addEventListener("pointerup", release, listeners);
    window.addEventListener("pointercancel", release, listeners);
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="horizontal"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={snapPoints.length}
      aria-valuenow={index + 1}
      onKeyDown={(event) => {
        if (!(event.key in keys)) return;
        event.preventDefault();
        move(keys[event.key]);
      }}
      onPointerDown={press}
      className={cn(className, "group/handle cursor-grab outline-none active:cursor-grabbing")}
    >
      {bar}
    </div>
  );
}

/** Stays in view above the body. */
export function DrawerHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="drawer-header"
      className={cn(
        "shrink-0 border-b border-border px-5.5 py-4 group-data-closable/drawer:pe-14 group-data-[swipe-direction=down]/drawer:pt-2",
        className,
      )}
      {...props}
    />
  );
}

export function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn("scroll-thin min-h-0 flex-auto overflow-y-auto overscroll-contain px-5.5 py-5", className)}
      {...props}
    />
  );
}

export function DrawerTitle({ className, ...props }: WithClass<BaseDrawer.Title.Props>) {
  return <BaseDrawer.Title className={cn("text-lg leading-snug font-semibold text-balance", className)} {...props} />;
}

export function DrawerDescription({ className, ...props }: WithClass<BaseDrawer.Description.Props>) {
  return <BaseDrawer.Description className={cn("mt-0.5 text-muted-foreground", className)} {...props} />;
}
