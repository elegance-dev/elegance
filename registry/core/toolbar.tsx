"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { CaretDown, DotsThree } from "@phosphor-icons/react";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/elegance/menu";
import { KeyNames } from "@/components/elegance/key-names";
import { Select, SelectContent, SelectItem } from "@/components/elegance/select";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

/** Every tool draws itself for the place it is in: a control in the bar, or rows in the menu. */
const InMenuContext = React.createContext(false);

const tool = "tile h-9 min-w-9 px-2 text-[0.9375rem] [&>svg]:size-4.5";

export type ToolbarProps = Omit<BaseToolbar.Root.Props, "className" | "orientation"> & {
  className?: string;
  /** Names the bar for screen readers. */
  "aria-label": string;
  /** Lies along the top edge of a card and shares its outline. */
  attached?: boolean;
  moreLabel?: string;
};

/**
 * One tab stop, with arrow keys between the tools. Children that do not fit move into a menu, last one first.
 * A tool keeps its state only when it is controlled. In a grid, give the column of the bar `minmax(0, 1fr)`.
 */
export function Toolbar({ attached = false, moreLabel: ownMoreLabel, className, children, ...props }: ToolbarProps) {
  const moreLabel = useText("More tools", ownMoreLabel);
  const cells = React.Children.toArray(children);
  const bar = React.useRef<HTMLDivElement>(null);
  const widths = React.useRef<number[]>([]);
  const [{ shown, rest }, setLayout] = React.useState({ shown: Infinity, rest: 0 });

  const measure = () => {
    const node = bar.current;
    if (!node) return;
    node.querySelectorAll(":scope > [data-cell]").forEach((cell, index) => {
      widths.current[index] = cell.getBoundingClientRect().width;
    });
    widths.current.length = Math.min(widths.current.length, cells.length);
    const change = (next: number, hidden: number) =>
      setLayout((now) => (now.shown === next && now.rest === hidden ? now : { shown: next, rest: hidden }));
    // A cell that was never drawn has no width yet, so all of them are drawn once.
    if (widths.current.length < cells.length) return change(Infinity, 0);

    // Borders are thinner than one pixel on some displays, and rounded widths would never settle.
    const { width } = node.getBoundingClientRect();
    const { borderLeftWidth, borderRightWidth } = getComputedStyle(node);
    const borders = (parseFloat(borderLeftWidth) + parseFloat(borderRightWidth)) * (width / (node.offsetWidth || 1));
    const room = width - borders + 0.5;
    const sum = (list: number[]) => list.reduce((total, width) => total + width, 0);
    if (sum(widths.current) <= room) return change(Infinity, 0);
    let fit = cells.length - 1;
    while (fit > 0 && sum(widths.current.slice(0, fit)) + moreWidth > room) fit -= 1;
    change(fit, sum(widths.current.slice(fit)));
  };
  const latest = React.useRef(measure);

  React.useLayoutEffect(() => {
    latest.current = measure;
    measure();
  });

  React.useEffect(() => {
    // Drawn again before the browser paints, so tools never show half cut off.
    const observer = new ResizeObserver(() => flushSync(() => latest.current()));
    if (bar.current) observer.observe(bar.current);
    document.fonts?.ready.then(() => latest.current());
    return () => observer.disconnect();
  }, []);

  const hidden = cells.slice(shown);
  return (
    <BaseToolbar.Root
      ref={bar}
      className={cn(
        "flex max-w-full min-w-0 overflow-clip border-border bg-muted",
        attached
          ? "w-full rounded-t-[calc(var(--radius)+3px)] border-b [&>:first-child_.tile:first-child]:rounded-ss-(--tool-top,var(--radius)) [&>:first-child_.tile:first-child]:rounded-es-(--tool-bottom,calc(var(--radius)-3px))"
          : "w-fit rounded-[calc(var(--radius)+1px)] border",
        className,
      )}
      {...props}
    >
      {cells.slice(0, shown).map((cell, index) => (
        <div key={index} data-cell="" className={cellClass}>
          {cell}
        </div>
      ))}
      {hidden.length > 0 && (
        <>
          {/* Asks for the width of the hidden tools, so the bar can grow back. */}
          <span aria-hidden className="min-w-0 shrink" style={{ width: rest }} />
          <div className={cn(cellClass, "ms-auto")}>
            <Menu>
              <Tooltip content={moreLabel}>
                <BaseToolbar.Button
                  aria-label={moreLabel}
                  className={cn(tool, attached && "rounded-se-lg")}
                  render={<MenuTrigger />}
                >
                  <DotsThree weight="bold" />
                </BaseToolbar.Button>
              </Tooltip>
              <MenuContent align="end">
                <InMenuContext value={true}>
                  {hidden.map((cell, index) => (
                    <React.Fragment key={index}>
                      {index > 0 && <MenuSeparator />}
                      {cell}
                    </React.Fragment>
                  ))}
                </InMenuContext>
              </MenuContent>
            </Menu>
          </div>
        </>
      )}
    </BaseToolbar.Root>
  );
}

const cellClass = "flex shrink-0 border-border p-[3px] not-first:border-s";

// One tool, the padding of its cell and the line before it.
const moreWidth = 36 + 6 + 1;

export type ToolbarGroupProps = {
  /** Names the tools together. Shown as a heading in the menu. */
  label: string;
  children: React.ReactNode;
};

/** Tools that belong together. They stay in the bar or move into the menu as one. */
export function ToolbarGroup({ label, children }: ToolbarGroupProps) {
  if (React.use(InMenuContext)) {
    return (
      <MenuGroup>
        <MenuLabel>{label}</MenuLabel>
        {children}
      </MenuGroup>
    );
  }
  return (
    <BaseToolbar.Group aria-label={label} className="flex gap-0.5">
      {children}
    </BaseToolbar.Group>
  );
}

