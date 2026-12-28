"use client";

import * as React from "react";
import { NavigationMenu as BaseMenu } from "@base-ui/react/navigation-menu";
import { CaretDown } from "@phosphor-icons/react";
import { useHoverPress } from "@/components/elegance/hover-press";
import { around, Joint, step } from "@/components/elegance/joined";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

const MenuContext = React.createContext({ openOnHover: true, wide: false });
const PanelContext = React.createContext(false);

export type NavigationMenuProps = WithClass<BaseMenu.Root.Props> & {
  /** Off: menus open only by a click or a key. Touch always opens them by a tap. */
  openOnHover?: boolean;
  /** The bar that holds the menu. The panel then gets the full width of the bar and one outline with it. */
  anchor?: React.RefObject<HTMLElement | null>;
  /** Classes for the panel, such as `[--panel-corner:0px]` for a bar with square corners. */
  panelClassName?: string;
};

/**
 * Compose with `NavigationMenuList` and a `NavigationMenuItem` for each menu or link. While a wide panel is open, its
 * bar has the attribute `data-joined`: give the bar `data-joined:bg-popover`.
 */
export function NavigationMenu({
  openOnHover = true,
  anchor,
  panelClassName,
  delay = 80,
  closeDelay = 120,
  "aria-label": ownLabel,
  onValueChange,
  className,
  children,
  ...props
}: NavigationMenuProps) {
  const label = useText("Main", ownLabel);
  const stays = useHoverPress();
  const body = (
    <div>
      <BaseMenu.Viewport className="scroll-thin max-h-[var(--panel-room,var(--available-height))] overflow-y-auto rounded-[inherit]" />
    </div>
  );
  return (
    <BaseMenu.Root
      aria-label={label}
      delay={delay}
      closeDelay={closeDelay}
      onValueChange={(value, details) => {
        if (!openOnHover && details.reason === "trigger-hover") details.cancel();
        else if (!stays(value !== null, details)) onValueChange?.(value, details);
      }}
      className={cn("min-w-0", className)}
      {...props}
    >
      <MenuContext value={{ openOnHover, wide: !!anchor }}>{children}</MenuContext>
      <BaseMenu.Portal>
        {/* Base UI turns on pointer events here while the pointer is on a trigger. The panel lies over the bar, so
            that would cover the other triggers. */}
        <BaseMenu.Positioner
          {...(anchor ? around : step)}
          anchor={anchor}
          className="pointer-events-none! z-50 outline-none"
        >
          {anchor ? (
            <BaseMenu.Popup
              render={(popup, { open }) => <BarPanel {...popup} open={open} bar={anchor} />}
              className={cn(
                "panel-around text-[0.9375rem] [--collar:var(--panel-corner)] [--panel-corner:calc(var(--radius)+4px)] [--panel-room:calc(var(--available-height)-var(--anchor-height))]",
                "rounded-(--panel-corner) *:rounded-b-[max(0px,calc(var(--panel-corner)-1px))]",
                // Fills only the two corners, so the lower edge of the bar's content stays in view.
                "after:bg-transparent after:[background:linear-gradient(var(--popover)_0_0)_left/var(--collar)_100%_no-repeat,linear-gradient(var(--popover)_0_0)_right/var(--collar)_100%_no-repeat]",
                panelClassName,
              )}
            >
              {body}
            </BaseMenu.Popup>
          ) : (
            <BaseMenu.Popup render={<div />} className={cn("panel-step text-[0.9375rem]", panelClassName)}>
              <BaseMenu.Arrow render={(line, { open }) => <Joint {...line} open={open} />} />
              {body}
            </BaseMenu.Popup>
          )}
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

type BarPanelProps = React.ComponentProps<"div"> & { open: boolean; bar: React.RefObject<HTMLElement | null> };

function BarPanel({ open, bar, ...props }: BarPanelProps) {
  React.useLayoutEffect(() => {
    const element = bar.current;
    if (!open || !element) return;
    element.dataset.joined = "";
    return () => {
      delete element.dataset.joined;
    };
  }, [open, bar]);
  return <div {...props} />;
}

export function NavigationMenuList({ className, ...props }: WithClass<BaseMenu.List.Props>) {
  const { openOnHover } = React.useContext(MenuContext);
  return (
    <BaseMenu.List
      className={cn("flex flex-wrap items-center gap-0.5", !openOnHover && "pointer-events-auto!", className)}
      {...props}
    />
  );
}

export const NavigationMenuItem = BaseMenu.Item;

const cell =
  "focus-edge relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-3.25 font-medium whitespace-nowrap transition-[background-color] duration-140 select-none hover:bg-accent";

export function NavigationMenuTrigger({ className, children, ...props }: WithClass<BaseMenu.Trigger.Props>) {
  const { wide } = React.useContext(MenuContext);
  return (
    <BaseMenu.Trigger
      className={cn(
        cell,
        "data-disabled:cursor-not-allowed data-disabled:opacity-45 data-popup-open:transition-none",
        wide
          ? // Reaches down to the panel, so the pointer never leaves the menu on its way there.
            "data-popup-open:bg-accent data-popup-open:before:absolute data-popup-open:before:inset-x-0 data-popup-open:before:top-full data-popup-open:before:h-4"
          : "data-popup-open:border-open data-popup-open:bg-popover data-popup-open:hover:bg-popover",
        className,
      )}
      {...props}
    >
      {children}
      <CaretDown weight="bold" className="size-3 text-muted-foreground" />
    </BaseMenu.Trigger>
  );
}

/**
 * Its children stand side by side with a line between them, and one below the other on phones. While the menu is
 * closed, its links are in the page but hidden, so that search engines find them.
 */
export function NavigationMenuContent({ className, children, ...props }: WithClass<BaseMenu.Content.Props>) {
  return (
    <BaseMenu.Content
      keepMounted
      className={cn(
        "flex max-w-full divide-divider max-sm:flex-col max-sm:divide-y sm:divide-x rtl:sm:divide-x-reverse",
        className,
      )}
      {...props}
    >
      <PanelContext value={true}>{children}</PanelContext>
    </BaseMenu.Content>
  );
}

export type NavigationMenuGroupProps = Omit<React.ComponentProps<"div">, "title"> & {
  title?: React.ReactNode;
  /** Columns the links are laid out in. */
  columns?: 1 | 2 | 3;
};

const grids = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" };

/** A list of links inside a panel, with a title when there are several. */
export function NavigationMenuGroup({ title, columns = 1, className, children, ...props }: NavigationMenuGroupProps) {
  const id = React.useId();
  return (
    <div className={cn("min-w-0 flex-1 p-1.5", className)} {...props}>
      {title && (
        <p id={id} className="px-3 pt-2 pb-1 text-sm text-muted-foreground">
          {title}
        </p>
      )}
      <ul aria-labelledby={title ? id : undefined} className={cn("grid gap-0.5", grids[columns])}>
        {React.Children.map(children, (child) => child && <li className="min-w-0">{child}</li>)}
      </ul>
    </div>
  );
}

export type NavigationMenuLinkProps = WithClass<BaseMenu.Link.Props> & {
  /** Address of a small square picture. Inside panels only. */
  image?: string;
  /** Used when there is no picture. */
  icon?: React.ReactNode;
  /** A second line. Inside panels only. */
  description?: React.ReactNode;
};

/** A link in the bar, or a row in a panel. `active` marks the current page. */
export function NavigationMenuLink({
  image,
  icon,
  description,
  closeOnClick = true,
  className,
  children,
  ...props
}: NavigationMenuLinkProps) {
  const inPanel = React.useContext(PanelContext);
  if (!inPanel)
    return (
      <BaseMenu.Link
        closeOnClick={closeOnClick}
        className={cn(cell, "aria-[current]:bg-accent-press", className)}
        {...props}
      >
        {icon}
        {children}
      </BaseMenu.Link>
    );
  return (
    <BaseMenu.Link closeOnClick={closeOnClick} className={cn(row, "items-center gap-3 py-2", className)} {...props}>
      {image ? (
        <img src={image} alt="" className="size-10 shrink-0 rounded-md bg-muted object-cover" />
      ) : (
        icon && (
          <span className="grid size-5 shrink-0 place-items-center self-start text-muted-foreground *:size-4.5">
            {icon}
          </span>
        )
      )}
      <span className="min-w-0">
        <span className="block font-medium">{children}</span>
        {description && <span className="block text-sm text-pretty text-muted-foreground">{description}</span>}
      </span>
    </BaseMenu.Link>
  );
}

const row =
  "focus-edge relative flex min-h-9 rounded-[calc(var(--radius)-2px)] px-3 transition-[background-color] duration-140 hover:bg-accent active:bg-accent-press aria-[current]:bg-accent-press";

export type NavigationMenuFeatureProps = WithClass<BaseMenu.Link.Props> & {
  image: string;
  title: React.ReactNode;
  description?: React.ReactNode;
};

/** One link with a large picture, for a panel. */
export function NavigationMenuFeature({
  image,
  title,
  description,
  closeOnClick = true,
  className,
  ...props
}: NavigationMenuFeatureProps) {
  return (
    <div className={cn("shrink-0 p-1.5 sm:w-60", className)}>
      <BaseMenu.Link closeOnClick={closeOnClick} className={cn(row, "h-full flex-col p-3")} {...props}>
        <img src={image} alt="" className="mb-2.5 aspect-3/2 w-full rounded-md bg-muted object-cover" />
        <span className="font-medium">{title}</span>
        {description && <span className="text-sm text-pretty text-muted-foreground">{description}</span>}
      </BaseMenu.Link>
    </div>
  );
}
