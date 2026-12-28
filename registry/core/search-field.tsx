"use client";

import * as React from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { IconButton } from "@/components/elegance/icon-button";
import { InputGroup, InputGroupButton, InputGroupIcon, InputGroupInput } from "@/components/elegance/input-group";
import { Kbd } from "@/components/elegance/kbd";
import { Spinner } from "@/components/elegance/spinner";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type SearchFieldProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "type" | "size" | "value" | "defaultValue" | "onValueChange"
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called on Enter. */
  onSearch?: (value: string) => void;
  /** Shows a spinner in place of the icon. */
  loading?: boolean;
  /** Focuses the field from anywhere on the page: one key such as `/`, or `mod+k` for Command or Control. */
  shortcut?: string;
  size?: "sm" | "md";
  /** Names the button that empties the field. */
  clearLabel?: string;
  /** Read out while it loads. */
  loadingLabel?: string;
};

export function SearchField({
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  loading = false,
  shortcut,
  size = "md",
  clearLabel: ownClearLabel,
  loadingLabel: ownLoadingLabel,
  placeholder: ownPlaceholder,
  onKeyDown,
  className,
  ...props
}: SearchFieldProps) {
  const clearLabel = useText("Clear search", ownClearLabel);
  const loadingLabel = useText("Searching", ownLoadingLabel);
  const placeholder = useText("Search", ownPlaceholder);
  const [typed, setTyped] = React.useState(defaultValue);
  const root = React.useRef<HTMLDivElement>(null);
  const query = value ?? typed;
  const change = (next: string) => {
    setTyped(next);
    onValueChange?.(next);
  };
  useShortcut(shortcut, root);

  return (
    <InputGroup ref={root} role="search" className={cn(size === "sm" && "h-8 text-sm", className)}>
      <InputGroupIcon>{loading ? <Spinner label={loadingLabel} /> : <MagnifyingGlass />}</InputGroupIcon>
      <InputGroupInput
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={placeholder}
        placeholder={placeholder}
        value={query}
        onValueChange={change}
        aria-keyshortcuts={shortcut?.replace(/^mod\+/i, "Control+")}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Enter") onSearch?.(query);
          if (event.key === "Escape" && query) {
            event.preventDefault();
            event.stopPropagation();
            change("");
          }
        }}
        className="[&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {query ? (
        <InputGroupButton
          aria-label={clearLabel}
          onClick={() => {
            change("");
            root.current?.querySelector("input")?.focus();
          }}
          className={cn("gap-0 px-0 text-muted-foreground hover:text-foreground", size === "sm" ? "w-8" : "w-10")}
        >
          <X weight="bold" className="size-3.5!" />
        </InputGroupButton>
      ) : (
        shortcut && (
          <span aria-hidden className="pointer-events-none flex shrink-0 items-center pe-2.25">
            <ShortcutKeys shortcut={shortcut} />
          </span>
        )
      )}
    </InputGroup>
  );
}

export type ExpandingSearchFieldProps = Omit<SearchFieldProps, "shortcut" | "size"> & {
  /** The side that stays in place while the field grows. */
  align?: "start" | "end";
  /** How wide the open field is. It lies over whatever is beside it. */
  width?: string;
};

/** Takes the space of one icon button until it is opened. Closes when it is left empty. */
export function ExpandingSearchField({
  align = "end",
  width = "18rem",
  onValueChange,
  onBlur,
  onKeyDown,
  placeholder: ownPlaceholder,
  defaultValue = "",
  className,
  ...props
}: ExpandingSearchFieldProps) {
  const placeholder = useText("Search", ownPlaceholder);
  const [typed, setTyped] = React.useState(defaultValue);
  const query = props.value ?? typed;
  const [open, setOpen] = React.useState(query !== "");
  const root = React.useRef<HTMLDivElement>(null);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => root.current?.querySelector("button")?.focus());
  };

  return (
    <div
      ref={root}
      style={{ "--open-width": `min(${width}, calc(100vw - 2rem))` } as React.CSSProperties}
      className={cn("relative size-10 shrink-0", className)}
    >
      <IconButton
        label={placeholder}
        aria-expanded={open}
        className={cn(open && "invisible")}
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => root.current?.querySelector("input")?.focus());
        }}
      >
        <MagnifyingGlass className="size-4.5" />
      </IconButton>
      <SearchField
        {...props}
        value={query}
        placeholder={placeholder}
        onValueChange={(next) => {
          setTyped(next);
          onValueChange?.(next);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!query && !root.current?.contains(event.relatedTarget)) close(false);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape" && !query) close(true);
        }}
        className={cn(
          "absolute top-0 z-10 transition-[width] duration-160 ease-out motion-reduce:transition-none",
          align === "end" ? "end-0" : "start-0",
          open ? "w-(--open-width)" : "invisible w-10",
        )}
      />
    </div>
  );
}

const noSubscription = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

function ShortcutKeys({ shortcut }: { shortcut: string }) {
  const apple = React.useSyncExternalStore(noSubscription, isApple, () => false);
  const control = useText("Ctrl");
  const key = shortcut.replace(/^mod\+/i, "");
  const name = key.length === 1 ? key.toUpperCase() : key;
  return <Kbd>{key === shortcut ? name : apple ? `⌘${name}` : `${control} ${name}`}</Kbd>;
}

function useShortcut(shortcut: string | undefined, root: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (!shortcut) return;
    const withModifier = /^mod\+/i.test(shortcut);
    const key = shortcut.replace(/^mod\+/i, "").toLowerCase();
    const listen = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (event.key.toLowerCase() !== key || (event.metaKey || event.ctrlKey) !== withModifier) return;
      if (event.defaultPrevented || (typing && !withModifier)) return;
      event.preventDefault();
      const input = root.current?.querySelector("input");
      input?.focus();
      input?.select();
    };
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, [shortcut, root]);
}
