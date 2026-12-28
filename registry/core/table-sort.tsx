"use client";

import * as React from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { TableHead } from "@/components/elegance/table";
import { cn } from "@/lib/utils";

export type CellValue = string | number | boolean | Date | null | undefined;

export type SortDirection = "asc" | "desc";

export type TableSort = { key: string; direction: SortDirection };

const collator = new Intl.Collator("en-US", { numeric: true, sensitivity: "base" });
const isEmpty = (value: CellValue) => value === null || value === undefined || value === "";

/** Empty values come last in both directions. */
export function compareValues(a: CellValue, b: CellValue, direction: SortDirection = "asc") {
  if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
  const order =
    typeof a === "string" || typeof b === "string" ? collator.compare(String(a), String(b)) : Number(a) - Number(b);
  return direction === "asc" ? order : -order;
}

export type ValueKind = "text" | "number" | "date" | "flag";

/** What a column holds, read from its first value that is not empty. Dates written like 2026-03-31 count as dates. */
export function kindOf(values: Iterable<CellValue>): ValueKind {
  for (const value of values) {
    if (isEmpty(value)) continue;
    if (value instanceof Date) return "date";
    if (typeof value === "number") return "number";
    if (typeof value === "boolean") return "flag";
    return /^\d{4}-\d{2}-\d{2}(T|$)/.test(String(value)) ? "date" : "text";
  }
  return "text";
}

/** Text starts at A. Dates start with the newest, numbers with the highest, and yes comes before no. */
export const firstDirection = (kind: ValueKind): SortDirection => (kind === "text" ? "asc" : "desc");

/** The next state of a head that is pressed: its first direction, the other one, then the order of the data. */
export function nextSort(sort: TableSort | null, key: string, first: SortDirection = "asc"): TableSort | null {
  if (sort?.key !== key) return { key, direction: first };
  return sort.direction === first ? { key, direction: first === "asc" ? "desc" : "asc" } : null;
}

export type TableSortOptions<Row> = {
  defaultSort?: TableSort | null;
  /** How to read a column that is not a property of the row, such as a sum. */
  values?: Record<string, (row: Row) => CellValue>;
  /** Columns that start the other way around, such as prices in a store: `{ price: "asc" }`. */
  first?: Record<string, SortDirection>;
};

/** Sorts the rows of a `Table`. Spread `head(key)` on each `TableSortHead`. */
export function useTableSort<Row>(rows: Row[], { defaultSort = null, values, first }: TableSortOptions<Row> = {}) {
  const [sort, setSort] = React.useState<TableSort | null>(defaultSort);
  const read = (row: Row, key: string) => values?.[key]?.(row) ?? (row as Record<string, CellValue>)[key];
  const sorted = sort
    ? [...rows].sort((a, b) => compareValues(read(a, sort.key), read(b, sort.key), sort.direction))
    : rows;
  const head = (key: string) => ({
    sorted: sort?.key === key ? sort.direction : undefined,
    onSort: () =>
      setSort(nextSort(sort, key, first?.[key] ?? firstDirection(kindOf(rows.map((row) => read(row, key)))))),
  });
  return { rows: sorted, sort, setSort, head };
}

export type TableSortHeadProps = Omit<React.ComponentProps<"th">, "onSelect"> & {
  /** Which way the column is sorted now. */
  sorted?: SortDirection;
  onSort: () => void;
  /** For columns of amounts, whose digits line up at the end. */
  end?: boolean;
  /** Passed on to the button that fills the head. */
  buttonProps?: React.ComponentProps<"button">;
  /** Placed after the button. */
  after?: React.ReactNode;
};

/** The head of a column that sorts. The whole head is the button. */
export function TableSortHead({
  sorted,
  onSort,
  end = false,
  buttonProps,
  after,
  className,
  children,
  ...props
}: TableSortHeadProps) {
  const Caret = sorted === "desc" ? CaretDown : CaretUp;
  return (
    <TableHead
      aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
      className={cn("relative p-0 first:ps-0 last:pe-0", end && "text-end", className)}
      {...props}
    >
      <button
        type="button"
        onClick={onSort}
        {...buttonProps}
        className={cn(
          "focus-edge group/sort flex h-full min-h-9 w-full cursor-pointer items-center gap-1.5 px-3 font-medium transition-[background-color,color] duration-140 select-none hover:bg-accent hover:text-foreground active:bg-accent-press [th:first-child>&]:ps-5 [th:last-child>&]:pe-5",
          end && "flex-row-reverse",
          sorted && "text-foreground",
          buttonProps?.className,
        )}
      >
        <span className="min-w-0 truncate">{children}</span>
        <Caret
          weight="bold"
          aria-hidden
          className={cn(
            "size-3 shrink-0",
            !sorted && "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60",
          )}
        />
      </button>
      {after}
    </TableHead>
  );
}
