"use client";

import * as React from "react";
import { ArrowDown } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { dayNumber, formatDate, useToday } from "@/components/elegance/dates";
import { ActionError } from "@/components/elegance/pending-action";
import { Separator } from "@/components/elegance/separator";
import { useText, useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

const words = {
  end: "Go to the end",
  news: "New messages below",
  earlier: "Show earlier messages",
  failed: "The earlier messages could not be loaded.",
};

/** Within this distance from the end, in pixels, the list counts as being at its end. */
const near = 24;

/** The deepest element that crosses the top edge. The text there is what the reader sees first. */
function findAnchor(content: Element, edge: number) {
  let node: Element | undefined;
  let inside: Element | undefined = content;
  while (inside) {
    node = inside;
    inside = [...inside.children].find((child) => {
      const box = child.getBoundingClientRect();
      if (box.height === 0 || box.bottom <= edge + 1 || child.hasAttribute("data-earlier")) return false;
      return getComputedStyle(child).display !== "inline";
    });
  }
  return node && { node, top: node.getBoundingClientRect().top - edge };
}

export type MessageListProps = React.ComponentProps<"div"> & {
  /** Names the list for screen readers. */
  "aria-label"?: string;
  /** Adds a button above the first message. A rejected promise shows a way to try again. */
  onLoadEarlier?: () => Promise<unknown>;
  labels?: Partial<typeof words>;
  /** Applies to the column of messages, such as its width and padding. */
  contentClassName?: string;
};

/**
 * Follows the newest message while the reader is at the end. Away from the end, the text in view stays where it is,
 * whatever arrives above or below it. Give it a height, or let it fill a flex column.
 */
export function MessageList({
  "aria-label": ownLabel,
  onLoadEarlier,
  labels,
  contentClassName,
  className,
  children,
  ...props
}: MessageListProps) {
  const text = useTexts(words, labels);
  const label = useText("Messages", ownLabel);
  const scroller = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const follows = React.useRef(true);
  const anchor = React.useRef<ReturnType<typeof findAnchor>>(undefined);
  const last = React.useRef({ top: 0, height: 0 });
  const [away, setAway] = React.useState(false);
  const [news, setNews] = React.useState(false);
  const [loading, setLoading] = React.useState<"idle" | "pending" | "failed">("idle");

  const toEnd = React.useCallback(() => {
    const box = scroller.current;
    if (!box) return;
    follows.current = true;
    box.scrollTop = box.scrollHeight;
    last.current = { top: box.scrollTop, height: box.scrollHeight };
    setAway(false);
    setNews(false);
  }, []);

  /** Runs after anything in the list has changed its size, before the browser paints. */
  const settle = React.useCallback(() => {
    const box = scroller.current;
    if (!box) return;
    if (follows.current) return toEnd();
    const kept = anchor.current;
    const edge = box.getBoundingClientRect().top;
    if (kept?.node.isConnected) box.scrollTop += kept.node.getBoundingClientRect().top - edge - kept.top;
    else if (content.current) anchor.current = findAnchor(content.current, edge);
    const grown = box.scrollHeight - last.current.height - (box.scrollTop - last.current.top);
    if (grown > 1) setNews(true);
    last.current = { top: box.scrollTop, height: box.scrollHeight };
    setAway(box.scrollHeight - box.scrollTop - box.clientHeight > near);
  }, [toEnd]);

  React.useEffect(() => {
    const observer = new ResizeObserver(settle);
    if (scroller.current) observer.observe(scroller.current);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, [settle]);

  // A message the reader has just sent is always shown.
  const own = React.useRef<Element>(undefined);
  React.useLayoutEffect(() => {
    const newest = [...(content.current?.querySelectorAll("[data-side=end]") ?? [])].at(-1);
    if (newest && newest !== own.current) toEnd();
    own.current = newest;
  });

  const onScroll = () => {
    const box = scroller.current;
    const inner = content.current;
    if (!box || !inner) return;
    const moved = box.scrollTop - last.current.top;
    // The list's own scrolling also ends up here, after more text may have arrived.
    if (Math.abs(moved) < 1) return;
    const left = box.scrollHeight - box.scrollTop - box.clientHeight;
    const up = moved < 0;
    // On the way up, one pixel is enough to let go. Otherwise arriving text would pull the reader back.
    if (up ? left > 1 : left > near) follows.current = false;
    else if (!up) follows.current = true;
    anchor.current = follows.current ? undefined : findAnchor(inner, box.getBoundingClientRect().top);
    last.current = { top: box.scrollTop, height: box.scrollHeight };
    setAway(left > near);
    if (left <= near) setNews(false);
  };

  const loadEarlier = async () => {
    setLoading("pending");
    try {
      await onLoadEarlier?.();
      setLoading("idle");
      // The button leaves with the last part, so the keyboard goes to the list.
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) scroller.current?.focus({ preventScroll: true });
      });
    } catch {
      setLoading("failed");
    }
  };

  return (
    <div className={cn("relative flex min-h-0 min-w-0 flex-1 flex-col", className)} {...props}>
      <div
        ref={scroller}
        role="log"
        aria-live="off"
        aria-label={label}
        tabIndex={0}
        onScroll={onScroll}
        className="focus-edge scroll-thin min-h-0 flex-auto overflow-y-auto overscroll-contain rounded-[inherit] [overflow-anchor:none]"
      >
        <div ref={content} className={cn("mx-auto flex w-full max-w-180 flex-col gap-6 px-5 py-5", contentClassName)}>
          {onLoadEarlier && (
            <div data-earlier className="grid justify-items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                status={loading === "pending" ? "pending" : "idle"}
                onClick={loadEarlier}
              >
                {text.earlier}
              </Button>
              {loading === "failed" && <ActionError>{text.failed}</ActionError>}
            </div>
          )}
          {children}
        </div>
      </div>
      {away && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            toEnd();
            scroller.current?.focus({ preventScroll: true });
          }}
          className="absolute bottom-3 left-1/2 z-3 h-9 -translate-x-1/2 shadow-panel"
        >
          <ArrowDown weight="bold" className="size-3.5" />
          {news ? text.news : text.end}
        </Button>
      )}
    </div>
  );
}

export type MessageDayProps = Omit<React.ComponentProps<typeof Separator>, "label"> & {
  date?: Date;
  /** Holds "Today" still. Without it the text follows the clock. */
  today?: Date;
  locale?: string;
};

/** A line between two days. With children it marks another place, such as the first unread message. */
export function MessageDay({ date, today: fixed, locale = "en-US", children, ...props }: MessageDayProps) {
  const today = useToday(fixed);
  const distance = date && today ? dayNumber(date) - dayNumber(today) : undefined;
  const near = distance === 0 || distance === -1;
  const name = near && new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(distance, "day");
  const written =
    date &&
    formatDate(date, locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      ...(today && today.getFullYear() !== date.getFullYear() && { year: "numeric" }),
    });
  return (
    <Separator label={children ?? (name ? name[0].toLocaleUpperCase(locale) + name.slice(1) : written)} {...props} />
  );
}
