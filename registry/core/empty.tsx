import * as React from "react";
import { cn } from "@/lib/utils";

export type EmptyProps = React.ComponentProps<"div"> & {
  /** Draws an outline around it. Leave it off inside a card or a table. */
  framed?: boolean;
};

/** Takes the place of a list, table or page that has nothing to show. */
export function Empty({ framed = false, className, ...props }: EmptyProps) {
  return (
    <div
      className={cn(
        "grid w-full min-w-0 justify-items-center px-5 py-12 text-center",
        framed && "frame rounded-xl border border-border bg-card",
        className,
      )}
      {...props}
    />
  );
}

export type EmptyTitleProps = React.ComponentProps<"h3"> & {
  /** The level of the heading: one below the heading above it. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
};

/** Says what is missing: "No guests yet", not "No data". */
export function EmptyTitle({ level = 3, className, ...props }: EmptyTitleProps) {
  const Title = `h${level}` as const;
  return (
    <Title className={cn("max-w-100 text-base font-semibold text-balance wrap-anywhere", className)} {...props} />
  );
}

/** Says why, or what will appear here, in a sentence or two. */
export function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("mt-1 max-w-88 text-balance text-muted-foreground", className)} {...props} />;
}

/** One main button, and at most one quiet one beside it. */
export function EmptyActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mt-5 flex flex-wrap justify-center gap-2.5", className)} {...props} />;
}
