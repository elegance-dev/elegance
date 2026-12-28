"use client";

import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { WarningCircle } from "@phosphor-icons/react";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

/** Connects a label, a control, a hint and an error. Works with any control in this kit. */
export function Field({ className, ...props }: WithClass<BaseField.Root.Props>) {
  return <BaseField.Root className={cn("group/field grid min-w-0 content-start gap-1.5", className)} {...props} />;
}

export function FieldLabel({
  className,
  optional = false,
  children,
  ...props
}: WithClass<BaseField.Label.Props> & {
  /** Says that the field may stay empty. A text replaces the word "Optional". */
  optional?: boolean | string;
}) {
  const optionalText = useText("Optional");
  return (
    <BaseField.Label className={cn("flex w-fit items-baseline gap-1.5 text-sm font-semibold", className)} {...props}>
      {children}
      {optional && (
        <span className="font-normal text-muted-foreground">{optional === true ? optionalText : optional}</span>
      )}
    </BaseField.Label>
  );
}

export function FieldDescription({ className, ...props }: WithClass<BaseField.Description.Props>) {
  return <BaseField.Description className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

/**
 * Shown while the field is invalid. Without children it shows the message from `validate` or from the form.
 * Pass `match` to show it always or for one kind of error.
 */
export function FieldError({ className, ...props }: WithClass<BaseField.Error.Props>) {
  return (
    <BaseField.Error
      className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-1.5 text-sm text-destructive", className)}
      render={({ children, ...rest }) => (
        <div {...rest}>
          <WarningCircle className="mt-0.5 size-4" aria-hidden />
          <div>{children}</div>
        </div>
      )}
      {...props}
    />
  );
}

/** Gives its child, a function, what is wrong with the field, to choose the words of an error. */
export const FieldValidity = BaseField.Validity;

/** Groups related fields or choices under one title. */
export function FieldSet({ className, ...props }: WithClass<BaseFieldset.Root.Props>) {
  return <BaseFieldset.Root className={cn("grid min-w-0 gap-4", className)} {...props} />;
}

export function FieldLegend({ className, ...props }: WithClass<BaseFieldset.Legend.Props>) {
  return <BaseFieldset.Legend className={cn("text-base font-semibold", className)} {...props} />;
}

/** Places fields side by side and stacks them when there is no room. */
export function FieldRow({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] items-start gap-3", className)}
      {...props}
    />
  );
}
