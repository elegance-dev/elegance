"use client";

import * as React from "react";

/** The built-in English texts and what to show for them. A text that is missing stays English. */
export type Texts = Record<string, string>;

const TextsContext = React.createContext<Texts | null>(null);

export type TranslationProps = {
  /** Holes such as `{count}` keep their names. Keep the object outside of the component, so that it is read once. */
  texts: Texts;
  children?: React.ReactNode;
};

/** Translates the built-in texts of everything inside it. Within another `Translation` it adds to the outer one. */
export function Translation({ texts, children }: TranslationProps) {
  const outer = React.use(TextsContext);
  const all = React.useMemo(() => (outer ? { ...outer, ...texts } : texts), [outer, texts]);
  return <TextsContext value={all}>{children}</TextsContext>;
}

/** Every constant is translated once for each set of texts. */
const translated = new WeakMap<Texts, WeakMap<object, unknown>>();

const isPlain = (value: unknown): value is object =>
  Array.isArray(value) ||
  (typeof value === "object" &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype &&
    !React.isValidElement(value));

function translate<Value>(texts: Texts, value: Value): Value {
  if (typeof value === "string") return (texts[value] ?? value) as Value;
  if (!isPlain(value)) return value;
  let known = translated.get(texts);
  if (!known) translated.set(texts, (known = new WeakMap()));
  const found = known.get(value);
  if (found) return found as Value;
  const result = Array.isArray(value)
    ? value.map((entry) => translate(texts, entry))
    : Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, translate(texts, entry)]));
  known.set(value, result);
  return result as Value;
}

/**
 * The texts of a component in the language of the nearest `Translation`, with its `labels` on top. `defaults` is a
 * constant outside of the component. A list of its own takes the place of a list as a whole.
 */
export function useTexts<Defaults extends object>(defaults: Defaults, own?: Partial<Defaults>): Defaults {
  const texts = React.use(TextsContext);
  const base = texts ? translate(texts, defaults) : defaults;
  if (!own) return base;
  if (Array.isArray(own)) return own as object as Defaults;
  const result = { ...base };
  for (const key in own) if (own[key] !== undefined) result[key] = own[key] as Defaults[typeof key];
  return result;
}

/** A single text in the language of the nearest `Translation`, unless the component was given its own. */
export function useText<Own = string>(text: string, own?: Own): string | Exclude<Own, undefined> {
  const texts = React.use(TextsContext);
  if (own !== undefined) return own as Exclude<Own, undefined>;
  return texts?.[text] ?? text;
}
