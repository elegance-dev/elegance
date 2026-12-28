"use client";

import * as React from "react";
import { Check, CopySimple, Warning } from "@phosphor-icons/react";
import { useCopy } from "@/components/elegance/copy-button";
import { MenuItem, type MenuItemProps } from "@/components/elegance/menu";
import { useText } from "@/components/elegance/translation";

export type MenuCopyItemProps = Omit<MenuItemProps, "onClick" | "closeOnClick" | "value"> & {
  /** What is copied. */
  value: string | (() => string);
  /** `null` leaves it out, for menus without icons. */
  icon?: React.ReactNode;
  copiedText?: string;
  failedText?: string;
};

/** Copies a text from a menu. The menu stays open and the row shows the result, also when the browser did not allow it. */
export function MenuCopyItem({
  value,
  icon = <CopySimple />,
  copiedText: ownCopiedText,
  failedText: ownFailedText,
  children,
  ...props
}: MenuCopyItemProps) {
  const copiedText = useText("Copied", ownCopiedText);
  const failedText = useText("Not copied", ownFailedText);
  const { state, copy } = useCopy(value);
  return (
    <MenuItem closeOnClick={false} onClick={() => void copy()} {...props}>
      {icon !== null && (state === "copied" ? <Check weight="bold" /> : state === "failed" ? <Warning /> : icon)}
      <span aria-live="polite">{state === "copied" ? copiedText : state === "failed" ? failedText : children}</span>
    </MenuItem>
  );
}
