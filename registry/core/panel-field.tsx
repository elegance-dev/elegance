"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { CalendarBlank, WarningCircle } from "@phosphor-icons/react";
import type { CalendarOptions } from "@/components/elegance/calendar";
import { dayNumber, formatDate, parseDay } from "@/components/elegance/dates";
import { IconButton } from "@/components/elegance/icon-button";
import { InputGroup, InputGroupInput } from "@/components/elegance/input-group";
import { around } from "@/components/elegance/joined";
import { Popover, PopoverContent } from "@/components/elegance/popover";
import { cn } from "@/lib/utils";

export type PanelFieldProps = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  /** Names the panel and the button that opens it. */
  label: string;
  /** Typed parts of the field. */
  inputs: React.ReactNode;
  /** The body of the panel. */
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The width of the body in pixels. A field that is at least as wide gets a panel of its own width. */
  panelWidth: number;
  /** Says under the field what is wrong. A `Field` around it that shows its own error takes over. */
  problem?: string;
  problemId?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

/** A field to type in with a panel to pick from, in one outline. Focus stays in the text when a mouse opens the panel from there. */
export function PanelField({
  label,
  inputs,
  children,
  open,
  onOpenChange,
  panelWidth,
  problem,
  problemId,
  disabled,
  readOnly,
  className,
  ...props
}: PanelFieldProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  /** The input that focus goes back to, and whether it keeps focus while the panel is open. */
  const from = React.useRef<HTMLElement | null>(null);
  const stays = React.useRef(false);
  /** Tab has moved the focus on, so closing leaves it there. */
  const moved = React.useRef(false);
  const [wide, setWide] = React.useState(false);
  const locked = disabled || readOnly;
  useGroupLabel(frame);

  const current = () =>
    panel.current?.querySelector<HTMLElement>("[role=gridcell][tabindex='0']") ??
    panel.current?.querySelector<HTMLElement>("[tabindex='0'], button, input");
  const openFrom = (input: HTMLElement | null, stay: boolean) => {
    if (locked) return;
    from.current = input;
    stays.current = stay;
    moved.current = false;
    setWide(frame.current!.offsetWidth >= panelWidth);
    onOpenChange(true);
  };

  const popup = {
    ref: panel,
    "aria-label": label,
    initialFocus: () => (stays.current ? false : (current() ?? true)),
    finalFocus: () => (moved.current ? false : (from.current ?? true)),
  };

  return (
    <div className={cn("w-full min-w-0", className)} {...props}>
      <InputGroup
        ref={frame}
        className={cn(
          open && "bg-popover has-[input:focus-visible]:after:border-transparent",
          open &&
            wide &&
            "border-transparent hover:border-transparent has-[input[aria-invalid=true]]:border-transparent has-[input[data-invalid]]:border-transparent",
        )}
        onPointerDown={(event) => {
          const target = event.target as HTMLElement;
          if (!event.currentTarget.contains(target) || target.closest("button")) return;
          let input = target.closest("input");
          if (!input) {
            // The empty part of the field belongs to its last input.
            event.preventDefault();
            input =
              [...event.currentTarget.querySelectorAll<HTMLInputElement>("input:not([type=hidden])")].at(-1) ?? null;
            input?.focus();
          }
          if (event.pointerType === "mouse" && !open) openFrom(input, true);
        }}
        onKeyDown={(event) => {
          if (!(event.target instanceof HTMLInputElement) || !event.currentTarget.contains(event.target)) return;
          if (open && (event.key === "Enter" || event.key === "Tab")) {
            moved.current = event.key === "Tab";
            onOpenChange(false);
          }
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          if (open) current()?.focus();
          else openFrom(event.target, false);
        }}
      >
        {inputs}
        <Popover
          open={open}
          onOpenChange={(next, { reason, event }) => {
            if (next) return openFrom(null, false);
            const target = reason === "focus-out" ? (event as FocusEvent).relatedTarget : event.target;
            const inside = target instanceof Node && frame.current?.contains(target);
            if (inside && (reason === "focus-out" || reason === "outside-press")) return;
            onOpenChange(false);
          }}
        >
          <BasePopover.Trigger
            disabled={locked}
            render={
              <IconButton
                label={label}
                size="sm"
                className="my-auto ms-auto me-0.75 rounded-[calc(var(--radius)-3px)] text-muted-foreground after:absolute after:-inset-1 not-data-disabled:hover:bg-transparent hover:text-foreground focus-visible:-outline-offset-1 not-data-disabled:active:bg-transparent aria-expanded:text-foreground"
              >
                <CalendarBlank className="size-4.5" />
              </IconButton>
            }
          />
          {wide ? (
            <BasePopover.Portal>
              <BasePopover.Positioner {...around} anchor={frame} className="pointer-events-none z-50 outline-none">
                <BasePopover.Popup className="panel-around" {...popup}>
                  <div className="scroll-thin max-h-[calc(var(--available-height)-var(--anchor-height))] overflow-y-auto text-[0.9375rem]">
                    {children}
                  </div>
                </BasePopover.Popup>
              </BasePopover.Positioner>
            </BasePopover.Portal>
          ) : (
            <PopoverContent
              anchor={frame}
              className="scroll-thin max-h-[var(--panel-room,var(--available-height))] w-auto overflow-y-auto"
              {...popup}
            >
              {children}
            </PopoverContent>
          )}
        </Popover>
      </InputGroup>
      {problem && <FieldProblem id={problemId}>{problem}</FieldProblem>}
    </div>
  );
}

