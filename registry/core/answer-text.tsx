"use client";

import * as React from "react";
import { Check } from "@phosphor-icons/react";
import { CodeBlock, type CodeBlockProps } from "@/components/elegance/code-block";
import { Link } from "@/components/elegance/link";
import { Prose, type ProseProps } from "@/components/elegance/prose";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/elegance/table";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

/** Read out by screen readers. */
const words = {
  code: "Code",
  codeIn: "Code, {language}",
  table: "Table, {columns}",
  done: "Done:",
  open: "Open:",
};

const fence = /^ {0,3}(`{3,}|~{3,})[ \t]*([^\s`]*)[^`]*$/;
const heading = /^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
const rule = /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const quote = /^ {0,3}> ?/;
const item = /^( {0,3})([-*+]|\d{1,9}[.)])[ \t]+/;
const under = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;

const isBlank = (line: string | undefined) => !line?.trim();
const indentOf = (line: string) => line.length - line.trimStart().length;
const opensBlock = (line: string) => [fence, heading, rule, quote, item].some((pattern) => pattern.test(line));
const cellsOf = (line: string) =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll("\\|", "|"));
const isTable = (head: string, line = "") =>
  head.includes("|") && under.test(line) && cellsOf(head).length === cellsOf(line).length;
const kindOf = (mark: string) => (/\d/.test(mark) ? mark.at(-1) : mark);

/** Cuts a text into its headings, paragraphs, lists and so on. Each part keeps its own source. */
function splitBlocks(text: string): string[] {
  const lines = text.split("\n");
  const blocks: string[] = [];
  let at = 0;
  while (at < lines.length) {
    const start = at;
    const line = lines[at++];
    if (isBlank(line)) continue;
    const opened = fence.exec(line)?.[1];
    const mark = item.exec(line)?.[2];
    if (opened) {
      while (at < lines.length && !closesFence(lines[at], opened)) at++;
      at++;
    } else if (quote.test(line)) {
      while (at < lines.length && (quote.test(lines[at]) || (!isBlank(lines[at]) && !opensBlock(lines[at])))) at++;
    } else if (mark && !rule.test(line)) {
      while (at < lines.length) {
        const next = lines.slice(at).findIndex((other) => !isBlank(other));
        if (next < 0) break;
        const following = lines[at + next];
        const sibling = item.exec(following);
        const belongs =
          indentOf(following) >= 2 || (sibling && !rule.test(following) && kindOf(sibling[2]) === kindOf(mark));
        if (!belongs && (next > 0 || opensBlock(following))) break;
        at += next + 1;
      }
    } else if (isTable(line, lines[at])) {
      while (at < lines.length && !isBlank(lines[at]) && !quote.test(lines[at]) && !heading.test(lines[at])) at++;
    } else if (!heading.test(line) && !rule.test(line)) {
      while (at < lines.length && !isBlank(lines[at]) && !opensBlock(lines[at]) && !isTable(lines[at], lines[at + 1]))
        at++;
    }
    blocks.push(lines.slice(start, at).join("\n"));
  }
  return blocks;
}

const closesFence = (line: string, opened: string) =>
  line.trim().startsWith(opened) && line.trim().replaceAll(opened[0], "") === "";

/** Holds back marks whose other half has not arrived, so that nothing shows as a mark first and as its meaning later. */
function closeMarks(text: string) {
  let rest = text
    .replace(/<[^\s>]*$/, "")
    .replace(/\s*\[\d{0,3}(?:\s*,\s*\d{0,3})*$/, "")
    .replace(/!?\[(?!\d{1,3}(?:,\s*\d{1,3})*\]$)([^\]\n]*)(?:\](?:\([^)\n]*)?)?$/, "$1")
    .replace(/[*_~[<\\]+$/, "");
  if ((rest.match(/`/g) ?? []).length % 2) return rest.endsWith("`") ? rest.slice(0, -1) : `${rest}\``;
  const plain = rest.replace(/`[^`]*`/g, "");
  const close = (mark: string) => (rest = rest.trimEnd() + mark);
  if (/(?:^|[^\w*])\*(?=[^\s*])[^*]*$/.test(plain)) close("*");
  if (/(?:^|[^\w_])_(?=[^\s_])[^_]*$/.test(plain)) close("_");
  if ((plain.match(/\*\*/g) ?? []).length % 2) close("**");
  if ((plain.match(/~~/g) ?? []).length % 2) close("~~");
  return rest;
}

/** The part that is still being written, without a last line that cannot be read yet. */
function closeBlock(source: string) {
  const lines = source.split("\n");
  const last = lines.at(-1) ?? "";
  const opened = fence.exec(lines[0])?.[1];
  if (opened) {
    if (lines.length === 1) return "";
    return /^\s*[`~]{1,3}$/.test(last) && !closesFence(last, opened) ? lines.slice(0, -1).join("\n") : source;
  }
  if (lines[0].trimStart().startsWith("|") && !isTable(lines[0], lines[1])) return "";
  if (/^\s*(?:[-*+=|]+|\d{1,3}[.)]?|#{1,6}|>|[`~]{1,3}|[-*+]\s+\[[ xX]?\]?)\s*$/.test(last))
    return lines.slice(0, -1).join("\n");
  return source;
}

