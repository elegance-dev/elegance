"use client";

import * as React from "react";
import { ToneIcon, type Tone } from "@/components/elegance/alert";
import { AnswerText, type AnswerTextProps } from "@/components/elegance/answer-text";
import { AttachmentGroup, type AttachmentGroupProps } from "@/components/elegance/attachment";
import { formatDate } from "@/components/elegance/dates";
import { ExpandableText } from "@/components/elegance/expandable-text";
import { ShimmerText } from "@/components/elegance/shimmer-text";
import { useText, useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

/** `waiting` until the first word is there, then `writing`, and one of the others at the end. */
export type MessageStatus = "waiting" | "writing" | "done" | "stopped" | "failed";

const words = {
  waiting: "Waiting for a response",
  writing: "",
  done: "Answer ready",
  stopped: "Answer stopped",
  failed: "",
};

const MessageContext = React.createContext({ framed: false, writing: false });

export type MessageProps = Omit<React.ComponentProps<"article">, "aria-label"> & {
  from?: "person" | "assistant";
  /** Who wrote it. Shown above messages at the start side, and read to screen readers for all. */
  name?: string;
  showName?: boolean;
  time?: Date;
  /** A picture beside the message, such as an `Avatar` with `size="sm"`. */
  media?: React.ReactNode;
  /** `end` for the reader's own messages. */
  side?: "start" | "end";
  status?: MessageStatus;
  /** Below the message: buttons, or a `MessageNote`. */
  footer?: React.ReactNode;
  /** What screen readers hear when the status changes. The words of the answer are not read as they arrive. */
  announce?: Partial<Record<MessageStatus, string>>;
  locale?: string;
  /** The zone of the shown time, such as `Europe/Oslo`. The reader's own by default. */
  timeZone?: string;
};

/** People write in a bubble: gray for the reader, outlined for others. An assistant writes on the page, with the full width for its text. */
export function Message({
  from = "assistant",
  side = from === "person" ? "end" : "start",
  name: ownName,
  showName = side === "start",
  time,
  media,
  status = "done",
  footer,
  announce,
  locale = "en-US",
  timeZone,
  className,
  children,
  ...props
}: MessageProps) {
  const framed = from === "person";
  const name = useText(framed ? "You" : "Assistant", ownName);
  const said = useTexts(words);
  const live = status === "waiting" || status === "writing";
  const context = React.useMemo(() => ({ framed, writing: status === "writing" }), [framed, status]);
  const clock = time && formatDate(time, locale, { hour: "numeric", minute: "2-digit", timeZone });

  const [news, setNews] = React.useState("");
  const before = React.useRef<MessageStatus>("done");
  React.useEffect(() => {
    if (before.current !== status) setNews(announce?.[status] ?? said[status]);
    before.current = status;
  }, [status, announce, said]);

  return (
    <article
      aria-label={[name, clock].filter(Boolean).join(", ")}
      aria-busy={live || undefined}
      data-side={side}
      className={cn("flex w-full min-w-0 gap-3", side === "end" && "justify-end", className)}
      {...props}
    >
      {media && <div className="shrink-0">{media}</div>}
      <div
        className={cn(
          "flex min-w-0 flex-col",
          framed ? "max-w-[min(34rem,87%)]" : "flex-1",
          side === "end" ? "items-end" : "items-start",
        )}
      >
        {showName && (
          <p aria-hidden className="mb-1 flex min-h-6.5 max-w-full items-center gap-2 text-sm">
            <span className="truncate font-semibold">{name}</span>
            {clock && (
              <span suppressHydrationWarning className="shrink-0 text-muted-foreground tabular-nums">
                {clock}
              </span>
            )}
          </p>
        )}
        <MessageContext value={context}>
          {framed ? (
            <div
              className={cn(
                "w-fit max-w-full min-w-0 rounded-xl",
                side === "end"
                  ? "bg-bubble [--divider:var(--border)] [--frame-bottom:calc(var(--radius)+4px)] [--frame-top:calc(var(--radius)+4px)]"
                  : "frame border border-border bg-card",
              )}
            >
              {children}
            </div>
          ) : (
            <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-4">{children}</div>
          )}
        </MessageContext>
        {footer && <div className="mt-1.5 max-w-full min-w-0">{footer}</div>}
        {from === "assistant" && (
          <span role="status" className="sr-only">
            {news}
          </span>
        )}
      </div>
    </article>
  );
}

export type MessageTextProps = Pick<AnswerTextProps, "text" | "cite" | "labels" | "className"> & {
  /** Longer messages of a person are folded after this many lines. */
  lines?: number;
};

/** An assistant's text may hold markdown and may still be arriving. A person's text is shown as it was typed. */
export function MessageText({ text, cite, lines = 12, labels, className }: MessageTextProps) {
  const { framed, writing } = React.use(MessageContext);
  if (!framed)
    return (
      <AnswerText text={text} writing={writing} cite={cite} labels={labels} className={cn("max-w-160", className)} />
    );
  return (
    <ExpandableText lines={lines} className={cn("px-4 py-2.5 wrap-anywhere whitespace-pre-wrap", className)}>
      {text}
    </ExpandableText>
  );
}

/** `Attachment`s in the frame of a person's message, above the text. */
export function MessageFiles({ className, ...props }: AttachmentGroupProps) {
  const name = useText("Files");
  return (
    <AttachmentGroup
      variant="divided"
      aria-label={name}
      className={cn("w-80 max-w-full min-w-full not-last:border-b *:px-4", className)}
      {...props}
    />
  );
}

export type MessageWaitingProps = React.ComponentProps<"div"> & {
  /** Added when nothing has arrived for a while. */
  slowText?: React.ReactNode;
  /** In seconds. */
  slowAfter?: number;
};

/** Stands in for an answer that has not started. The children say what is happening, such as "Reading the manual". */
export function MessageWaiting({
  slowText: ownSlowText,
  slowAfter = 15,
  className,
  children: ownChildren,
  ...props
}: MessageWaitingProps) {
  const slowText = useText("This is taking longer than usual.", ownSlowText);
  const children = useText("Thinking", ownChildren);
  const [slow, setSlow] = React.useState(slowAfter <= 0);
  React.useEffect(() => {
    if (slowAfter <= 0) return;
    const timer = setTimeout(() => setSlow(true), slowAfter * 1000);
    return () => clearTimeout(timer);
  }, [slowAfter]);
  return (
    <div className={cn("min-w-0", className)} {...props}>
      <ShimmerText>{children}</ShimmerText>
      <p role="status" className="text-sm text-pretty text-muted-foreground">
        {slow && slowText}
      </p>
    </div>
  );
}

export type MessageNoteProps = React.ComponentProps<"p"> & {
  tone?: Tone;
  /** One thing to do about it, such as "Send again". */
  action?: { label: string; onClick: () => void };
};

/** A short line below a message, such as why it was not sent. */
export function MessageNote({ tone = "neutral", action, className, children, ...props }: MessageNoteProps) {
  return (
    <p className={cn("flex min-h-8 items-center gap-1.5 text-sm text-pretty", className)} {...props}>
      {tone !== "neutral" && <ToneIcon tone={tone} className="size-4" />}
      <span className={cn("min-w-0", tone === "neutral" && "text-muted-foreground")}>{children}</span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="focus-ring ms-1 h-8 shrink-0 cursor-pointer rounded-sm font-semibold text-link hover:text-foreground"
        >
          {action.label}
        </button>
      )}
    </p>
  );
}
