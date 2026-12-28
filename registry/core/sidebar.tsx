"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CaretDown, List, SidebarSimple } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/elegance/collapsible";
import { Drawer, DrawerClose, DrawerContent } from "@/components/elegance/drawer";
import { IconButton, type IconButtonProps } from "@/components/elegance/icon-button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/elegance/popover";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText, useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type SidebarContextValue = {
  /** Phones show the sidebar in a drawer. */
  phone: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  toggle: () => void;
  animate: boolean;
  id: string;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);
/** True where rows show only their icons. */
const RailContext = React.createContext(false);

export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error("Place this part inside a SidebarProvider.");
  return context;
}

let query: MediaQueryList | undefined;
const phoneQuery = () => (query ??= matchMedia("(max-width: 47.99rem)"));
const subscribe = (listener: () => void) => {
  phoneQuery().addEventListener("change", listener);
  return () => phoneQuery().removeEventListener("change", listener);
};

export type SidebarProviderProps = React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where this browser keeps the open state. `null` keeps nothing. Not used together with `open`. */
  storageKey?: string | null;
};

/**
 * The frame of an app: a `Sidebar` and a `SidebarInset` side by side. It fills the window. Inside a smaller frame, give
 * it a height and `min-h-0`. The width of the sidebar is `--sidebar-width`.
 */
export function SidebarProvider({
  defaultOpen = true,
  open: controlled,
  onOpenChange,
  storageKey = "sidebar",
  className,
  ...props
}: SidebarProviderProps) {
  const id = React.useId();
  const phone = React.useSyncExternalStore(
    subscribe,
    () => phoneQuery().matches,
    () => false,
  );
  const [own, setOwn] = React.useState(defaultOpen);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  // The stored state is applied without motion. Only a person's own change moves.
  const [animate, setAnimate] = React.useState(false);
  const open = controlled ?? own;

  React.useLayoutEffect(() => {
    if (!storageKey) return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) setOwn(stored === "open");
    } catch {
      // Storage can be blocked. The state then lasts until the page closes.
    }
  }, [storageKey]);

  const setOpen = (next: boolean) => {
    setAnimate(true);
    setOwn(next);
    onOpenChange?.(next);
    if (!storageKey || controlled !== undefined) return;
    try {
      localStorage.setItem(storageKey, next ? "open" : "closed");
    } catch {
      // See above.
    }
  };

  return (
    <SidebarContext
      value={{
        phone,
        open,
        setOpen,
        drawerOpen,
        setDrawerOpen,
        toggle: () => (phone ? setDrawerOpen(!drawerOpen) : setOpen(!open)),
        animate,
        id,
      }}
    >
      <div className={cn("flex min-h-svh w-full [--sidebar-width:16rem]", className)} {...props} />
    </SidebarContext>
  );
}

export type SidebarProps = React.ComponentProps<"div"> & {
  /** What stays when it closes: a `rail` of icons, or nothing. */
  collapse?: "rail" | "hide";
  /** Names the drawer on phones. */
  label?: string;
  /** The button at the end of the drawer. It shows when it has the focus. */
  closeLabel?: string;
};

/** Holds `SidebarHeader`, `SidebarContent` and `SidebarFooter`. */
export function Sidebar({
  collapse = "rail",
  label: ownLabel,
  closeLabel: ownCloseLabel,
  className,
  children,
  ...props
}: SidebarProps) {
  const label = useText("Menu", ownLabel);
  const closeLabel = useText("Close menu", ownCloseLabel);
  const { phone, open, drawerOpen, setDrawerOpen, animate, id } = useSidebar();
  const rail = collapse === "rail" && !open && !phone;

  if (phone)
    return (
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent
          id={id}
          side={drawerOpen && document.documentElement.dir === "rtl" ? "right" : "left"}
          aria-label={label}
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) setDrawerOpen(false);
          }}
          className={cn("w-[min(18rem,calc(100vw-3rem))]", className)}
        >
          {children}
          <DrawerClose
            render={
              <Button variant="secondary" size="sm" className="absolute end-2 top-2 not-focus-visible:sr-only">
                {closeLabel}
              </Button>
            }
          />
        </DrawerContent>
      </Drawer>
    );

  return (
    <div
      id={id}
      className={cn(
        "sticky top-0 z-20 h-svh max-h-full shrink-0 overflow-clip border-border bg-card max-md:hidden",
        animate && "transition-[width,visibility] duration-180 ease-out motion-reduce:transition-none",
        open ? "w-(--sidebar-width) border-e" : rail ? "w-14.25 border-e" : "invisible w-0",
        className,
      )}
      {...props}
    >
      <RailContext value={rail}>
        <div className={cn("flex h-full flex-col", collapse === "hide" && "w-[calc(var(--sidebar-width)-var(--dot))]")}>
          {children}
        </div>
      </RailContext>
    </div>
  );
}

