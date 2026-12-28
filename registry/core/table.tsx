import * as React from "react";
import { cn } from "@/lib/utils";

export type TableProps = React.ComponentProps<"table"> & {
  /** Names the table for screen readers. */
  "aria-label": string;
  /** Draws a frame around the table. Leave it off inside a card. */
  framed?: boolean;
};

/** Scrolls sideways inside its frame when the columns do not fit. */
export function Table({ className, framed = false, ...props }: TableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={props["aria-label"]}
      className={cn(
        "focus-edge scroll-thin relative w-full overflow-x-auto",
        framed && "frame rounded-xl border border-border bg-card",
      )}
    >
      <table className={cn("w-full border-collapse text-start tabular-nums", className)} {...props} />
    </div>
  );
}

export function TableHeader(props: React.ComponentProps<"thead">) {
  return <thead {...props} />;
}

export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn("[&>tr:last-child>*]:border-b-0", className)} {...props} />;
}

export function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      className={cn("font-semibold [&>tr>*]:border-t [&>tr>*]:border-b-0 [&>tr>*]:border-border", className)}
      {...props}
    />
  );
}

export function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      className={cn(
        "[tbody>&]:hover:bg-[color-mix(in_oklab,var(--accent)_60%,transparent)] data-selected:bg-accent",
        className,
      )}
      {...props}
    />
  );
}

export function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={cn(
        "h-10 border-b border-divider px-3 text-start text-sm font-medium whitespace-nowrap text-muted-foreground first:ps-5 last:pe-5",
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      className={cn("h-12 border-b border-divider px-3 whitespace-nowrap first:ps-5 last:pe-5", className)}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption className={cn("caption-bottom px-5 py-3 text-sm text-muted-foreground", className)} {...props} />;
}
