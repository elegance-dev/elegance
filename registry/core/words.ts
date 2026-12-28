/** Writes values into the `{holes}` of a text. A hole without a value stays as it is. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (hole, name: string) => String(values[name] ?? hole));

/**
 * A label inside a sentence: "Stations" becomes "stations". Names such as "API usage" stay as they are, and so does
 * every label in a language that writes all nouns with a capital letter.
 */
export const inSentence = (label: string, locale = "en-US") =>
  /^\p{Lu}(\p{Ll}|$)/u.test(label) && !/^(de|gsw|lb)\b/i.test(locale)
    ? label.charAt(0).toLocaleLowerCase(locale) + label.slice(1)
    : label;
