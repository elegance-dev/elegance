import * as React from "react";
import { cn } from "@/lib/utils";

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Splits a text into parts that match and parts that do not. Case and accents are ignored. */
export function findMatches(text: string, match: string | string[]): { text: string; match: boolean }[] {
  const terms = (typeof match === "string" ? match.split(/\s+/) : match)
    .map((term) => fold(term.trim()))
    .filter(Boolean);
  if (terms.length === 0) return [{ text, match: false }];

  // Folding can change the length of a letter, so every folded letter remembers where it came from.
  const letters = Array.from(text);
  const origin: number[] = [];
  const folded = letters
    .map((letter, index) => {
      const plain = fold(letter);
      origin.push(...Array.from({ length: plain.length }, () => index));
      return plain;
    })
    .join("");

  const marked = new Array<boolean>(letters.length).fill(false);
  for (const term of terms) {
    for (let at = folded.indexOf(term); at !== -1; at = folded.indexOf(term, at + term.length)) {
      let end = origin[at + term.length - 1] + 1;
      while (end < letters.length && fold(letters[end]) === "") end += 1; // keep loose accents with their letter
      marked.fill(true, origin[at], end);
    }
  }

  const parts: { text: string; match: boolean }[] = [];
  letters.forEach((letter, index) => {
    const last = parts.at(-1);
    if (last && last.match === marked[index]) last.text += letter;
    else parts.push({ text: letter, match: marked[index] });
  });
  return parts;
}

export type HighlightProps = Omit<React.ComponentProps<"span">, "children"> & {
  children: string;
  /** What to mark. A string is split into words, a list keeps each entry whole. */
  match: string | string[];
  markClassName?: string;
};

/** Marks matching words in a text without changing its width. */
export function Highlight({ children, match, markClassName, ...props }: HighlightProps) {
  return (
    <span {...props}>
      {findMatches(children, match).map((part, index) =>
        part.match ? (
          <mark
            key={index}
            className={cn(
              "rounded-[3px] bg-[color-mix(in_oklab,var(--primary)_22%,transparent)] text-foreground",
              markClassName,
            )}
          >
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </span>
  );
}
