"use client";

import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { ArrowsHorizontal, Minus, Plus } from "@phosphor-icons/react";
import { InputGroup, InputGroupButton } from "@/components/elegance/input-group";
import { useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

/** Read out by screen readers. */
const words = { kind: "Number field", increase: "Increase", decrease: "Decrease" };

type Shared = {
  size?: "sm" | "md";
  /** `split` puts minus and plus on both sides of a centered value. `end` keeps them together after the value. */
  layout?: "split" | "end";
  placeholder?: string;
  /** Names the input when there is no visible label. */
  "aria-label"?: string;
};

const NumberFieldContext = React.createContext<Shared & { id?: string }>({});

export type NumberFieldProps = Omit<BaseNumberField.Root.Props, "className" | keyof Shared> &
  Shared & { className?: string };

/** Shows the joined control. Pass children to place a `NumberFieldLabel` before a `NumberFieldControl`. */
export function NumberField({
  id: givenId,
  size = "md",
  layout = "split",
  placeholder,
  "aria-label": label,
  locale = "en-US",
  className,
  children,
  ...props
}: NumberFieldProps) {
  const ownId = React.useId();
  const id = givenId ?? ownId;
  return (
    <NumberFieldContext value={{ id, size, layout, placeholder, "aria-label": label }}>
      <BaseNumberField.Root
        id={id}
        locale={locale}
        className={cn("grid min-w-0 content-start gap-1.5", className)}
        {...props}
      >
        {children ?? <NumberFieldControl />}
      </BaseNumberField.Root>
    </NumberFieldContext>
  );
}

/** Dragging the label sideways changes the value. */
export function NumberFieldLabel({ className, ...props }: React.ComponentProps<"label">) {
  const { id } = React.use(NumberFieldContext);
  return (
    <BaseNumberField.ScrubArea className="w-fit touch-none">
      <label
        htmlFor={id}
        className={cn("block cursor-ew-resize text-sm font-semibold select-none", className)}
        {...props}
      />
      <BaseNumberField.ScrubAreaCursor>
        <ArrowsHorizontal weight="bold" className="size-5 text-foreground" />
      </BaseNumberField.ScrubAreaCursor>
    </BaseNumberField.ScrubArea>
  );
}

export function NumberFieldControl({ className, ...props }: React.ComponentProps<"div">) {
  const { id, size, layout, ...input } = React.use(NumberFieldContext);
  const text = useTexts(words);
  const button = (
    <InputGroupButton
      className={cn(
        "gap-0 px-0 data-disabled:hover:bg-transparent in-data-disabled:data-disabled:opacity-100",
        size === "sm" ? "w-8 [&>svg]:size-3.5" : "w-10",
      )}
    />
  );
  const decrease = (
    <BaseNumberField.Decrement aria-label={text.decrease} render={button}>
      <Minus weight="bold" />
    </BaseNumberField.Decrement>
  );
  return (
    <BaseNumberField.Group render={<InputGroup className={cn(size === "sm" && "h-8 text-sm", className)} {...props} />}>
      {layout === "split" && decrease}
      <BaseNumberField.Input
        aria-roledescription={text.kind}
        className={cn(
          "w-full min-w-0 flex-1 bg-transparent px-2.75 tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
          layout === "split" && "px-1.5 text-center",
        )}
        {...input}
      />
      {layout === "end" && decrease}
      <BaseNumberField.Increment aria-label={text.increase} render={button}>
        <Plus weight="bold" />
      </BaseNumberField.Increment>
    </BaseNumberField.Group>
  );
}
