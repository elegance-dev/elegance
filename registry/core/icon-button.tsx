"use client";

import * as React from "react";
import { Button, type ButtonProps } from "@/components/elegance/button";
import { Tooltip, type TooltipProps } from "@/components/elegance/tooltip";

export type IconButtonProps = Omit<ButtonProps, "size" | "aria-label"> & {
  /** Names the button for screen readers and shows as its tooltip. */
  label: string;
  size?: "sm" | "md" | "lg";
  tooltipSide?: TooltipProps["side"];
};

const sizes = { sm: "icon-sm", md: "icon", lg: "icon-lg" } as const;

/** A button that shows only an icon. The label is required because nothing else names it. */
export function IconButton({ label, size = "md", variant = "ghost", tooltipSide, ...props }: IconButtonProps) {
  return (
    <Tooltip content={label} side={tooltipSide}>
      <Button aria-label={label} size={sizes[size]} variant={variant} {...props} />
    </Tooltip>
  );
}