const inline = new RegExp(
  [
    String.raw`\\(?<escaped>[\\\x60*_{}[\]()#+.!|~<>-])`,
    String.raw`(?<ticks>\x60+)(?<code>[\s\S]*?[^\x60])\k<ticks>(?!\x60)`,
    String.raw`(?<cite> ?(?:\[\d{1,3}(?:,\s*\d{1,3})*\])+)(?![(\w])`,
    String.raw`(?<picture>!)?\[(?<label>(?:\\.|\[[^\]\n]*\]|[^[\]\\])+)\]\(<?(?<href>(?:[^\s()>]|\([^\s()>]*\))*)>?(?:\s+"[^"\n]*")?\)`,
    String.raw`<(?<auto>(?:https?:\/\/|mailto:)[^\s>]+)>`,
    String.raw`(?<bare>https?:\/\/[^\s<]*[^\s<.,:;!?"'\])*_~])`,
    String.raw`\*\*(?=\S)(?<strong>[\s\S]*?\S)\*\*(?!\*)|(?<!\w)__(?=\S)(?<strong2>[\s\S]*?\S)__(?!\w)`,
    String.raw`(?<!\*)\*(?=[^\s*])(?<em>(?:\*\*[^*]+\*\*|[^*])*?[^\s*]|(?:\*\*[^*]+\*\*|[^*])*?\*\*[^*]+\*\*)\*(?!\*)|(?<!\w)_(?=\S)(?<em2>[^_]*?\S)_(?!\w)`,
    String.raw`~~(?=\S)(?<gone>[\s\S]*?\S)~~`,
    String.raw`(?<br><br ?\/?>|(?: {2,}|\\)\n)`,
  ].join("|"),
  "g",
);

