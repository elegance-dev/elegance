import * as React from "react";
import { cn } from "@/lib/utils";

const text = [
  "min-w-0 wrap-break-word",

  // Distance between blocks. Components of the kit can stand between them.
  "[&>*+*]:mt-[1em]",
  "[&>*+h1]:mt-[1.5em] [&>*+h2]:mt-[1.6em] [&>*+h3]:mt-[1.5em] [&>*+h4]:mt-[1.4em]",
  "[&>:is(h1,h2,h3,h4)+:is(p,ul,ol)]:mt-[0.5em]",

  "[&>h1]:text-[1.75em] [&>h1]:leading-[1.2] [&>h1]:font-semibold [&>h1]:tracking-tight [&>h1]:text-balance",
  "[&>h2]:text-[1.375em] [&>h2]:leading-[1.25] [&>h2]:font-semibold [&>h2]:tracking-tight [&>h2]:text-balance",
  "[&>h3]:text-[1.125em] [&>h3]:leading-[1.35] [&>h3]:font-semibold [&>h3]:text-balance",
  "[&>h4]:font-semibold",
  "[&_p:not([class])]:text-pretty",

  // Elements with a class of their own belong to a component and stay as they are.
  "[&_ul:not([class])]:list-disc [&_ul:not([class])]:ps-[1.375em]",
  "[&_ol:not([class])]:list-decimal [&_ol:not([class])]:ps-[1.625em]",
  "[&_li:not([class])]:ps-[0.125em] [&_li:not([class])+li]:mt-[0.375em]",
  "[&_li:not([class])>*+*]:mt-[0.375em]",
  "[&_li:not([class])]:marker:text-muted-foreground [&_ol:not([class])]:tabular-nums",

  "[&_blockquote:not([class])]:side-line [&_blockquote:not([class])]:ps-5.5",
  "[&_blockquote:not([class])>*+*]:mt-[0.75em]",

  "[&_:is(strong,b):not([class])]:font-semibold",
  "[&_:is(em,i,cite):not([class])]:italic [&_:is(em,i,cite):not([class])]:[font-synthesis:style]",
  "[&_u:not([class])]:underline [&_u:not([class])]:decoration-1 [&_u:not([class])]:underline-offset-3",
  "[&_a:not([class])]:focus-ring [&_a:not([class])]:rounded-sm [&_a:not([class])]:font-medium [&_a:not([class])]:text-link [&_a:not([class])]:link-line [&_a:not([class])]:hover:text-foreground",

  "[&_[data-mention]]:rounded-[3px] [&_[data-mention]]:box-decoration-clone [&_[data-mention]]:bg-accent [&_[data-mention]]:px-0.5 [&_[data-mention]]:font-medium [&_[data-mention]]:text-link",

  "[&_:not(pre)>code:not([class])]:rounded-[5px] [&_:not(pre)>code:not([class])]:border [&_:not(pre)>code:not([class])]:border-border [&_:not(pre)>code:not([class])]:bg-muted [&_:not(pre)>code:not([class])]:box-decoration-clone [&_:not(pre)>code:not([class])]:px-[0.3em] [&_:not(pre)>code:not([class])]:py-[0.1em] [&_:not(pre)>code:not([class])]:font-mono [&_:not(pre)>code:not([class])]:text-[0.875em]",
  "[&_pre:not([class])]:rounded-xl [&_pre:not([class])]:border [&_pre:not([class])]:border-border [&_pre:not([class])]:bg-card [&_pre:not([class])]:px-5 [&_pre:not([class])]:py-3.5 [&_pre:not([class])]:font-mono [&_pre:not([class])]:text-[0.8125rem] [&_pre:not([class])]:leading-[1.65] [&_pre:not([class])]:wrap-anywhere [&_pre:not([class])]:whitespace-pre-wrap",

  "[&>hr:not([class])]:my-[2em] [&>hr:not([class])]:border-border",

  "[&_:is(img,video):not([class])]:rounded-xl",
  "[&_figcaption:not([class])]:mt-2.5 [&_figcaption:not([class])]:text-sm [&_figcaption:not([class])]:text-pretty [&_figcaption:not([class])]:text-muted-foreground",

  "[&_table:not([class])]:w-full [&_table:not([class])]:border-separate [&_table:not([class])]:border-spacing-0 [&_table:not([class])]:rounded-xl [&_table:not([class])]:border [&_table:not([class])]:border-border [&_table:not([class])]:bg-card [&_table:not([class])]:text-[0.9375rem] [&_table:not([class])]:leading-normal [&_table:not([class])]:tabular-nums",
  "[&_:is(th,td):not([class])]:border-b [&_:is(th,td):not([class])]:border-divider [&_:is(th,td):not([class])]:px-3 [&_:is(th,td):not([class])]:py-2.5 [&_:is(th,td):not([class])]:text-start [&_:is(th,td):not([class])]:align-baseline [&_:is(th,td):not([class])]:first:ps-5 [&_:is(th,td):not([class])]:last:pe-5",
  "[&_th:not([class])]:text-sm [&_th:not([class])]:font-medium [&_th:not([class])]:text-muted-foreground",
  "[&_:is(tbody,tfoot):last-child>tr:last-child>*:not([class])]:border-b-0",
].join(" ");

const sizes = {
  md: "text-[0.9375rem] leading-[1.6]",
  lg: "text-lg leading-[1.65]",
};

export type ProseSize = keyof typeof sizes;

/** The classes of `Prose`, for an element that is not rendered by React, such as the inside of an editor. */
export const proseClass = (size: ProseSize = "md") => `${text} ${sizes[size]}`;

export type ProseProps = React.ComponentProps<"div"> & {
  /** `md` for notes and help inside an app, `lg` for articles. */
  size?: ProseSize;
};

/**
 * Styles plain HTML, such as markdown output or what an editor saves. Give long texts a width of about `max-w-160`.
 * Clean HTML from outside before passing it to `dangerouslySetInnerHTML`.
 */
export function Prose({ size = "md", className, ...props }: ProseProps) {
  return <div className={cn(proseClass(size), className)} {...props} />;
}
