"use client";

import * as React from "react";
import { Check, Copy, Warning } from "@phosphor-icons/react";
import { Button, type ButtonProps } from "@/components/elegance/button";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/elegance/input-group";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "failed";

/** Copies text and reports the result for two seconds. `failed` means the browser did not allow it. */
export function useCopy(value: string | (() => string), onCopied?: () => void) {
  const [state, setState] = React.useState<CopyState>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(typeof value === "function" ? value() : value);
    } catch {
      copied = false;
    }
    setState(copied ? "copied" : "failed");
    if (copied) onCopied?.();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
    return copied;
  };
  return { state, copy };
}

const icons = {
  idle: <Copy className="size-4.5" />,
  copied: <Check weight="bold" className="size-4 text-link" />,
  failed: <Warning className="size-4.5 text-destructive" />,
};

/** The faces lie on top of each other, so the widest one sets the width in every state. */
function CopyFace({ state, faces }: { state: CopyState; faces: Record<CopyState, React.ReactNode> }) {
  const face = (name: CopyState) => (
    <span className={cn("inline-flex items-center gap-[inherit]", state !== name && "invisible")}>
      {icons[name]}
      {faces[name]}
    </span>
  );
  return (
    <span className="grid place-items-center gap-[inherit] *:col-start-1 *:row-start-1">
      {face("idle")}
      {/* A `status` role would take this text out of the button's name. */}
      <span aria-live="polite" className="grid place-items-center gap-[inherit] *:col-start-1 *:row-start-1">
        {face("copied")}
        {face("failed")}
      </span>
    </span>
  );
}

type CopyProps = {
  /** The text to copy. Pass a function to read it at the moment of the click. */
  value: string | (() => string);
  copiedText?: string;
  failedText?: string;
  onCopied?: () => void;
};

export type CopyButtonProps = Omit<ButtonProps, "value" | "status" | "size"> &
  CopyProps & {
    /** Names the button and shows as its tooltip when it has no children. */
    label?: string;
    size?: "sm" | "md";
  };

/** Shows an icon, or an icon and a text when it has children. */
export function CopyButton({
  value,
  label: ownLabel,
  copiedText: ownCopiedText,
  failedText: ownFailedText,
  onCopied,
  size = "md",
  variant,
  onClick,
  children,
  ...props
}: CopyButtonProps) {
  const label = useText("Copy", ownLabel);
  const copiedText = useText("Copied", ownCopiedText);
  const failedText = useText("Failed", ownFailedText);
  const { state, copy } = useCopy(value, onCopied);
  const written = children !== undefined;
  const hidden = (text: string) => (written ? text : <span className="sr-only">{text}</span>);
  const button = (
    <Button
      variant={variant ?? (written ? "secondary" : "ghost")}
      size={written ? size : size === "sm" ? "icon-sm" : "icon"}
      onClick={(event) => {
        onClick?.(event);
        void copy();
      }}
      {...props}
    >
      <CopyFace
        state={state}
        faces={{ idle: written ? children : hidden(label), copied: hidden(copiedText), failed: hidden(failedText) }}
      />
    </Button>
  );
  return written ? button : <Tooltip content={label}>{button}</Tooltip>;
}

export type CopyFieldProps = Omit<React.ComponentProps<typeof InputGroupInput>, "value" | "defaultValue"> &
  Omit<CopyProps, "value"> & {
    value: string;
    /** Names the field for screen readers. Leave it out inside a `Field` with a label. */
    label?: string;
    copyText?: string;
  };

/** Shows the value in a field that cannot be edited. If copying fails, the text is selected to copy it by hand. */
export function CopyField({
  value,
  label,
  copyText: ownCopyText,
  copiedText: ownCopiedText,
  failedText: ownFailedText,
  onCopied,
  className,
  ...props
}: CopyFieldProps) {
  const copyText = useText("Copy", ownCopyText);
  const copiedText = useText("Copied", ownCopiedText);
  const failedText = useText("Failed", ownFailedText);
  const input = React.useRef<HTMLInputElement>(null);
  const { state, copy } = useCopy(value, onCopied);
  return (
    <InputGroup className={className}>
      <InputGroupInput
        ref={input}
        readOnly
        aria-label={label}
        value={value}
        onFocus={(event) => event.currentTarget.select()}
        className="text-ellipsis"
        {...props}
      />
      <InputGroupButton
        onClick={async () => {
          if (!(await copy())) input.current?.focus();
        }}
      >
        <CopyFace state={state} faces={{ idle: copyText, copied: copiedText, failed: failedText }} />
      </InputGroupButton>
    </InputGroup>
  );
}
