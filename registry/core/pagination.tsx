"use client";

import * as React from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { latinDigits } from "@/components/elegance/dates";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/elegance/select";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText, useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type PaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** Starts at 1. */
  page: number;
  /** How many pages there are. */
  count: number;
  /** Prevent the event's default to follow links with your own router. */
  onPageChange?: (page: number, event: React.MouseEvent) => void;
  /** Makes every page a link. */
  getHref?: (page: number) => string;
  /** How many pages to show on each side of the current one. The first and last page always show. */
  around?: number;
  /** Shows "Page 3 of 24" in place of the page numbers. A narrow container always does. */
  compact?: boolean;
  /** Replaces the texts. */
  labels?: Partial<typeof pageWords>;
  locale?: string;
};

const pageWords = {
  pages: "Pages",
  page: "Page {page}",
  part: "Page {page} of {count}",
  back: "Previous page",
  next: "Next page",
  jump: "Go to page",
};

/** A gap before or after the current page, or the number in "Page 3 of 24". Each turns into a field for a page number. */
type Spot = "start" | "end" | "part";

/** The first and last page, and the ones around the current page. The number of places stays the same. */
function places(page: number, count: number, around: number): (number | "start" | "end")[] {
  const run = (from: number, length: number) => Array.from({ length }, (_, index) => from + index);
  const middle = 1 + around * 2;
  if (count <= middle + 4) return run(1, count);
  if (page <= around + 3) return [...run(1, middle + 2), "end", count];
  if (page >= count - around - 2) return [1, "start", ...run(count - middle - 1, middle + 2)];
  return [1, "start", ...run(page - around, middle), "end", count];
}

const tile = "tile h-full min-w-8 px-1.5 leading-6 tabular-nums [&>svg]:size-3.5";

/**
 * The gap between the page numbers is a button that turns into a field for a page number, and so is the number in the
 * compact form. Enter goes to the page and Escape leaves the field.
 */
