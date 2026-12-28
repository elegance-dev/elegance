"use client";

import * as React from "react";
import { CloseCell, ToneIcon, type Tone } from "@/components/elegance/alert";
import { cn } from "@/lib/utils";

export type BannerProps = React.ComponentProps<"section"> & {
  /** Names the strip for screen readers, such as "Announcement" or "Service status". */
  "aria-label": string;
  /** Adds a small mark in front of the text. Leave it out for announcements. */
  tone?: Tone;
  align?: "start" | "center";
  /** One `ActionBarButton`. It joins the end of the strip, or its lower edge on phones. */
  action?: React.ReactNode;
  /** Adds a close button. */
  onClose?: () => void;
  closeLabel?: string;
};

/** A line across the top of a page or app. Give it `sticky top-0 z-30` to keep it in view. */
export function Banner({
  tone,
  align = "start",
  action,
  onClose,
  closeLabel,
  className,
  children,
  ...props
}: BannerProps) {
  return (
    <section
      className={cn("@container w-full border-b border-border bg-card text-sm text-card-foreground", className)}
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] @2xl:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className={cn("flex gap-2 px-5 py-3", align === "center" && "@2xl:justify-center")}>
          {tone && <ToneIcon tone={tone} className="mt-px" />}
          <div role="status" className="min-w-0 text-pretty wrap-anywhere">
            {children}
          </div>
        </div>
        {action && (
          <div className="col-span-full row-start-2 flex min-h-11 border-t border-divider [--bar-corner:0px] [--bar-ring:0px] *:border-divider @2xl:col-span-1 @2xl:col-start-2 @2xl:row-start-1 @2xl:border-s @2xl:border-t-0 @2xl:*:flex-none">
            {action}
          </div>
        )}
        {onClose && (
          <CloseCell label={closeLabel} onClick={onClose} className="col-start-2 row-start-1 @2xl:col-start-3" />
        )}
      </div>
    </section>
  );
}
