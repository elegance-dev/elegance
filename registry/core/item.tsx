"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "gap-2.5 px-3 py-1.75",
  md: "gap-3.5 px-5 py-3",
};

// --item-top and --item-bottom are the outer corners of the group, --item-side the corners between rows.
// In an open panel --top-left and its like are 0 where the outline goes straight on to the button.
const variants = {
  framed:
    "frame rounded-xl border border-border bg-card [--item-bottom:calc(var(--radius)+3px)] [--item-side:0px] [--item-top:calc(var(--radius)+3px)] *:not-first:border-t",
  divided:
    "border-divider [--item-bottom:var(--frame-bottom,0px)] [--item-side:0px] [--item-top:var(--frame-top,0px)] not-first:border-t not-first:[--item-top:0px] has-[~:not(:empty,.sr-only)]:[--item-bottom:0px] *:not-first:border-t",
  plain:
    "gap-0.5 [--bottom-left:initial] [--bottom-right:initial] [--top-left:initial] [--top-right:initial] [--item-bottom:calc(var(--radius)-1px)] [--item-side:calc(var(--radius)-1px)] [--item-top:calc(var(--radius)-1px)] *:rounded-lg *:border *:border-transparent",
};

const mark = { "data-item-row": "" };

const GroupContext = React.createContext<{ list: boolean; size: keyof typeof sizes }>({ list: false, size: "md" });
const RowContext = React.createContext<{ selected?: boolean; disabled?: boolean }>({});

export type ItemGroupProps = React.ComponentProps<"div"> & {
  /**
   * `framed` joins the rows in one outline. `divided` keeps only the lines, for use inside a `Card` or another
   * element with the class `frame`, whose corners the first and the last row then follow.
   */
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

/** Pass another `role`, such as `group`, when the rows are choices and not a list. */
export function ItemGroup({ variant = "framed", size = "md", role = "list", className, ...props }: ItemGroupProps) {
  const context = React.useMemo(() => ({ list: role === "list", size }), [role, size]);
  return (
    <GroupContext value={context}>
      <div role={role} className={cn("flex w-full min-w-0 flex-col", variants[variant], className)} {...props} />
    </GroupContext>
  );
}

export type ItemProps = useRender.ComponentProps<"div"> & {
  selected?: boolean;
  disabled?: boolean;
};

/**
 * One row. To make it a link or a button, pass that element to the `render` of its `ItemTitle`: the whole row then
 * responds, and controls in `ItemActions` still work on their own. Outside a list the row itself can take `render`.
 */
export function Item({ selected, disabled, render, className, ...props }: ItemProps) {
  const { list, size } = React.use(GroupContext);
  const context = React.useMemo(() => ({ selected, disabled }), [selected, disabled]);
  const element = useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        role: list ? "listitem" : undefined,
        ...mark,
        ...(selected && { "data-selected": "" }),
        "aria-disabled": disabled || undefined,
        tabIndex: disabled && render ? -1 : undefined,
        className: cn(
          "focus-seam relative isolate flex min-w-0 items-center border-divider text-start transition-[background-color] duration-140",
          "[--item-b:var(--item-side)] [--item-t:var(--item-side)] first:[--item-t:var(--item-top)] last:[--item-b:var(--item-bottom)]",
          "rounded-tl-(--top-left,var(--item-t)) rounded-tr-(--top-right,var(--item-t)) rounded-bl-(--bottom-left,var(--item-b)) rounded-br-(--bottom-right,var(--item-b))",
          "after:absolute after:rounded-tl-[calc(var(--top-left,var(--item-t))+1px)] after:rounded-tr-[calc(var(--top-right,var(--item-t))+1px)] after:rounded-bl-[calc(var(--bottom-left,var(--item-b))+1px)] after:rounded-br-[calc(var(--bottom-right,var(--item-b))+1px)]",
          "has-data-item-link:hover:bg-accent has-[[data-item-link]:active]:bg-accent-press has-[[data-item-link]:focus-visible]:z-2",
          "[:is(a,button,label)&]:cursor-pointer [:is(a,button,label)&]:hover:bg-accent [:is(a,button)&]:active:bg-accent-press",
          sizes[size],
          selected && "bg-accent-press",
          disabled && "pointer-events-none opacity-45",
          className,
        ),
      },
      props,
    ),
  });
  return <RowContext value={context}>{element}</RowContext>;
}

/** A picture, an icon, an avatar or a checkbox. Icons and checkboxes line up with the first line of the title. */
export function ItemMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center has-[>:is(svg,[role=checkbox],[role=radio])]:h-lh has-[>:is(svg,[role=checkbox],[role=radio])]:self-start",
        "[&>img]:size-12 [&>img]:rounded-lg [&>img]:object-cover [&>svg]:size-4.5 [&>svg]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("min-w-0 flex-1 wrap-anywhere", className)} {...props} />;
}

export function ItemTitle({ render, className, ...props }: useRender.ComponentProps<"div">) {
  const { selected, disabled } = React.use(RowContext);
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        ...(render && {
          "data-item-link": "",
          "aria-current": selected || undefined,
          "aria-disabled": disabled || undefined,
          tabIndex: disabled ? -1 : undefined,
        }),
        className: cn(
          "block max-w-full font-semibold",
          render &&
            "focus-seam cursor-pointer text-start after:absolute after:inset-0 after:rounded-tl-[calc(var(--top-left,var(--item-t))+1px)] after:rounded-tr-[calc(var(--top-right,var(--item-t))+1px)] after:rounded-bl-[calc(var(--bottom-left,var(--item-b))+1px)] after:rounded-br-[calc(var(--bottom-right,var(--item-b))+1px)]",
          className,
        ),
      },
      props,
    ),
  });
}

export function ItemDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

/** The end of the row: a value, a status or buttons. */
export function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "ms-auto flex shrink-0 items-center gap-1.5 [&_:is(a,button,[role=checkbox],[role=switch])]:relative [&_:is(a,button,[role=checkbox],[role=switch])]:z-1",
        className,
      )}
      {...props}
    />
  );
}