export function Pagination({
  page,
  count,
  onPageChange,
  getHref,
  around = 0,
  compact = false,
  labels,
  locale = "en-US",
  className,
  ...props
}: PaginationProps) {
  const text = useTexts(pageWords, labels);
  const format = (value: number) => value.toLocaleString(locale);
  const [draft, setDraft] = React.useState<{ at: Spot; digits: string }>();
  const field = React.useRef<HTMLInputElement>(null);
  const link = React.useRef<HTMLSpanElement>(null);
  const isEditing = draft !== undefined;

  React.useEffect(() => {
    if (!isEditing) return;
    const leave = (event: PointerEvent) => {
      if (event.target !== field.current) setDraft(undefined);
    };
    document.addEventListener("pointerdown", leave, true);
    return () => document.removeEventListener("pointerdown", leave, true);
  }, [isEditing]);

  const cell = (target: number, label: string, content: React.ReactNode) => {
    const current = target === page && content !== null && typeof content === "string";
    const shared = {
      "aria-label": label,
      "aria-current": current ? ("page" as const) : undefined,
      className: tile,
      onClick: (event: React.MouseEvent) => onPageChange?.(target, event),
      children: content,
    };
    const outside = target < 1 || target > count;
    if (outside || !getHref) return <button type="button" disabled={outside} {...shared} />;
    return <a href={getHref(target)} {...shared} />;
  };

  const back = cell(page - 1, text.back, <CaretLeft weight="bold" className="rtl:rotate-180" />);
  const forward = cell(page + 1, text.next, <CaretRight weight="bold" className="rtl:rotate-180" />);

  const width = { minWidth: `max(2rem, calc(${String(count).length}ch + 0.75rem))` };
  const wanted = draft?.digits ? Math.min(count, Math.max(1, Number(draft.digits))) : page;

  /** Closes the field and moves the focus to the first match in the navigation. */
  const close = (next: string) => {
    const nav = field.current?.closest("nav");
    setDraft(undefined);
    requestAnimationFrame(() => nav?.querySelector<HTMLElement>(next)?.focus());
  };

  const go = (at: Spot) => {
    // A press on a link of its own, so that the router and the browser treat it like the other pages.
    if (wanted !== page) link.current?.querySelector<HTMLElement>("a, button")?.click();
    close(at === "part" ? "[data-spot=part]" : "[aria-current]");
  };

  const spot = (at: Spot, content: string, className?: string) =>
    draft?.at === at ? (
      <>
        <input
          ref={field}
          autoFocus
          data-active=""
          aria-label={text.jump}
          inputMode="numeric"
          enterKeyHint="go"
          autoComplete="off"
          value={draft.digits}
          style={width}
          className={cn(tile, "w-0 cursor-text pb-[0.5px] text-center select-text")}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            const digits = latinDigits(event.currentTarget.value, locale).replace(/\D/g, "");
            setDraft({ at, digits: digits.slice(0, String(count).length) });
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") {
              event.preventDefault();
              go(at);
            } else if (event.key === "Escape") {
              event.stopPropagation();
              close(`[data-spot=${at}]`);
            }
          }}
          onBlur={(event) => {
            if (event.relatedTarget) setDraft(undefined);
            // The number keys of a phone have no Enter. Their button for closing them only takes the focus away.
            else if (document.hasFocus()) go(at);
          }}
        />
        <span ref={link} hidden>
          {cell(wanted, fill(text.page, { page: format(wanted) }), null)}
        </span>
      </>
    ) : (
      <Tooltip content={text.jump}>
        <button
          type="button"
          data-spot={at}
          aria-label={at === "part" ? undefined : text.jump}
          aria-description={at === "part" ? text.jump : undefined}
          style={width}
          className={cn(tile, "cursor-text", className)}
          onClick={() => setDraft({ at, digits: at === "part" ? String(page) : "" })}
        >
          {content}
        </button>
      </Tooltip>
    );

  const [before, after] = fill(text.part, { count: format(count) }).split("{page}");

  return (
    <nav aria-label={text.pages} className={cn("@container flex w-full min-w-0", className)} {...props}>
      <div className={cn("tray h-9.5", !compact && "@sm:hidden")}>
        {back}
        <span
          aria-live={isEditing ? "off" : "polite"}
          className="flex items-center px-2 leading-6 whitespace-pre tabular-nums"
        >
          {count > 1 && after !== undefined ? (
            <>
              {before}
              {spot("part", format(page), "bg-(--tile) text-foreground")}
              {after}
            </>
          ) : (
            fill(text.part, { page: format(page), count: format(count) })
          )}
        </span>
        {forward}
      </div>
      {!compact && (
        <ol className="tray hidden h-9.5 @sm:flex">
          <li className="contents">{back}</li>
          {places(page, count, around).map((place) => (
            <li key={place} className="contents">
              {typeof place === "number"
                ? cell(place, fill(text.page, { page: format(place) }), format(place))
                : spot(place, "…")}
            </li>
          ))}
          <li className="contents">{forward}</li>
        </ol>
      )}
    </nav>
  );
}

export type PaginationBarProps = Pick<PaginationProps, "page" | "onPageChange" | "getHref" | "around" | "compact" | "locale"> & {
  /** How many rows there are in all. */
  total: number;
  pageSize: number;
  /** Shows the choice of rows on a page. */
  onPageSizeChange?: (pageSize: number) => void;
  pageSizes?: number[];
  /** The name of the rows, in the plural. */
  noun?: string;
  /** Replaces the texts, those of the page buttons included. */
  labels?: Partial<typeof barWords> & PaginationProps["labels"];
  className?: string;
};

const barWords = {
  none: "No {noun}",
  rows: "{first} to {last} of {total}",
  show: "Show {count}",
  size: "How many {noun} on a page",
};

