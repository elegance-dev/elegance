"use client";

import * as React from "react";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type ExpandableTextProps = React.ComponentProps<"div"> & {
  /** How many lines show while the text is closed. */
  lines?: number;
  moreLabel?: string;
  lessLabel?: string;
};

/** Shows the first lines of a text. The button appears only when there is more to read. */
export function ExpandableText({
  lines = 3,
  moreLabel: ownMoreLabel,
  lessLabel: ownLessLabel,
  className,
  children,
  ...props
}: ExpandableTextProps) {
  const moreLabel = useText("Read more", ownMoreLabel);
  const lessLabel = useText("Show less", ownLessLabel);
  const id = React.useId();
  const text = React.useRef<HTMLDivElement>(null);
  const height = React.useRef(0);
  const [open, setOpen] = React.useState(false);
  const [long, setLong] = React.useState(false);

  React.useEffect(() => {
    const node = text.current;
    if (!node || open) return;
    const measure = () => setLong(node.scrollHeight > node.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [open, lines, children]);

  const change = (next: boolean) => {
    height.current = text.current?.offsetHeight ?? 0;
    setOpen(next);
  };

  React.useLayoutEffect(() => {
    const node = text.current?.parentElement;
    if (!node || !height.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    node.animate([{ height: `${height.current}px` }, { height: `${node.offsetHeight}px` }], {
      duration: 160,
      easing: "ease-out",
    });
  }, [open]);

  return (
    <div className={cn("min-w-0 text-pretty", className)} {...props}>
      <div className="overflow-clip [overflow-clip-margin:4px]">
        <div
          ref={text}
          id={id}
          // A link in the hidden part opens the text when it receives focus.
          onFocus={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            if (!open && event.target.getBoundingClientRect().bottom > box.bottom + 1) change(true);
          }}
          style={open ? undefined : { WebkitLineClamp: lines }}
          className={cn(!open && "line-clamp-3")}
        >
          {children}
        </div>
      </div>
      {(long || open) && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => change(!open)}
          className="focus-ring -mb-1.5 flex h-9 cursor-pointer items-center rounded-sm font-semibold text-link hover:text-foreground"
        >
          {open ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  );
}
