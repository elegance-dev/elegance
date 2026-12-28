import * as React from "react";
import { TableCell, TableRow } from "@/components/elegance/table";
import { cn } from "@/lib/utils";

/** One shape. Give it the size and the corners of what will take its place, such as `size-12 rounded-lg`. */
export function Skeleton({ className, ...props }: React.ComponentProps<"span">) {
  return <span aria-hidden className={cn("skeleton block h-4", className)} {...props} />;
}

const widths = ["100%", "93%", "97%", "88%"];

export type SkeletonTextProps = React.ComponentProps<"span"> & {
  lines?: number;
};

/**
 * Lines of text. Each one is as high as a real line, so pass the classes of the text it stands for, such as
 * `text-sm`, and a width. The last of several lines is shorter.
 */
export function SkeletonText({ lines = 1, className, ...props }: SkeletonTextProps) {
  return (
    <span aria-hidden className={cn("block", className)} {...props}>
      {Array.from({ length: lines }, (_, line) => (
        <span key={line} className="flex h-lh items-center">
          <span
            className="skeleton h-[0.7em]"
            style={{ width: lines > 1 && line === lines - 1 ? "58%" : widths[line % widths.length] }}
          />
        </span>
      ))}
    </span>
  );
}

export type SkeletonRowsProps = {
  rows?: number;
  /** One width class for each column, such as `w-24`. Add `ms-auto` for amounts. */
  columns: string[];
  /** Read by screen readers. */
  label: string;
};

/** Rows of a table. Place it in the `TableBody` while the data loads. */
export function SkeletonRows({ rows = 5, columns, label }: SkeletonRowsProps) {
  return Array.from({ length: rows }, (_, row) => (
    <TableRow key={row}>
      {columns.map((width, column) => (
        <TableCell key={column}>
          {row === 0 && column === 0 && (
            <span role="status" className="sr-only">
              {label}
            </span>
          )}
          <SkeletonText className={width} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

/** Wraps the shapes of one loading part and tells screen readers what is loading. */
export function SkeletonGroup({ label, children, ...props }: React.ComponentProps<"div"> & { label: string }) {
  return (
    <div {...props}>
      <span role="status" className="sr-only">
        {label}
      </span>
      {children}
    </div>
  );
}
