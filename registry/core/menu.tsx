"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { CaretRight, Check } from "@phosphor-icons/react";
import { useHoverPress } from "@/components/elegance/hover-press";
import { cellStep, Joint, step } from "@/components/elegance/joined";
import { KeyNames } from "@/components/elegance/key-names";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

export function Menu({ onOpenChange, ...props }: BaseMenu.Root.Props) {
  const stays = useHoverPress();
  return (
    <BaseMenu.Root
      modal={false}
      onOpenChange={(open, details) => {
        if (!stays(open, details)) onOpenChange?.(open, details);
      }}
      {...props}
    />
  );
}

export const MenuGroup = BaseMenu.Group;
export const MenuRadioGroup = BaseMenu.RadioGroup;
export const MenuSub = BaseMenu.SubmenuRoot;

/** Pass `render` to use a button of your own, and `openOnHover` to open without a click. */
export function MenuTrigger({
  className,
  delay = 40,
  closeDelay = 120,
  ...props
}: WithClass<BaseMenu.Trigger.Props>) {
  return (
    <BaseMenu.Trigger
      delay={delay}
      closeDelay={closeDelay}
      className={cn(
        // An open tooltip on the trigger also sets `data-popup-open`.
        "aria-expanded:border-open aria-expanded:bg-popover aria-expanded:transition-none aria-expanded:outline-none aria-expanded:hover:bg-popover",
        className,
      )}
      {...props}
    />
  );
}

export type MenuContentProps = WithClass<BaseMenu.Popup.Props> &
  Pick<BaseMenu.Positioner.Props, "align" | "side" | "anchor"> & {
    /** For a trigger that shares its lines with a frame, such as a button in an `ActionBar`. */
    cell?: boolean;
    /** Leaves a gap between the trigger and the menu. */
    detached?: boolean;
  };

export function MenuContent({
  align = "start",
  side = "bottom",
  anchor,
  detached = false,
  cell = false,
  className,
  children,
  ...props
}: MenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        {...(cell && !detached ? cellStep : step)}
        align={align}
        side={side}
        anchor={anchor}
        {...(detached && { sideOffset: 6 })}
        className={cn("z-50 outline-none", !detached && "pointer-events-none")}
      >
        <BaseMenu.Popup className={detached ? "panel" : "panel-step"} {...props}>
          {!detached && <BaseMenu.Arrow render={(line, { open }) => <Joint {...line} {...{ open, anchor, cell }} />} />}
          <div
            className={cn(
              "scroll-thin max-h-[var(--panel-room,var(--available-height))] min-w-(--menu-width,13.5rem) overflow-y-auto p-1 text-[0.9375rem]",
              className,
            )}
          >
            {children}
          </div>
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

const tones = {
  default: "",
  destructive:
    "text-destructive data-highlighted:bg-[color-mix(in_oklab,var(--destructive)_9%,var(--popover))] [&>svg]:text-destructive",
};

export type MenuItemProps = WithClass<BaseMenu.Item.Props> & {
  variant?: keyof typeof tones;
  /** Shown at the end of the row, such as `Mod D`: Command on a Mac and Ctrl elsewhere. It is display only. */
  shortcut?: string;
};

export function MenuItem({ className, variant = "default", shortcut, children, ...props }: MenuItemProps) {
  return (
    <BaseMenu.Item className={cn("option", tones[variant], className)} {...props}>
      {children}
      {shortcut && (
        <MenuShortcut>
          <KeyNames keys={shortcut} />
        </MenuShortcut>
      )}
    </BaseMenu.Item>
  );
}

export function MenuLinkItem({ className, ...props }: WithClass<BaseMenu.LinkItem.Props>) {
  return <BaseMenu.LinkItem className={cn("option", className)} {...props} />;
}

export function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("ms-auto ps-6 text-sm text-muted-foreground tabular-nums", className)} {...props} />;
}

export function MenuCheckboxItem({ className, children, ...props }: WithClass<BaseMenu.CheckboxItem.Props>) {
  return (
    <BaseMenu.CheckboxItem className={cn("option", className)} {...props}>
      {children}
      <span aria-hidden className="ms-auto grid size-4 shrink-0 place-items-center text-link">
        <BaseMenu.CheckboxItemIndicator>
          <Check weight="bold" className="size-4" />
        </BaseMenu.CheckboxItemIndicator>
      </span>
    </BaseMenu.CheckboxItem>
  );
}

export function MenuRadioItem({ className, children, ...props }: WithClass<BaseMenu.RadioItem.Props>) {
  return (
    <BaseMenu.RadioItem className={cn("option", className)} {...props}>
      {children}
      <span aria-hidden className="ms-auto grid size-4 shrink-0 place-items-center text-link">
        <BaseMenu.RadioItemIndicator>
          <Check weight="bold" className="size-4" />
        </BaseMenu.RadioItemIndicator>
      </span>
    </BaseMenu.RadioItem>
  );
}

export function MenuLabel({ className, ...props }: WithClass<BaseMenu.GroupLabel.Props>) {
  return (
    <BaseMenu.GroupLabel className={cn("px-2.25 pt-2 pb-1 text-sm text-muted-foreground", className)} {...props} />
  );
}

export function MenuSeparator({ className, ...props }: WithClass<BaseMenu.Separator.Props>) {
  return <BaseMenu.Separator className={cn("-mx-1 my-1 h-(--dot) bg-divider", className)} {...props} />;
}

export function MenuSubTrigger({ className, children, ...props }: WithClass<BaseMenu.SubmenuTrigger.Props>) {
  return (
    <BaseMenu.SubmenuTrigger className={cn("option", className)} {...props}>
      {children}
      <CaretRight weight="bold" className="ms-auto size-3.5 rtl:rotate-180" />
    </BaseMenu.SubmenuTrigger>
  );
}

export function MenuSubContent({ className, children, ...props }: WithClass<BaseMenu.Popup.Props>) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner sideOffset={3} alignOffset={-5} collisionPadding={8} className="z-50 outline-none">
        <BaseMenu.Popup
          className={cn(
            "panel scroll-thin max-h-(--available-height) min-w-44 overflow-y-auto p-1 text-[0.9375rem]",
            className,
          )}
          {...props}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}
