"use client";

import * as React from "react";
import { ImageBroken } from "@phosphor-icons/react";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type ImageProps = Omit<React.ComponentProps<"img">, "placeholder"> & {
  /** Says what the picture shows. Pass an empty string when it adds nothing to the text around it. */
  alt: string;
  /** Width divided by height. Holds the place of the picture while it loads. */
  ratio?: number;
  /** Takes the height of its place instead of a ratio. */
  fill?: boolean;
  fit?: "cover" | "contain";
  /** A color, or `url(...)` of a tiny version, shown until the picture has loaded. */
  placeholder?: string;
  /** Shown when the picture cannot be loaded. */
  fallback?: React.ReactNode;
  caption?: React.ReactNode;
  credit?: React.ReactNode;
};

export function Image({
  src,
  alt,
  ratio,
  fill = false,
  fit = "cover",
  placeholder,
  fallback: ownFallback,
  caption,
  credit,
  className,
  ...props
}: ImageProps) {
  const fallback = useText("This picture could not be loaded", ownFallback);
  const picture = React.useRef<HTMLImageElement>(null);
  // Before the first check the picture is left visible, so it also shows without scripts.
  const [state, setState] = React.useState<"unknown" | "loading" | "loaded" | "failed">("unknown");

  React.useEffect(() => {
    const node = picture.current;
    if (!node?.complete) setState("loading");
    else setState(node.naturalWidth > 0 ? "loaded" : "failed");
  }, [src]);

  return (
    <figure className={cn("w-full min-w-0", fill && "h-full", className)}>
      <div
        style={{ aspectRatio: fill ? undefined : ratio }}
        className={cn(
          "relative overflow-clip rounded-xl bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-foreground/12",
          fill && "h-full",
        )}
      >
        {(state === "loading" || state === "unknown") && (
          <span
            aria-hidden
            style={{ background: placeholder && `${placeholder} center / cover` }}
            className={cn("absolute inset-0", !placeholder && state === "loading" && "skeleton rounded-none")}
          />
        )}
        <img
          key={src}
          ref={picture}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setState("loaded")}
          onError={() => setState("failed")}
          className={cn(
            "relative block w-full transition-opacity duration-180 ease-out motion-reduce:transition-none",
            fill ? "absolute inset-0 h-full" : ratio && "h-full",
            fit === "cover" ? "object-cover" : "object-contain",
            state === "loading" && "opacity-0",
            state === "failed" && "absolute size-px opacity-0",
          )}
          {...props}
        />
        {state === "failed" && (
          <span
            className={cn(
              "grid place-content-center justify-items-center gap-1.5 p-4 text-center text-sm text-balance text-muted-foreground",
              ratio || fill ? "absolute inset-0" : "min-h-40",
            )}
          >
            <ImageBroken className="size-5" aria-hidden />
            {fallback}
          </span>
        )}
      </div>
      {(caption || credit) && (
        <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 text-sm text-pretty text-muted-foreground">
          {caption && <span className="text-foreground">{caption}</span>}
          {credit && <span>{credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}
