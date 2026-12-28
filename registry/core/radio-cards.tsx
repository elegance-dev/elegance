"use client";

import * as React from "react";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Checkbox } from "@/components/elegance/checkbox";
import { Radio } from "@/components/elegance/radio-group";
import { cn } from "@/lib/utils";

const RadioCardsContext = React.createContext({ multiple: false, side: false });

type Shared = {
  className?: string;
  children?: React.ReactNode;
  /** Places the cards side by side when there is room for it. */
  side?: boolean;
};

export type RadioCardsProps =
  | (Omit<BaseRadioGroup.Props<string>, "className" | "children"> & Shared & { multiple?: false })
  | (Omit<BaseCheckboxGroup.Props, "className" | "children"> & Shared & { multiple: true });

/** Larger choices joined in one frame. With `multiple` the value is a list and every card has a checkbox. */
export function RadioCards({ side = false, className, children, ...props }: RadioCardsProps) {
  const frame = cn(
    "flex flex-col frame rounded-xl border border-input bg-card",
    side && "@xl:flex-row @xl:[&>label]:flex-1",
  );
  return (
    <RadioCardsContext value={{ multiple: props.multiple ?? false, side }}>
      <div className={cn("@container w-full min-w-0", className)}>
        {props.multiple ? (
          <CheckedGroup {...props} className={frame}>
            {children}
          </CheckedGroup>
        ) : (
          <SingleGroup {...props} className={frame}>
            {children}
          </SingleGroup>
        )}
      </div>
    </RadioCardsContext>
  );
}

const CheckedGroup = ({ multiple: _, ...props }: BaseCheckboxGroup.Props & { multiple: true }) => (
  <BaseCheckboxGroup {...props} />
);

const SingleGroup = ({ multiple: _, ...props }: BaseRadioGroup.Props<string> & { multiple?: false }) => (
  <BaseRadioGroup {...props} />
);

export type RadioCardProps = Omit<React.ComponentProps<"label">, "title"> & {
  value: string;
  title: React.ReactNode;
  note?: React.ReactNode;
  /** A price or another short fact. */
  detail?: React.ReactNode;
  disabled?: boolean;
};

export function RadioCard({ value, title, note, detail, disabled, className, children, ...props }: RadioCardProps) {
  const { multiple, side } = React.useContext(RadioCardsContext);
  const Mark = multiple ? Checkbox : Radio;
  const id = React.useId();
  return (
    <label
      className={cn(
        "relative grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 px-4 py-3.5 transition-[background-color] duration-140 hover:bg-accent has-data-disabled:cursor-not-allowed has-data-disabled:text-muted-foreground has-data-disabled:hover:bg-transparent",
        "border-divider not-first:border-t first:rounded-t-[calc(var(--radius)+3px)] last:rounded-b-[calc(var(--radius)+3px)]",
        // The outline of a chosen or focused card covers the lines around it.
        "after:pointer-events-none after:absolute after:-inset-(--dot) first:after:rounded-t-xl last:after:rounded-b-xl",
        "has-data-checked:z-1 has-data-checked:after:border-[1.5px] has-data-checked:after:border-primary",
        "has-focus-visible:z-2 has-focus-visible:after:border-2 has-focus-visible:after:border-ring",
        side && [
          "@xl:grid-cols-[minmax(0,1fr)_auto] @xl:grid-rows-[1fr_auto] @xl:px-5 @xl:py-4 @xl:not-first:border-t-0 @xl:not-first:border-s",
          "@xl:first:rounded-s-[calc(var(--radius)+3px)] @xl:first:rounded-se-none @xl:last:rounded-e-[calc(var(--radius)+3px)] @xl:last:rounded-es-none",
          "@xl:first:after:rounded-s-xl @xl:first:after:rounded-se-none @xl:last:after:rounded-e-xl @xl:last:after:rounded-es-none",
        ],
        className,
      )}
      {...props}
    >
      <Mark
        value={value}
        disabled={disabled}
        aria-labelledby={`${id}title`}
        aria-describedby={[note && `${id}note`, detail && `${id}detail`].filter(Boolean).join(" ") || undefined}
        className={cn("mt-0.5 outline-none focus-visible:outline-none", side && "@xl:order-2")}
      />
      <span className="min-w-0">
        <span id={`${id}title`} className="block font-semibold">
          {title}
        </span>
        {note && (
          <span id={`${id}note`} className="block text-sm text-pretty text-muted-foreground">
            {note}
          </span>
        )}
        {children}
      </span>
      {detail && (
        <span
          id={`${id}detail`}
          className={cn("text-end tabular-nums", side && "@xl:order-3 @xl:col-span-2 @xl:mt-3 @xl:text-start")}
        >
          {detail}
        </span>
      )}
    </label>
  );
}