/** The foot of a table or list: which rows are in view, how many on a page, and the pages. */
export function PaginationBar({
  page,
  total,
  pageSize,
  onPageSizeChange,
  pageSizes = [25, 50, 100],
  noun: ownNoun,
  labels,
  locale = "en-US",
  className,
  ...pages
}: PaginationBarProps) {
  const text = useTexts(barWords, labels);
  const noun = useText("rows", ownNoun);
  const format = (value: number) => value.toLocaleString(locale);
  const count = Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  const sizes = pageSizes.map((value) => ({ value, label: fill(text.show, { count: format(value) }) }));
  return (
    <div className={cn("@container w-full min-w-0", className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 @lg:gap-x-6">
        <p role="status" className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
          {total === 0 ? (
            fill(text.none, { noun })
          ) : (
            <>
              {fill(text.rows, {
                first: format(first),
                last: format(Math.min(total, page * pageSize)),
                total: format(total),
              })}
              <span className="@max-sm:hidden"> {noun}</span>
            </>
          )}
        </p>
        {onPageSizeChange && (
          <Select items={sizes} value={pageSize} onValueChange={(next) => next !== null && onPageSizeChange(next)}>
            <SelectTrigger size="sm" aria-label={fill(text.size, { noun })} className="w-31 @max-lg:ms-auto">
              <SelectValue className="tabular-nums" />
            </SelectTrigger>
            <SelectContent>
              {sizes.map((size) => (
                <SelectItem key={size.value} value={size.value}>
                  {size.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Pagination
          page={page}
          count={count}
          labels={labels}
          locale={locale}
          className="@lg:w-auto @lg:min-w-0 @lg:flex-1 @lg:justify-end"
          {...pages}
        />
      </div>
    </div>
  );
}

export type LoadMoreProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** How many are in view now. */
  shown: number;
  /** How many there are in all. Without it, pass `finished` when the end is reached. */
  total?: number;
  finished?: boolean;
  /** How many more one press brings. */
  step?: number;
  /** The button waits for the promise. When it fails, the button offers to try again. */
  onLoad: () => void | Promise<unknown>;
  /** The name of the things in the list, in the plural. */
  noun?: string;
  /** Replaces the texts. */
  labels?: Partial<typeof loadWords>;
  locale?: string;
};

const loadWords = {
  more: "Show more",
  some: "Show {count} more",
  retry: "Try again",
  shown: "{count} {noun} shown",
  part: "{count} of {total} {noun} shown",
  all: "All {count} {noun} are shown",
  failed: "The next {noun} did not load. Check your connection.",
};

/** Adds to the end of a list in place of pages. */
export function LoadMore({
  shown,
  total,
  finished = total !== undefined && shown >= total,
  step,
  onLoad,
  noun: ownNoun,
  labels,
  locale = "en-US",
  className,
  ...props
}: LoadMoreProps) {
  const text = useTexts(loadWords, labels);
  const noun = useText("items", ownNoun);
  const [state, setState] = React.useState<"idle" | "pending" | "failed">("idle");
  const format = (value: number) => value.toLocaleString(locale);
  const next = step === undefined ? undefined : total === undefined ? step : Math.min(step, total - shown);

  const load = () => {
    const answer = onLoad();
    if (!(answer instanceof Promise)) return setState("idle");
    setState("pending");
    answer.then(
      () => setState("idle"),
      () => setState("failed"),
    );
  };

  return (
    <div className={cn("grid justify-items-center gap-2.5 text-center", className)} {...props}>
      <p
        role="status"
        className={cn("text-sm tabular-nums", state === "failed" ? "text-destructive" : "text-muted-foreground")}
      >
        {state === "failed"
          ? fill(text.failed, { noun })
          : finished
            ? fill(text.all, { count: format(shown), noun })
            : total === undefined
              ? fill(text.shown, { count: format(shown), noun })
              : fill(text.part, { count: format(shown), total: format(total), noun })}
      </p>
      {!finished && (
        <Button variant="secondary" status={state === "pending" ? "pending" : "idle"} onClick={load}>
          {state === "failed" ? text.retry : next === undefined ? text.more : fill(text.some, { count: format(next) })}
        </Button>
      )}
    </div>
  );
}
