"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "@phosphor-icons/react";
import { IconButton } from "@/components/elegance/icon-button";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  type MenuContentProps,
} from "@/components/elegance/menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/elegance/toggle-group";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText, useTexts } from "@/components/elegance/translation";

export type Theme = "light" | "dark" | "system";

const storageKey = "theme";
const listeners = new Set<() => void>();
let current: Theme | undefined;

// One query for the whole page, so the listener is added to and removed from the same object.
let query: MediaQueryList | undefined;
const systemDark = () => (query ??= matchMedia("(prefers-color-scheme: dark)"));

function readTheme(): Theme {
  if (!current) {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(storageKey);
    } catch {
      // Storage can be blocked. The choice then lasts until the page closes.
    }
    current = stored === "light" || stored === "dark" ? stored : "system";
  }
  return current;
}

const readDark = () => readTheme() === "dark" || (readTheme() === "system" && systemDark().matches);

function apply() {
  document.documentElement.classList.toggle("dark", readDark());
  listeners.forEach((listener) => listener());
}

function setTheme(theme: Theme) {
  current = theme;
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // See `readTheme`.
  }
  apply();
}

function otherTab(event: StorageEvent) {
  if (event.key !== storageKey) return;
  current = undefined;
  apply();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    systemDark().addEventListener("change", apply);
    window.addEventListener("storage", otherTab);
  }
  listeners.add(listener);
  apply();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    systemDark().removeEventListener("change", apply);
    window.removeEventListener("storage", otherTab);
  };
}

/** The person's choice, kept in this browser. Sets the class `dark` on the page, and follows the system when asked to. */
export function useTheme() {
  const theme = React.useSyncExternalStore<Theme>(subscribe, readTheme, () => "system");
  const dark = React.useSyncExternalStore(subscribe, readDark, () => false);
  return { theme, setTheme, dark };
}

/** Run this script in the `<head>` so that the first paint already has the right colors. */
export const themeScript = `(()=>{let t;try{t=localStorage.getItem("${storageKey}")}catch{}document.documentElement.classList.toggle("dark",t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))})()`;

const themes: Theme[] = ["light", "dark", "system"];
const icons = { light: Sun, dark: Moon, system: Monitor };
const words = { light: "Light", dark: "Dark", system: "System" };

type SwitcherProps = {
  value: Theme;
  onValueChange: (theme: Theme) => void;
  /** Names the control. */
  label?: string;
  /** The words for the three choices, for other languages. */
  labels?: Record<Theme, string>;
  className?: string;
};

export type ThemeSwitcherProps = SwitcherProps & {
  /** Shows only the icons, with the words as tooltips. */
  compact?: boolean;
};

/** Three choices side by side. Connect it to `useTheme`, or to a store of your own. */
export function ThemeSwitcher({
  value,
  onValueChange,
  label: ownLabel,
  labels: ownLabels,
  compact = false,
  className,
}: ThemeSwitcherProps) {
  const label = useText("Theme", ownLabel);
  const labels = useTexts(words, ownLabels);
  return (
    <ToggleGroup<Theme>
      aria-label={label}
      value={[value]}
      onValueChange={([next]) => next && onValueChange(next)}
      className={className}
    >
      {themes.map((theme) => {
        const Icon = icons[theme];
        return compact ? (
          <Tooltip key={theme} content={labels[theme]}>
            <ToggleGroupItem value={theme} aria-label={labels[theme]}>
              <Icon />
            </ToggleGroupItem>
          </Tooltip>
        ) : (
          <ToggleGroupItem key={theme} value={theme} className="px-2.75">
            <Icon /> {labels[theme]}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}

export type ThemeMenuProps = SwitcherProps & Pick<MenuContentProps, "align" | "side">;

/** The same choices behind one icon button, for a header. */
export function ThemeMenu({
  value,
  onValueChange,
  label: ownLabel,
  labels: ownLabels,
  align = "end",
  side,
  className,
}: ThemeMenuProps) {
  const label = useText("Theme", ownLabel);
  const labels = useTexts(words, ownLabels);
  const Current = icons[value];
  return (
    <Menu>
      <MenuTrigger
        render={
          <IconButton label={label} className={className}>
            <Current className="size-4.5" />
          </IconButton>
        }
      />
      <MenuContent align={align} side={side} className="min-w-40">
        <MenuRadioGroup value={value} onValueChange={(next: Theme) => onValueChange(next)}>
          {themes.map((theme) => {
            const Icon = icons[theme];
            return (
              <MenuRadioItem key={theme} value={theme} closeOnClick>
                <Icon className="size-4.5" /> {labels[theme]}
              </MenuRadioItem>
            );
          })}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
