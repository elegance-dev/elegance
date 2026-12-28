"use client";

import * as React from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "@/lib/utils";

/** Opens on right click, long press and the menu key. Offer the same rows from a visible `Menu` too. */
export const ContextMenu = BaseContextMenu.Root;

export type ContextMenuTriggerProps = Omit<BaseContextMenu.Trigger.Props, "className"> & { className?: string };

/** The area the menu belongs to. For the keyboard it holds a control, or takes focus itself with `tabIndex={0}`. */
export function ContextMenuTrigger({ className, ...props }: ContextMenuTriggerProps) {
  return <BaseContextMenu.Trigger className={cn("pointer-coarse:select-none", className)} {...props} />;
}

export type ContextMenuContentProps = Omit<BaseContextMenu.Popup.Props, "className"> & { className?: string };

/** Fill it with the parts of `menu`, such as `MenuItem` and `MenuSub`. One set of rows can serve both menus. */
export function ContextMenuContent({ className, children, ...props }: ContextMenuContentProps) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner collisionPadding={8} className="z-50 outline-none">
        <BaseContextMenu.Popup
          className={cn(
            "panel scroll-thin max-h-(--available-height) min-w-54 overflow-y-auto p-1 text-[0.9375rem]",
            className,
          )}
          {...props}
        >
          {children}
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}