/** Stays in view above the rows. */
export function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("shrink-0 p-2 pb-0", className)} {...props} />;
}

/** The rows, which scroll on their own. */
export function SidebarContent({ "aria-label": ownLabel, className, ...props }: React.ComponentProps<"nav">) {
  const label = useText("Main", ownLabel);
  return (
    <nav
      data-slot="sidebar-content"
      aria-label={label}
      className={cn("scroll-thin min-h-0 flex-auto overflow-x-clip overflow-y-auto overscroll-contain", className)}
      {...props}
    />
  );
}

/** Stays in view below the rows. */
export function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="sidebar-footer" className={cn("shrink-0 border-t border-divider p-2", className)} {...props} />
  );
}

export type SidebarGroupProps = React.ComponentProps<"div"> & {
  label?: React.ReactNode;
  /** A small button at the end of the label's line. */
  action?: React.ReactNode;
};

export function SidebarGroup({ label, action, className, children, ...props }: SidebarGroupProps) {
  const rail = React.useContext(RailContext);
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={label ? id : undefined} className={cn("p-2 [&+&]:pt-0", className)} {...props}>
      {label && (
        <div className="flex h-8 items-center gap-2 ps-2.75 text-sm text-muted-foreground">
          <span id={id} className={cn("truncate", rail && "opacity-0")}>
            {label}
          </span>
          {action && !rail && <span className="ms-auto flex shrink-0">{action}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

export function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("flex flex-col gap-0.5", className)} {...props} />;
}

export function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li className={cn("min-w-0", className)} {...props} />;
}

export type SidebarMenuButtonProps = useRender.ComponentProps<"a"> & {
  /** All that shows in the rail. An `Avatar` fits a row with a `description`. */
  icon?: React.ReactNode;
  /** Marks the current page. */
  active?: boolean;
  /** Shown at the end of the row, such as a count. */
  detail?: React.ReactNode;
  /** A second line. It makes the row taller. */
  description?: React.ReactNode;
};

/** A row. It is a link: pass `render={<button type="button" />}` for an action or a menu. In the rail its text is a tooltip. */
export function SidebarMenuButton({
  icon,
  active = false,
  detail,
  description,
  render,
  className,
  children,
  ...props
}: SidebarMenuButtonProps) {
  const rail = React.useContext(RailContext);
  const element = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        className: cn(
          "focus-edge relative flex w-full cursor-pointer items-center gap-2.5 overflow-clip rounded-lg border border-transparent text-start font-medium transition-[background-color] duration-140 select-none hover:bg-accent active:bg-accent-press",
          "aria-[current]:bg-accent-press data-current:bg-accent-press",
          "[&_svg]:shrink-0 [&_svg]:text-muted-foreground [&>svg]:size-4.5 aria-[current]:[&>svg]:text-foreground",
          description ? "h-11 px-[3px]" : "h-9 px-2.5",
          className,
        ),
        children: (
          <>
            {icon}
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate">{children}</span>
              {description && (
                <span className="block truncate text-[0.8125rem] font-normal text-muted-foreground">{description}</span>
              )}
            </span>
            {detail !== undefined && (
              <span className="flex shrink-0 items-center text-sm font-normal text-muted-foreground tabular-nums">
                {detail}
              </span>
            )}
          </>
        ),
      },
      props,
    ),
  });
  if (!rail) return element;
  return (
    <Tooltip
      side="inline-end"
      content={children}
      detail={description ?? (typeof detail === "string" || typeof detail === "number" ? detail : undefined)}
    >
      {element as React.ReactElement<Record<string, unknown>>}
    </Tooltip>
  );
}