type ToolProps = {
  /** Shown as the tooltip in the bar, and as text in the menu. */
  label: string;
  icon?: React.ReactNode;
  /** Such as `Mod B`: Command on a Mac and Ctrl elsewhere. It is display only. */
  shortcut?: string;
  disabled?: boolean;
  /** Writes the label in the bar too. */
  showLabel?: boolean;
};

function Hint({
  label,
  shortcut,
  showLabel,
  children,
}: ToolProps & { children: React.ReactElement<Record<string, unknown>> }) {
  if (showLabel && !shortcut) return children;
  const keys = shortcut && <KeyNames keys={shortcut} />;
  return (
    <Tooltip content={showLabel ? keys : label} detail={showLabel ? undefined : keys}>
      {children}
    </Tooltip>
  );
}

export type ToolbarButtonProps = ToolProps & { onClick?: () => void };

export function ToolbarButton({ onClick, ...tooling }: ToolbarButtonProps) {
  const { label, icon, shortcut, disabled, showLabel } = tooling;
  if (React.use(InMenuContext)) {
    return (
      <MenuItem shortcut={shortcut} disabled={disabled} onClick={onClick} className="[&>svg]:size-4.5">
        {icon}
        {label}
      </MenuItem>
    );
  }
  return (
    <Hint {...tooling}>
      <BaseToolbar.Button
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={cn(tool, showLabel && "px-2.5")}
      >
        {icon}
        {showLabel && label}
      </BaseToolbar.Button>
    </Hint>
  );
}

export type ToolbarToggleProps = ToolProps & { pressed: boolean; onPressedChange: (pressed: boolean) => void };

export function ToolbarToggle({ pressed, onPressedChange, ...tooling }: ToolbarToggleProps) {
  const { label, icon, disabled, showLabel } = tooling;
  if (React.use(InMenuContext)) {
    return (
      <MenuCheckboxItem
        checked={pressed}
        onCheckedChange={(next) => onPressedChange(next)}
        disabled={disabled}
        className="[&>svg]:size-4.5"
      >
        {icon}
        {label}
      </MenuCheckboxItem>
    );
  }
  return (
    <Hint {...tooling}>
      <BaseToolbar.Button
        aria-label={label}
        disabled={disabled}
        className={cn(tool, showLabel && "px-2.5")}
        render={<BaseToggle pressed={pressed} onPressedChange={(next) => onPressedChange(next)} />}
      >
        {icon}
        {showLabel && label}
      </BaseToolbar.Button>
    </Hint>
  );
}

type Option<Value extends string> = { value: Value; label: string; icon?: React.ReactNode };

export type ToolbarChoiceProps<Value extends string> = {
  label: string;
  options: Option<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  disabled?: boolean;
};

/** One of a few, all in view. Options without an icon show their label. */
export function ToolbarChoice<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  disabled,
}: ToolbarChoiceProps<Value>) {
  if (React.use(InMenuContext)) {
    return (
      <MenuGroup>
        <MenuLabel>{label}</MenuLabel>
        <MenuRadioGroup value={value} onValueChange={(next: Value) => onValueChange(next)}>
          {options.map((option) => (
            <MenuRadioItem key={option.value} value={option.value} disabled={disabled} className="[&>svg]:size-4.5">
              {option.icon}
              {option.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuGroup>
    );
  }
  return (
    <BaseToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => next[0] && onValueChange(next[0])}
      disabled={disabled}
      className="flex gap-0.5"
    >
      {options.map((option) =>
        option.icon ? (
          <Tooltip key={option.value} content={option.label}>
            <BaseToggle value={option.value} aria-label={option.label} className={tool}>
              {option.icon}
            </BaseToggle>
          </Tooltip>
        ) : (
          <BaseToggle key={option.value} value={option.value} className={cn(tool, "px-2.5")}>
            {option.label}
          </BaseToggle>
        ),
      )}
    </BaseToggleGroup>
  );
}

/** One of many, in a list that opens. */
export function ToolbarSelect<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  disabled,
}: ToolbarChoiceProps<Value>) {
  if (React.use(InMenuContext)) {
    return (
      <MenuSub>
        <MenuSubTrigger disabled={disabled}>
          {label}
          <span className="flex-1 ps-6 text-end text-sm text-muted-foreground">
            {options.find((option) => option.value === value)?.label}
          </span>
        </MenuSubTrigger>
        <MenuSubContent>
          <MenuRadioGroup value={value} onValueChange={(next: Value) => onValueChange(next)}>
            {options.map((option) => (
              <MenuRadioItem key={option.value} value={option.value}>
                {option.label}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuSubContent>
      </MenuSub>
    );
  }
  return (
    <Select items={options} value={value} onValueChange={(next) => next !== null && onValueChange(next)}>
      <BaseToolbar.Button
        aria-label={label}
        disabled={disabled}
        render={<BaseSelect.Trigger />}
        className={cn(
          tool,
          "justify-between gap-5.5 ps-2.75 pe-2.5 [&>svg]:size-3.5",
          "data-popup-open:rounded-lg data-popup-open:bg-popover data-popup-open:bg-clip-padding data-popup-open:text-foreground data-popup-open:transition-none data-popup-open:outline-none data-popup-open:hover:bg-popover",
        )}
      >
        {/* The longest option holds the width, so a new choice never moves the other tools. */}
        <span className="grid justify-items-start *:col-start-1 *:row-start-1">
          {options.map((option) => (
            <span key={option.value} aria-hidden className="invisible">
              {option.label}
            </span>
          ))}
          <BaseSelect.Value />
        </span>
        <CaretDown weight="bold" />
      </BaseToolbar.Button>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
