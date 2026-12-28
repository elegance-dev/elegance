import * as React from "react";
import { cn } from "@/lib/utils";

/** A frame for one subject. Finish it with an `ActionBar` to join actions to its lower edge. */
export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "frame flex min-w-0 flex-col rounded-xl border border-border bg-card text-card-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** A `CardAction` directly inside moves below the title where there is no room beside it. */
export function CardHeader({ className, children, ...props }: React.ComponentProps<"header">) {
  const parts = React.Children.toArray(children);
  const isAction = (part: React.ReactNode) => React.isValidElement(part) && part.type === CardAction;
  return (
    <header
      className={cn(
        "flex flex-wrap items-start gap-3 px-5 pt-4 has-[+[data-slot=card-content]]:pb-0 not-has-[+[data-slot=card-content]]:pb-4",
        className,
      )}
      {...props}
    >
      <div className="min-w-0 flex-auto">
        {/* The largest width counts when the row is divided, the smallest one when it is drawn. */}
        <div className="grid max-w-32 min-w-full grid-cols-[minmax(0,1fr)] gap-x-3">
          {parts.filter((part) => !isAction(part))}
        </div>
      </div>
      {parts.filter(isAction)}
    </header>
  );
}

export function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 className={cn("text-base font-semibold", className)} {...props} />;
}

export function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("col-start-1 text-sm text-muted-foreground", className)} {...props} />;
}

/** Sits at the end of the header, beside the title. */
export function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("col-start-2 row-span-2 row-start-1 max-w-full", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("flex-1 px-5 py-4", className)} {...props} />;
}

/** Splits a frame into joined cells with light dividers. Cells stack when there is no room. */
export function CardGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-(--dot) overflow-clip frame rounded-xl border border-border bg-divider *:bg-card *:px-5 *:py-4",
        className,
      )}
      {...props}
    />
  );
}
