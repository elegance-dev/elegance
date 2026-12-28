import * as React from "react";

export type StructuredDataProps = {
  /** Facts in the words of schema.org. Entries that are undefined are left out. */
  data: { "@type": string; [entry: string]: unknown };
};

/** Tells search engines what a page is about. Nothing of it shows. */
export function StructuredData({ data }: StructuredDataProps) {
  const text = JSON.stringify({ "@context": "https://schema.org", ...data }).replaceAll("<", "\\u003c");
  return <script hidden type="application/ld+json" dangerouslySetInnerHTML={{ __html: text }} />;
}

/** The full address of a link or a picture on a page, or undefined when there is none. */
export const fullAddress = (address: string | undefined, page: string) =>
  address !== undefined && URL.canParse(address, page) ? new URL(address, page).href : undefined;

/** The words in a piece of a page. What a component of your own writes is not part of them. */
export function wordsOf(node: React.ReactNode): string | undefined {
  const read = (part: React.ReactNode): string => {
    if (typeof part === "string" || typeof part === "number") return String(part);
    if (Array.isArray(part)) return part.map(read).join("");
    return React.isValidElement<{ children?: React.ReactNode }>(part) ? read(part.props.children) : "";
  };
  return read(node).replace(/\s+/g, " ").trim() || undefined;
}
