"use client";

import * as React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cn } from "@/lib/utils";

const sizes = {
  xs: "size-5 rounded-[5px] text-[0.5625rem]",
  sm: "size-6.5 rounded-md text-[0.6875rem]",
  md: "size-8 rounded-lg text-xs",
  lg: "size-10 rounded-[10px] text-sm",
  xl: "size-16 rounded-[14px] text-xl",
};

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? (words.at(-1)?.[0] ?? "") : "")).toUpperCase();
};

const hue = (name: string) => [...name].reduce((total, letter) => (total * 31 + letter.charCodeAt(0)) % 360, 7);

export type AvatarProps = Omit<BaseAvatar.Root.Props, "className" | "style"> & {
  style?: React.CSSProperties;
  className?: string;
  /** Used for the initials, their color and the image's description. */
  name: string;
  src?: string;
  size?: keyof typeof sizes;
  /** Set when the name is written next to the picture. */
  decorative?: boolean;
};

export function Avatar({ name, src, size = "md", decorative = false, className, style, ...props }: AvatarProps) {
  return (
    <BaseAvatar.Root
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      style={{ "--hue": hue(name), ...style } as React.CSSProperties}
      className={cn(
        "inline-grid shrink-0 place-items-center overflow-clip bg-[oklch(0.9_0.035_var(--hue))] font-semibold text-[oklch(0.36_0.07_var(--hue))] select-none dark:bg-[oklch(0.38_0.045_var(--hue))] dark:text-[oklch(0.92_0.03_var(--hue))]",
        sizes[size],
        className,
      )}
      {...props}
    >
      {src && <BaseAvatar.Image src={src} alt="" className="col-start-1 row-start-1 size-full object-cover" />}
      <BaseAvatar.Fallback aria-hidden className="col-start-1 row-start-1">
        {initials(name)}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