export type SidebarMenuSubProps = Pick<SidebarMenuButtonProps, "icon" | "detail" | "children"> & {
  label: React.ReactNode;
  /** One of its rows is the current page. Marks the row while those are out of view. */
  active?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/** A row that opens rows of its own: `SidebarMenuItem`s. In the rail they open in a panel beside the icon. */
export function SidebarMenuSub({
  label,
  icon,
  detail,
  active = false,
  defaultOpen = false,
  open: controlled,
  onOpenChange,
  children,
}: SidebarMenuSubProps) {
  const rail = React.useContext(RailContext);
  const [own, setOwn] = React.useState(defaultOpen);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const open = controlled ?? own;
  const button = <button type="button" />;

  if (rail)
    return (
      <Popover open={panelOpen} onOpenChange={setPanelOpen}>
        <PopoverTrigger
          openOnHover
          delay={80}
          render={
            <RowWithoutTooltip icon={icon} render={button} data-current={active ? "" : undefined}>
              {label}
            </RowWithoutTooltip>
          }
        />
        <PopoverContent
          detached
          side="inline-end"
          className="w-56 p-1.5"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) setPanelOpen(false);
          }}
        >
          <PopoverTitle className="px-2.75 pt-1 pb-1.5 text-sm font-normal text-muted-foreground">{label}</PopoverTitle>
          <RailContext value={false}>
            <SidebarMenu>{children}</SidebarMenu>
          </RailContext>
        </PopoverContent>
      </Popover>
    );

  return (
    <Collapsible
      open={open}
      onOpenChange={(next) => {
        setOwn(next);
        onOpenChange?.(next);
      }}
    >
      <CollapsibleTrigger
        render={
          <SidebarMenuButton
            icon={icon}
            render={button}
            data-current={active && !open ? "" : undefined}
            detail={
              <>
                {detail}
                <CaretDown
                  weight="bold"
                  className={cn(
                    "ms-2 size-3 transition-[rotate] duration-160 ease-out motion-reduce:transition-none",
                    open && "rotate-180",
                  )}
                />
              </>
            }
          />
        }
      >
        {label}
      </CollapsibleTrigger>
      <CollapsibleContent className="ms-4.75 border-s border-divider ps-1.75 pt-0.5">
        <SidebarMenu>{children}</SidebarMenu>
      </CollapsibleContent>
    </Collapsible>
  );
}

function RowWithoutTooltip(props: SidebarMenuButtonProps) {
  return (
    <RailContext value={false}>
      <SidebarMenuButton {...props} />
    </RailContext>
  );
}

const triggerWords = { openMenu: "Open menu", open: "Open sidebar", close: "Close sidebar" };

export type SidebarTriggerProps = Omit<IconButtonProps, "label"> & {
  /** One text for every state. */
  label?: string;
  labels?: Partial<typeof triggerWords>;
};

/** Opens and closes the sidebar, or its drawer on phones. Place it in the bar above the page. */
export function SidebarTrigger({ label, labels, onClick, ...props }: SidebarTriggerProps) {
  const text = useTexts(triggerWords, labels);
  const { phone, open, drawerOpen, toggle, id } = useSidebar();
  const shown = phone ? drawerOpen : open;
  return (
    <IconButton
      label={label ?? (phone ? text.openMenu : open ? text.close : text.open)}
      aria-expanded={shown}
      aria-controls={!phone || drawerOpen ? id : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
      {...props}
    >
      {phone ? <List className="size-4.5" /> : <SidebarSimple className="size-4.5 rtl:-scale-x-100" />}
    </IconButton>
  );
}

/** The page beside the sidebar. */
export function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return <main className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />;
}
