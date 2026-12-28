"use client";

import * as React from "react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { CodeText, type CodeToken, tokenizeCode } from "@/components/elegance/code-highlight";
import { CopyButton } from "@/components/elegance/copy-button";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

/** Reads "3-5,8" as a set of line numbers. */
function readLines(marked = "") {
  const lines = new Set<number>();
  for (const part of marked.split(",")) {
    const [from, to = from] = part.split("-").map(Number);
    for (let line = from; line <= to; line++) lines.add(line);
  }
  return lines;
}

export type CodeLinesProps = Omit<React.ComponentProps<"pre">, "children"> & {
  code: string;
  /** Such as `tsx`, `json`, `bash` or `python`. Other languages are shown in one color. */
  language?: string;
  /** Takes the place of the built-in coloring, with one list for each line. */
  tokens?: CodeToken[][];
  lineNumbers?: boolean;
  /** The number of the first line. */
  startLine?: number;
  /** Lines to mark, by their number: `3-5,8`. */
  marked?: string;
  /** Breaks long lines. Without it they scroll sideways. */
  wrap?: boolean;
  /** Draws only the first lines. */
  limit?: number;
};

/** Code without a frame, for use inside one. */
export function CodeLines({
  code,
  language,
  tokens,
  lineNumbers = false,
  startLine = 1,
  marked,
  wrap = false,
  limit,
  className,
  ...props
}: CodeLinesProps) {
  const lines = React.useMemo(() => tokens ?? tokenizeCode(code.trimEnd(), language), [tokens, code, language]);
  const marks = readLines(marked);
  const digits = String(startLine + lines.length - 1).length;
  return (
    <div
      className={cn(
        "relative isolate flex min-w-0 flex-col has-focus-visible:after:pointer-events-none has-focus-visible:after:absolute has-focus-visible:after:inset-0 has-focus-visible:after:z-2 has-focus-visible:after:rounded-[inherit] has-focus-visible:after:border-2 has-focus-visible:after:border-ring",
        className,
      )}
    >
      <pre
        dir="ltr"
        role="region"
        tabIndex={0}
        data-language={language}
        className="scroll-thin min-h-0 flex-1 overflow-auto rounded-[inherit] font-mono text-[0.8125rem] leading-[1.65] outline-none"
        {...props}
      >
        <code className="grid w-fit min-w-full py-3.5">
          {lines.slice(0, limit).map((line, index) => {
            const isMarked = marks.has(startLine + index);
            return (
              <span key={index} className={cn("relative flex min-h-[1lh] pe-5", isMarked && "bg-accent")}>
                <span
                  aria-hidden
                  className={cn(
                    "sticky left-0 shrink-0 ps-5 text-end text-muted-foreground tabular-nums select-none",
                    lineNumbers && "pe-4.5",
                    isMarked ? "bg-accent" : "bg-card",
                  )}
                >
                  {lineNumbers && (
                    <span style={{ minWidth: `${digits}ch` }} className="inline-block">
                      {startLine + index}
                    </span>
                  )}
                </span>
                <span className={wrap ? "min-w-0 wrap-anywhere whitespace-pre-wrap" : "whitespace-pre"}>
                  <CodeText tokens={line} />
                </span>
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

export type CodeBlockProps = Omit<React.ComponentProps<"div">, "title" | "children"> &
  Omit<CodeLinesProps, keyof React.ComponentProps<"pre">> & {
    /** A file name or what the code is, shown above it. */
    title?: string;
    /** Names the code for screen readers when it has no title. */
    "aria-label"?: string;
    /** Shows this many lines at first, and a button for the rest. */
    visibleLines?: number;
    /** Buttons beside the one that copies. They need a title to sit next to. */
    actions?: React.ReactNode;
    /** Replaces the texts. */
    labels?: Partial<typeof words>;
  };

const words = {
  code: "Code",
  copy: "Copy code",
  copied: "Copied",
  copyFailed: "Failed",
  more: "Show all {count} lines",
  fewer: "Show fewer lines",
};

export function CodeBlock({
  title,
  labels,
  "aria-label": ownLabel,
  code,
  visibleLines,
  actions,
  language,
  tokens,
  lineNumbers,
  startLine,
  marked,
  wrap,
  limit,
  className,
  ...props
}: CodeBlockProps) {
  const text = useTexts(words, labels);
  const label = ownLabel ?? title ?? text.code;
  const [open, setOpen] = React.useState(false);
  const count = code.trimEnd().split("\n").length;
  const folds = visibleLines !== undefined && count > visibleLines + 2;
  const copy = (
    <CopyButton
      value={code.trimEnd()}
      label={text.copy}
      copiedText={text.copied}
      failedText={text.copyFailed}
      size="sm"
    />
  );

  return (
    <div
      className={cn("relative flex w-full min-w-0 flex-col frame rounded-xl border border-border bg-card", className)}
      {...props}
    >
      {title ? (
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-divider ps-5 pe-1.5">
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{title}</span>
          {actions}
          {copy}
        </div>
      ) : (
        <div
          className={cn(
            "absolute top-0 right-0 z-3 flex items-center rounded-tr-[calc(var(--radius)+3px)] bg-card px-1.5",
            count === 1 ? "h-full rounded-br-[calc(var(--radius)+3px)]" : "h-12",
          )}
        >
          {copy}
        </div>
      )}
      <CodeLines
        aria-label={label}
        {...{ code, language, tokens, lineNumbers, startLine, marked, wrap }}
        limit={folds && !open ? visibleLines : limit}
        className={cn(
          !title && "rounded-t-[calc(var(--radius)+3px)] [&_code>span]:pe-14",
          !folds && "rounded-b-[calc(var(--radius)+3px)]",
        )}
      />
      {folds && (
        <ActionBar>
          <ActionBarButton variant="quiet" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? text.fewer : fill(text.more, { count })}
          </ActionBarButton>
        </ActionBar>
      )}
    </div>
  );
}