/** Only addresses of web pages, of mail, and inside the same site. */
const isSafe = (address: string) => /^(?:https?:\/\/|mailto:|[/#?.])/i.test(address) || /^[\w%][^:\\]*$/.test(address);

function drawInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let at = 0;
  for (const match of text.matchAll(inline)) {
    const found = match.groups ?? {};
    const key = match.index;
    if (match.index > at) nodes.push(text.slice(at, match.index));
    at = match.index + match[0].length;
    const strong = found.strong ?? found.strong2;
    const em = found.em ?? found.em2;
    const address = found.href ?? found.auto ?? found.bare;
    if (found.escaped) nodes.push(found.escaped);
    else if (found.code) nodes.push(<code key={key}>{found.code.replace(/^ (.*\S.*) $/s, "$1")}</code>);
    else if (found.cite) nodes.push(<Numbers key={key} text={found.cite} />);
    else if (address !== undefined) {
      const label = found.label
        ? drawInline(found.label)
        : address.replace(/^(?:https?:\/\/|mailto:)/i, "").replace(/\/$/, "");
      const link = isSafe(address) ? (
        <Link key={key} href={address} external={/^(?:https?:)?\/\//i.test(address)} rel="noopener noreferrer nofollow">
          {label}
        </Link>
      ) : (
        <React.Fragment key={key}>{label}</React.Fragment>
      );
      nodes.push(
        found.picture && isSafe(address) ? <Picture key={key} src={address} alt={found.label} link={link} /> : link,
      );
    } else if (strong) nodes.push(<strong key={key}>{drawInline(strong)}</strong>);
    else if (em) nodes.push(<em key={key}>{drawInline(em)}</em>);
    else if (found.gone) nodes.push(<s key={key}>{drawInline(found.gone)}</s>);
    else if (found.br) nodes.push(<br key={key} />);
  }
  if (at < text.length) nodes.push(text.slice(at));
  return nodes;
}

const CiteContext = React.createContext<AnswerTextProps["cite"]>(undefined);
const PageContext = React.createContext(false);
const LabelsContext = React.createContext<AnswerTextProps["labels"]>(undefined);

function Numbers({ text }: { text: string }) {
  const cite = React.use(CiteContext);
  return cite ? cite((text.match(/\d+/g) ?? []).map(Number)) : text;
}

function Picture({ src, alt, link }: { src: string; alt: string; link: React.ReactNode }) {
  return React.use(PageContext) ? <img src={src} alt={alt} /> : link;
}

function Heading({ level, children }: { level: number; children: React.ReactNode }) {
  const page = React.use(PageContext);
  const Tag = `h${page ? Math.min(level, 4) : level < 3 ? 3 : 4}` as "h1" | "h2" | "h3" | "h4";
  return <Tag>{children}</Tag>;
}

/** Parts that are complete are drawn once and stay as they are while the rest arrives. */
const Block = React.memo(function Block({ source, tight }: { source: string; tight: boolean }) {
  const labels = React.use(LabelsContext);
  const said = useTexts(words, labels);
  const lines = source.split("\n");
  const [first] = lines;
  const code = fence.exec(first);
  if (code) {
    const closed = lines.length > 1 && closesFence(lines[lines.length - 1], code[1]);
    return (
      <CodeBlock
        code={lines.slice(1, closed ? -1 : undefined).join("\n")}
        language={code[2] || undefined}
        aria-label={code[2] ? fill(said.codeIn, { language: code[2] }) : said.code}
        labels={labels}
      />
    );
  }
  const title = heading.exec(first);
  if (title) return <Heading level={title[1].length}>{drawInline(title[2])}</Heading>;
  if (rule.test(first)) return <hr />;
  if (quote.test(first))
    return <blockquote>{drawBlocks(lines.map((line) => line.replace(quote, "")).join("\n"))}</blockquote>;
  if (item.test(first)) return <List lines={lines} />;
  if (isTable(first, lines[1])) return <Grid lines={lines} />;
  const text = drawInline(lines.map((line) => line.trimStart()).join("\n"));
  return tight ? text : <p>{text}</p>;
});

const drawBlocks = (text: string, tight = false) =>
  splitBlocks(text).map((source, index) => <Block key={index} source={source} tight={tight} />);

function List({ lines }: { lines: string[] }) {
  const text = useTexts(words, React.use(LabelsContext));
  const [, indent, mark] = item.exec(lines[0])!;
  const entries: string[][] = [];
  let width = 0;
  for (const line of lines) {
    const found = item.exec(line);
    if (found && found[1].length < indent.length + 2) {
      width = found[0].length;
      entries.push([line.slice(width)]);
    } else entries.at(-1)!.push(line.slice(Math.min(indentOf(line), width)));
  }
  const loose = lines.some((line, index) => isBlank(line) && index < lines.length - 1);
  const checks = entries.map(([first]) => /^\[([ xX])\]\s+/.exec(first));
  if (checks.some(Boolean)) {
    return (
      <ul className="grid gap-[0.375em]">
        {entries.map(([first, ...rest], index) => {
          const checked = checks[index]?.[1] !== " ";
          return (
            <li key={index} className="flex gap-2.5">
              <span className="flex h-lh shrink-0 items-center">
                <span
                  className={cn(
                    "grid size-4.5 place-items-center rounded-[5px] border",
                    checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card",
                  )}
                >
                  {checked && <Check aria-hidden weight="bold" className="size-3" />}
                  <span className="sr-only">{checked ? text.done : text.open}</span>
                </span>
              </span>
              <div className="min-w-0">
                {drawBlocks([first.slice(checks[index]?.[0].length), ...rest].join("\n"), true)}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }
  const Tag = /\d/.test(mark) ? "ol" : "ul";
  const start = Tag === "ol" ? parseInt(mark) : undefined;
  return (
    <Tag start={start === 1 ? undefined : start}>
      {entries.map((entry, index) => (
        <li key={index}>{drawBlocks(entry.join("\n"), !loose)}</li>
      ))}
    </Tag>
  );
}

function Grid({ lines: [top, line, ...rest] }: { lines: string[] }) {
  const text = useTexts(words, React.use(LabelsContext));
  const head = cellsOf(top);
  const rows = rest.map(cellsOf);
  const styles = cellsOf(line).map((cell, column) =>
    cn(
      !cell.endsWith(":") ? "text-start" : cell.startsWith(":") ? "text-center" : "text-end",
      // Columns of short values stay on one line and leave the room to the others.
      rows.some((row) => (row[column] ?? "").length > 14) && "min-w-28 whitespace-normal",
    ),
  );
  return (
    <Table framed aria-label={fill(text.table, { columns: head.join(", ") })} className="leading-normal">
      <TableHeader>
        <TableRow>
          {head.map((cell, column) => (
            <TableHead key={column} className={styles[column]}>
              {drawInline(cell)}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={index}>
            {head.map((_, column) => (
              <TableCell key={column} className={cn("h-auto py-2.5 align-baseline", styles[column])}>
                {drawInline(row[column] ?? "")}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export type AnswerTextProps = Omit<ProseProps, "children"> & {
  /** Markdown with headings, lists, tables, quotes, links and fenced code. HTML in it is shown as text. */
  text: string;
  /** The text is still being written. Marks that are not complete yet stay hidden. */
  writing?: boolean;
  /** Draws numbers in square brackets, such as `[2]`, as marks that lead to the sources. */
  cite?: (numbers: number[]) => React.ReactNode;
  /**
   * The text is a page by an author you trust. Headings keep their level and pictures are shown.
   * Otherwise pictures become links, so that a text cannot make the browser call an address by itself.
   */
  page?: boolean;
  /** Replaces the texts beside the answer, with those of `CodeBlock` among them. */
  labels?: Partial<typeof words> & CodeBlockProps["labels"];
};

/** Draws a written answer with React elements only, so that its text cannot bring HTML or scripts into the page. */
export function AnswerText({ text, writing = false, cite, page = false, labels, ...props }: AnswerTextProps) {
  const blocks = React.useMemo(() => {
    const parts = splitBlocks(text.replace(/\r\n?/g, "\n").replaceAll("\t", "    "));
    const last = parts.pop();
    if (last === undefined) return parts;
    const end = writing ? closeBlock(last) : last;
    return [...parts, writing && !fence.test(end) ? closeMarks(end) : end];
  }, [text, writing]);
  return (
    <CiteContext value={cite}>
      <PageContext value={page}>
        <LabelsContext value={labels}>
          <Prose {...props}>
            {blocks.map((source, index) => source && <Block key={index} source={source} tight={false} />)}
          </Prose>
        </LabelsContext>
      </PageContext>
    </CiteContext>
  );
}
