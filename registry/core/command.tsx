"use client";

import * as React from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { ArrowLeft, CaretRight, Check, MagnifyingGlass } from "@phosphor-icons/react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/elegance/dialog";
import { IconButton } from "@/components/elegance/icon-button";
import { Kbd, KbdGroup } from "@/components/elegance/kbd";
import { KeyNames } from "@/components/elegance/key-names";
import { useText, useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { focusField } from "@/components/elegance/focus-field";
import { cn } from "@/lib/utils";

export type CommandEntry = {
  /** Unique within the menu. */
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Quieter text after the label. */
  detail?: string;
  /** Other words that find this entry. */
  keywords?: string[];
  /** Shown at the end of the row, such as `Mod D`: Command on a Mac and Ctrl elsewhere. It is display only. */
  shortcut?: string;
  /** Marks the entry one is at already, such as the open workspace. */
  current?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  /** Opens a further list instead of running something. */
  page?: { placeholder: string; groups: CommandSection[] };
};

export type CommandSection = { label: string; items: CommandEntry[] };

export type CommandProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  groups: CommandSection[];
  /** Names the menu for screen readers. */
  label?: string;
  placeholder?: string;
  /** The most entries to show at once. Set it for lists of several hundred. */
  limit?: number;
  /** Called after an entry has run its own `onSelect`. */
  onSelect?: (entry: CommandEntry) => void;
  /** Set it to `false` inside a panel or a dialog, which has the outline. */
  framed?: boolean;
  /** Replaces the texts. */
  labels?: Partial<typeof words>;
};

const words = {
  back: "Back",
  current: "current",
  nothing: "Nothing matches “{query}”. Try a shorter word.",
  move: "Move",
  open: "Open",
  choose: "Choose",
  enter: "Enter",
  escape: "Esc",
};

