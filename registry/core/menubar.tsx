"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { MenuTrigger } from "@/components/elegance/menu";
import { cn } from "@/lib/utils";

export type MenubarProps = Omit<BaseMenubar.Props, "className" | "orientation"> & {
  className?: string;
  /** Lies along the top edge of a card or window and shares its outline. */
  attached?: boolean;
};

/** Holds a `MenubarMenu` for each `MenubarTrigger`. The panels and rows are the parts of `menu`. */
export function Menubar({ attached = false, className, ...props }: MenubarProps) {
  return (
    <BaseMenubar
      modal={false}
      className={cn(
        "flex flex-wrap gap-0.5 border-border bg-card p-[3px]",
        attached
          ? "rounded-t-[calc(var(--radius)+3px)] border-b"
          : "w-fit max-w-full rounded-[calc(var(--radius)+3px)] border",
        className,
      )}
      {...props}
    />
  );
}

export const MenubarMenu = BaseMenu.Root;

export function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof MenuTrigger>) {
  return (
    <MenuTrigger
      className={cn(
        "focus-edge relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-transparent px-3 font-medium whitespace-nowrap transition-[background-color] duration-140 select-none hover:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-45",
        className,
      )}
      {...props}
    />
  );
}
