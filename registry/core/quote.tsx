import * as React from "react";
import { cn } from "@/lib/utils";

// Quotation marks come from the language of the page. The first one hangs outside the text.
const marks =
  "relative [quotes:auto] before:absolute before:end-full before:content-[open-quote] after:content-[close-quote]";

const variants = {
  block: { figure: "side-line ps-5.5", text: "", source: "mt-2.5" },
  framed: {
    figure: "frame rounded-xl border border-border bg-card",
    text: `px-7 py-5 text-base ${marks} before:end-[calc(100%-1.75rem)]`,
    source: "border-t border-divider px-5 py-3",
  },
  pull: {
    figure: "border-y border-border py-6",
    text: `text-2xl leading-snug font-medium tracking-tight text-balance ${marks}`,
    source: "mt-4",
  },
};

export type QuoteProps = Omit<React.ComponentProps<"figure">, "children"> & {
  children: React.ReactNode;
  /** `block` sits in running text. `framed` joins the words and their source. `pull` repeats a line from an article. */
  variant?: keyof typeof variants;
  /** Who said it. */
  source?: React.ReactNode;
  /** A role, a title or a date. */
  detail?: React.ReactNode;
  /** A picture beside the source, such as an `Avatar`. */
  media?: React.ReactNode;
  /** Address of the original. */
  cite?: string;
};

export function Quote({ variant = "block", source, detail, media, cite, className, children, ...props }: QuoteProps) {
  const style = variants[variant];
  return (
    <figure className={cn("w-full min-w-0", style.figure, className)} {...props}>
      <blockquote cite={cite} className={cn("text-pretty", style.text)}>
        {children}
      </blockquote>
      {source && (
        <figcaption className={cn("flex items-center gap-3 text-sm", style.source)}>
          {media}
          <span className="min-w-0">
            <span className="block font-semibold">{source}</span>
            {detail && <span className="block text-muted-foreground">{detail}</span>}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
