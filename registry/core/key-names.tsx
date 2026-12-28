"use client";

import * as React from "react";
import { useTexts } from "@/components/elegance/translation";

const noSubscription = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);
const signs: Record<string, string> = { Alt: "⌥", Shift: "⇧", Mod: "⌘" };
const keyWords = {
  Mod: "Ctrl",
  Alt: "Alt",
  Shift: "Shift",
  Del: "Del",
  Delete: "Delete",
  Enter: "Enter",
  Space: "Space",
};

/** Writes shortcuts for the computer at hand: `Mod Shift 8` becomes "Ctrl Shift 8" or "⇧⌘8". */
export function useKeyNames() {
  const apple = React.useSyncExternalStore(noSubscription, isApple, () => false);
  const names: Record<string, string> = useTexts(keyWords);
  return (keys: string) => {
    const words = keys.split(" ");
    const written = words.map((word) => names[word] ?? word);
    if (!apple) return written.join(" ");
    const held = Object.keys(signs).filter((name) => words.includes(name));
    return held.length ? held.map((name) => signs[name]).join("") + written.at(-1) : written.join(" ");
  };
}

export function KeyNames({ keys }: { keys: string }) {
  return useKeyNames()(keys);
}
