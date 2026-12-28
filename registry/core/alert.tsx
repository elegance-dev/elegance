"use client";

import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { CheckCircle, Info, Warning, WarningCircle, X, type IconProps } from "@phosphor-icons/react";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

const tones = {
  neutral: { icon: Info, color: "text-muted-foreground" },
  success: { icon: CheckCircle, color: "text-success" },
  warning: { icon: Warning, color: "text-warning" },
  destructive: { icon: WarningCircle, color: "text-destructive" },
};

export type Tone = keyof typeof tones;

/** The small mark in front of a message. The words beside it have to say the same thing. */
export function ToneIcon({ tone, className, ...props }: IconProps & { tone: Tone }) {
  const { icon: Icon, color } = tones[tone];
  return <Icon weight="fill" aria-hidden className={cn("size-4.5 shrink-0", color, className)} {...props} />;
}

export type CloseCellProps = Omit<React.ComponentProps<typeof BaseButton>, "className"> & {
  label?: string;
  className?: string;
};

/** A close button that fills the end of a frame. Set `--cell-t` and `--cell-b` where it meets the frame's corners. */
export function CloseCell({ label: ownLabel, className, ...props }: CloseCellProps) {
  const label = useText("Close", ownLabel);
  return (
    <Tooltip content={label}>
      <BaseButton
        aria-label={label}
        className={cn(
          "focus-seam relative grid w-11 shrink-0 cursor-pointer place-items-center border-s border-divider text-muted-foreground transition-[background-color,color] duration-140 hover:bg-accent hover:text-foreground active:bg-accent-press",
          "rounded-se-(--cell-t,0px) rounded-ee-(--cell-b,0px) after:rounded-se-[calc(var(--cell-t,-1px)+1px)] after:rounded-ee-[calc(var(--cell-b,-1px)+1px)]",
          className,
        )}
        {...props}
      >
        <X weight="bold" className="size-3.5" />
      </BaseButton>
    </Tooltip>
  );
}

export type AlertProps = Omit<React.ComponentProps<"div">, "title"> & {
  tone?: Tone;
  title?: React.ReactNode;
  /** One or two `ActionBarButton`s. They join the end of the frame, or its lower edge where it is narrow. */
  actions?: React.ReactNode;
  /** Adds a close button. */
  onClose?: () => void;
  closeLabel?: string;
};

/** A message in the page, next to what it is about. */
export function Alert({
  tone = "neutral",
  title,
  actions,
  onClose,
  closeLabel,
  className,
  children,
  ...props
}: AlertProps) {
  return (
    <div
      role={tone === "destructive" ? "alert" : "status"}
      className={cn(
        "@container w-full min-w-0 frame rounded-xl border border-border bg-card text-card-foreground [--cell-t:calc(var(--radius)+3px)]",
        className,
      )}
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] @lg:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="flex gap-2.5 py-3.5 ps-4.5 pe-5">
          <ToneIcon tone={tone} className="mt-0.5" />
          <div className="min-w-0 flex-1 wrap-anywhere">
            {title && <p className="font-semibold text-pretty">{title}</p>}
            {children && <div className={cn("text-pretty", title && "text-muted-foreground")}>{children}</div>}
          </div>
        </div>
        {actions && (
          <div
            className={cn(
              "col-span-full row-start-2 flex min-h-11 border-t border-divider [--bar-corner:calc(var(--radius)+3px)] [--bar-ring:calc(var(--radius)+4px)] *:border-divider",
              "@lg:col-span-1 @lg:col-start-2 @lg:row-start-1 @lg:border-s @lg:border-t-0 @lg:[--bar-corner:0px] @lg:[--bar-ring:0px] @lg:*:flex-none @lg:*:px-5",
              !onClose &&
                "@lg:*:last:rounded-e-[calc(var(--radius)+3px)] @lg:*:last:after:rounded-e-[calc(var(--radius)+4px)]",
            )}
          >
            {actions}
          </div>
        )}
        {onClose && (
          <CloseCell
            label={closeLabel}
            onClick={onClose}
            className={cn(
              "col-start-2 row-start-1 @lg:col-start-3",
              actions ? "@lg:[--cell-b:calc(var(--radius)+3px)]" : "[--cell-b:calc(var(--radius)+3px)]",
            )}
          />
        )}
      </div>
    </div>
  );
}