/** Names a group of inputs by the label that belongs to the first one. */
export function useGroupLabel(group: React.RefObject<HTMLElement | null>) {
  const id = React.useId();
  React.useEffect(() => {
    const inputs = group.current?.querySelectorAll<HTMLInputElement>("input:not([type=hidden])") ?? [];
    const label = inputs.length > 1 && inputs[0].labels?.[0];
    if (label) group.current?.setAttribute("aria-labelledby", (label.id ||= id));
  });
}

/** Looks like a `FieldError`, for controls that know what is wrong with their text. */
export function FieldProblem({ children, className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      role="alert"
      className={cn(
        "mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] gap-1.5 text-sm text-destructive group-data-invalid/field:hidden",
        className,
      )}
      {...props}
    >
      <WarningCircle className="mt-0.5 size-4" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export type TypedText<Value> = {
  /** The value as it is written while nobody types. */
  text: string;
  /** Reads what was typed. Returns a sentence when it cannot be used. Empty text is null. */
  read: (text: string) => { value: Value | null } | { problem: string };
  onRead: (value: Value | null) => void;
};

/** Keeps typed text as it is until the person is done, then reads it. Spread `input` on a `TypedInput`. */
export function useTypedText<Value>({ text, read, onRead }: TypedText<Value>) {
  const id = React.useId();
  const [draft, setDraft] = React.useState<string>();
  const [problem, setProblem] = React.useState<string>();

  const finish = (input: HTMLInputElement) => {
    if (draft === undefined || problem) return;
    const result = draft.trim() ? read(draft) : { value: null };
    if ("problem" in result) {
      setProblem(result.problem);
      input.setCustomValidity(result.problem);
      onRead(null);
    } else {
      setDraft(undefined);
      onRead(result.value);
    }
  };

  return {
    problem,
    problemId: id,
    /** What the text says so far, or undefined while it cannot be read. */
    reading: () => {
      const result = draft?.trim() ? read(draft) : undefined;
      return result && "value" in result ? (result.value ?? undefined) : undefined;
    },
    /** Drops the typed text, for when a value was picked. */
    reset: () => {
      setDraft(undefined);
      setProblem(undefined);
    },
    input: {
      value: draft ?? text,
      problem,
      "aria-invalid": problem ? true : undefined,
      "aria-describedby": problem ? id : undefined,
      onType: (value: string) => {
        setDraft(value);
        setProblem(undefined);
      },
      onFinish: finish,
    },
  };
}

export const dayWords = {
  unreadable: "Enter a date such as {date}",
  tooEarly: "The first day you can choose is {date}",
  tooLate: "The last day you can choose is {date}",
  unavailable: "{date} is not available",
};

export type TypedDayOptions = Pick<CalendarOptions, "min" | "max" | "unavailable" | "today"> & {
  value: Date | null;
  onRead: (value: Date | null) => void;
  /** Returns a sentence for a day that does not fit the rest of the field. */
  check?: (day: Date) => string | false | null | undefined;
  locale: string;
  format: Intl.DateTimeFormatOptions;
  words: typeof dayWords;
};

/** `useTypedText` for one day within the limits of a calendar. */
export function useTypedDay({
  value,
  onRead,
  check,
  min,
  max,
  unavailable,
  today,
  locale,
  format,
  words,
}: TypedDayOptions) {
  const write = (day: Date) => formatDate(day, locale, format);
  const problemOf = (day: Date | null) => {
    if (!day) return words.unreadable.replace("{date}", write(value ?? today ?? new Date()));
    if (min && dayNumber(day) < dayNumber(min)) return words.tooEarly.replace("{date}", write(min));
    if (max && dayNumber(day) > dayNumber(max)) return words.tooLate.replace("{date}", write(max));
    const reason = unavailable?.(day);
    if (reason) return typeof reason === "string" ? reason : words.unavailable.replace("{date}", write(day));
    return check?.(day);
  };
  return useTypedText<Date>({
    text: value ? write(value) : "",
    read: (draft) => {
      const day = parseDay(draft, locale, today);
      const problem = problemOf(day);
      return problem ? { problem } : { value: day };
    },
    onRead,
  });
}

export type TypedInputProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "value" | "defaultValue" | "onValueChange"
> &
  Pick<ReturnType<typeof useTypedText>["input"], "value" | "problem" | "onType" | "onFinish"> & {
    /** Leaves the label of the `Field` to another input, for the second one in a field. Give it an `aria-label`. */
    second?: boolean;
    /** Makes the input as wide as its text. */
    fit?: boolean;
  };

/** The text part of a field whose value is read once the person leaves it or presses Enter. */
export function TypedInput({
  ref,
  value,
  problem,
  onType,
  onFinish,
  onBlur,
  onKeyDown,
  second = false,
  fit = false,
  className,
  ...props
}: TypedInputProps) {
  const input = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => input.current!, []);
  React.useEffect(() => {
    if (!problem) input.current?.setCustomValidity("");
  }, [problem]);

  const all = {
    ref: input,
    autoComplete: "off",
    spellCheck: false,
    value,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => onType(event.target.value),
    onBlur: (event: React.FocusEvent<HTMLInputElement>) => {
      onFinish(event.currentTarget);
      (onBlur as React.FocusEventHandler<HTMLInputElement> | undefined)?.(event);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") onFinish(event.currentTarget);
      (onKeyDown as React.KeyboardEventHandler<HTMLInputElement> | undefined)?.(event);
    },
    className: cn(
      "tabular-nums",
      second &&
        "w-full min-w-0 flex-1 bg-transparent px-2.75 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
      fit && "absolute inset-0 px-0",
      className,
    ),
  };
  const drawn = second ? (
    <input {...(props as React.ComponentProps<"input">)} {...all} />
  ) : (
    <InputGroupInput {...props} {...all} />
  );
  if (!fit) return drawn;
  return (
    <span className="relative flex min-w-0 items-center">
      <span aria-hidden className="invisible truncate pe-0.5 whitespace-pre tabular-nums">
        {value || props.placeholder}
      </span>
      {drawn}
    </span>
  );
}
