"use client";

import * as React from "react";
import { Tooltip } from "@/components/elegance/tooltip";
import { cn } from "@/lib/utils";

export type TruncateProps = Omit<React.ComponentProps<"span">, "children"> & {
  children: string;
  /** Cuts in the middle and always keeps this many characters at the end, such as a file extension. */
  keepEnd?: number;
  /** Set to false inside a link, a button or a menu row, which takes the focus itself. */
  focusable?: boolean;
};

/** Keeps text on one line. When it does not fit, the full text shows on hover and on focus. */
export function Truncate({ children: text, keepEnd = 0, focusable = true, className, ...props }: TruncateProps) {
  const [cut, setCut] = React.useState(false);

  const watch = React.useCallback(
    (node: HTMLElement | null) => {
      if (!node) return;
      const measure = () => setCut(node.scrollWidth > node.clientWidth);
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      document.fonts?.ready.then(measure);
      return () => observer.disconnect();
    },
    [text, keepEnd],
  );

  let split = keepEnd > 0 && text.length > keepEnd ? text.length - keepEnd : text.length;
  if (text[split] === " ") split += 1;
  const content = (
    <span
      dir="auto"
      tabIndex={cut && focusable ? 0 : undefined}
      // The two halves are separate boxes, so a copy would otherwise get a line break between them.
      onCopy={(event) => {
        if (split === text.length) return;
        event.clipboardData.setData("text/plain", text);
        event.preventDefault();
      }}
      className={cn("focus-ring inline-flex max-w-full min-w-0 rounded-sm align-bottom whitespace-pre", className)}
      {...props}
    >
      <span ref={watch} className="min-w-0 truncate whitespace-pre">
        {text.slice(0, split)}
      </span>
      {split < text.length && <span className="shrink-0">{text.slice(split)}</span>}
    </span>
  );

  return cut ? <Tooltip content={<span className="wrap-anywhere">{text}</span>}>{content}</Tooltip> : content;
}