/** Every typed word has to appear in the label, the detail or the keywords. */
function matches(entry: CommandEntry, query: string) {
  const text = [entry.label, entry.detail, ...(entry.keywords ?? [])].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

/** Search and run anything. Use it inside a page, or `CommandDialog` to open it from anywhere. */
export function Command({
  groups,
  label: ownLabel,
  placeholder: ownPlaceholder,
  limit,
  onSelect,
  labels,
  framed = true,
  className,
  ...props
}: CommandProps) {
  const text = useTexts(words, labels);
  const label = useText("Commands", ownLabel);
  const placeholder = useText("Search or jump to", ownPlaceholder);
  const [query, setQuery] = React.useState("");
  const [pages, setPages] = React.useState<NonNullable<CommandEntry["page"]>[]>([]);
  const [turned, setTurned] = React.useState(false);
  const page = pages.at(-1);

  const turn = (next: typeof pages) => {
    setPages(next);
    setTurned(true);
    setQuery("");
  };
  const select = (entry: CommandEntry) => {
    if (entry.page) return turn([...pages, entry.page]);
    entry.onSelect?.();
    onSelect?.(entry);
  };

  return (
    <div
      className={cn(
        "flex min-h-0 min-w-0 flex-col",
        framed && "focus-frame relative frame rounded-xl border border-border bg-card",
        className,
      )}
      {...props}
    >
      <Autocomplete.Root
        key={pages.length}
        inline
        open
        items={page?.groups ?? groups}
        filter={matches}
        limit={limit}
        autoHighlight="always"
        keepHighlight
        value={query}
        onValueChange={(next, { reason }) => reason === "input-change" && setQuery(next)}
        itemToStringValue={(entry: CommandEntry) => entry.label}
      >
        <div onMouseDown={focusField} className="flex h-13 shrink-0 items-center border-b border-border">
          {page ? (
            <IconButton label={text.back} size="sm" className="ms-2.5 me-0.5" onClick={() => turn(pages.slice(0, -1))}>
              <ArrowLeft className="size-4.5 rtl:rotate-180" />
            </IconButton>
          ) : (
            <MagnifyingGlass aria-hidden className="ms-4.5 me-1.5 size-4 shrink-0 text-muted-foreground" />
          )}
          <Autocomplete.Input
            autoFocus={turned}
            aria-label={page?.placeholder ?? label}
            placeholder={page?.placeholder ?? placeholder}
            onKeyDown={(event) => {
              if (query) return;
              if (event.key === " ") event.preventDefault();
              if (event.key === " " || event.key === "Backspace") event.preventBaseUIHandler();
              if (page && (event.key === "Backspace" || event.key === "Escape")) {
                event.preventDefault();
                event.stopPropagation();
                turn(pages.slice(0, -1));
              }
            }}
            className="h-full min-w-0 flex-1 bg-transparent ps-1.5 pe-4 text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Autocomplete.List
          aria-label={page?.placeholder ?? label}
          className="scroll-thin max-h-[min(23rem,50dvh)] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 data-empty:p-0"
        >
          {(group: CommandSection) => (
            <Autocomplete.Group key={group.label} items={group.items} className="not-first:mt-1.5">
              <Autocomplete.GroupLabel className="px-2.25 pt-2 pb-1 text-sm text-muted-foreground">
                {group.label}
              </Autocomplete.GroupLabel>
              <Autocomplete.Collection>
                {(entry: CommandEntry) => (
                  <Autocomplete.Item
                    key={entry.id}
                    value={entry}
                    disabled={entry.disabled}
                    onClick={() => select(entry)}
                    className="option min-h-10 [&>svg]:size-4.5"
                  >
                    {entry.icon}
                    <span className="min-w-0 truncate">
                      {entry.label}
                      {entry.detail && <span className="ps-2.5 text-sm text-muted-foreground">{entry.detail}</span>}
                    </span>
                    {entry.shortcut && (
                      <span className="ms-auto shrink-0 ps-4 text-sm text-muted-foreground tabular-nums">
                        <KeyNames keys={entry.shortcut} />
                      </span>
                    )}
                    {entry.current && (
                      <>
                        <span className="sr-only">, {text.current}</span>
                        <Check aria-hidden weight="bold" className={cn("size-4!", !entry.shortcut && "ms-auto")} />
                      </>
                    )}
                    {entry.page && <CaretRight weight="bold" className="ms-auto size-3.5! rtl:rotate-180" />}
                  </Autocomplete.Item>
                )}
              </Autocomplete.Collection>
            </Autocomplete.Group>
          )}
        </Autocomplete.List>
        <Autocomplete.Empty>
          <p className="px-4 py-6 text-center text-pretty text-muted-foreground">{fill(text.nothing, { query })}</p>
        </Autocomplete.Empty>
      </Autocomplete.Root>
      <div
        aria-hidden
        className="flex shrink-0 gap-4 border-t border-border px-4 py-2.5 text-sm text-muted-foreground pointer-coarse:hidden"
      >
        <span className="flex items-center gap-1.5">
          <KbdGroup>
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
          </KbdGroup>
          {text.move}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>{text.enter}</Kbd> {page ? text.choose : text.open}
        </span>
        {page && (
          <span className="flex items-center gap-1.5">
            <Kbd>{text.escape}</Kbd> {text.back}
          </span>
        )}
      </div>
    </div>
  );
}

const subscribe = () => () => undefined;

/** The name of the main modifier key on this computer. */
export function useModKey() {
  const control = useText("Ctrl");
  const apple = React.useSyncExternalStore(
    subscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
  return apple ? "⌘" : control;
}

export type CommandDialogProps = Omit<CommandProps, "className"> & {
  /** Opens the dialog. `CommandTrigger` looks like a search field. */
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens and closes the dialog together with Ctrl, or Command on a Mac. Pass `null` for none. */
  hotkey?: string | null;
};

export function CommandDialog({
  trigger,
  open: controlled,
  onOpenChange,
  hotkey = "k",
  label: ownLabel,
  onSelect,
  ...props
}: CommandDialogProps) {
  const label = useText("Commands", ownLabel);
  const [own, setOwn] = React.useState(false);
  const open = controlled ?? own;
  const setOpen = (next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  React.useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== hotkey || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey)
        return;
      event.preventDefault();
      setOpen(!open);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent aria-label={label} className="mt-[min(12vh,7rem)] max-w-140 self-start">
        <Command
          label={label}
          framed={false}
          onSelect={(entry) => {
            setOpen(false);
            onSelect?.(entry);
          }}
          {...props}
        />
      </DialogContent>
    </Dialog>
  );
}

/** A button that looks like a search field and shows the shortcut. */
export function CommandTrigger({
  hotkey = "K",
  className,
  children: ownChildren,
  ...props
}: React.ComponentProps<"button"> & {
  /** Shown beside the text. It is display only. Pass `null` for none. */
  hotkey?: string | null;
}) {
  const children = useText("Search or jump to", ownChildren);
  const mod = useModKey();
  return (
    <button
      type="button"
      className={cn(
        "focus-edge relative flex h-10 w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg border border-input bg-card px-2.75 text-muted-foreground select-none hover:border-muted-foreground",
        className,
      )}
      {...props}
    >
      <MagnifyingGlass aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-start">{children}</span>
      {hotkey && (
        <KbdGroup aria-hidden className="pointer-coarse:hidden">
          <Kbd>{mod}</Kbd>
          <Kbd>{hotkey}</Kbd>
        </KbdGroup>
      )}
    </button>
  );
}
