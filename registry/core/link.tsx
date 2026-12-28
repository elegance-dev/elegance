"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ArrowSquareOut, DownloadSimple } from "@phosphor-icons/react";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

const variants = {
  inline: "font-medium link-line [&_svg]:size-[0.95em]",
  standalone: "inline-flex min-h-9 max-w-full items-center gap-1.5 font-semibold [&_svg]:size-4",
};

export type LinkProps = useRender.ComponentProps<"a"> & {
  /** `inline` sits in a sentence. `standalone` has a line of its own and room for a finger. */
  variant?: keyof typeof variants;
  /** Opens a new tab, and says so to screen readers. */
  external?: boolean;
  newTabText?: string;
  /** Quiet text after the link, such as the type and size of a file: "PDF, 2.4 MB". */
  detail?: string;
};

/** Pass the link component of your router to `render`. With `download` it shows that a file will be saved. */
export function Link({
  variant = "inline",
  external = false,
  newTabText: ownNewTabText,
  detail,
  render,
  className,
  children,
  ...props
}: LinkProps) {
  const newTabText = useText("opens in a new tab", ownNewTabText);
  const inline = variant === "inline";
  const file = props.download !== undefined && props.download !== false;
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        ...(external && { target: "_blank", rel: "noopener noreferrer" }),
        className: cn(
          "focus-ring cursor-pointer rounded-sm text-link hover:text-foreground",
          variants[variant],
          className,
        ),
        children: (
          <>
            {file && !inline && <DownloadSimple className="shrink-0" />}
            {inline ? children : <span className="min-w-0 has-[>svg]:contents">{children}</span>}
            {detail && inline && <span className="font-normal"> ({detail})</span>}
            {detail && !inline && <span className="shrink-0 font-normal text-muted-foreground">{detail}</span>}
            {external && (
              // The word joiner keeps the icon on the line of the last word.
              <span className={inline ? "whitespace-nowrap" : "shrink-0"}>
                {inline && "\u2060"}
                <ArrowSquareOut className={inline ? "ms-[0.2em] inline-block align-[-0.1em]" : "block"} />
                <span className="sr-only"> ({newTabText})</span>
              </span>
            )}
          </>
        ),
      },
      props,
    ),
  });
}
