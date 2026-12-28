import * as React from "react";
import { cn } from "@/lib/utils";

export type AspectRatioProps = React.ComponentProps<"div"> & {
  /** Width divided by height, such as `16 / 9`. */
  ratio?: number;
};

/** Keeps its shape while the width changes. A picture, video or frame inside fills it. */
export function AspectRatio({ ratio = 16 / 9, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      style={{ aspectRatio: ratio, ...style }}
      className={cn(
        "relative w-full overflow-clip [&>:is(img,video,iframe,picture)]:absolute [&>:is(img,video,iframe,picture)]:inset-0 [&>:is(img,video,iframe,picture)]:size-full [&>:is(img,video)]:object-cover",
        className,
      )}
      {...props}
    />
  );
}
