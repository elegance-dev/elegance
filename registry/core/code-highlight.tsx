import { cn } from "@/lib/utils";

/** The text color of every kind of piece. */
export const codeColors = {
  comment: "text-muted-foreground",
  punctuation: "text-muted-foreground",
  keyword: "text-code-keyword",
  constant: "text-code-constant",
  string: "text-code-string",
  function: "text-code-function",
};

export type CodeKind = keyof typeof codeColors;

/** A piece of one line. Without a kind it keeps the color of the text. */
export type CodeToken = { text: string; kind?: CodeKind; className?: string };

type Rule = [kind: CodeKind, pattern: string];

// The patterns are joined into one expression, so their own groups must not capture.
const quoted = String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`;
const slashComment = String.raw`\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`;
const hashComment = String.raw`(?<![\w$&])#[^\n]*`;
const number = String.raw`\b(?:0x[\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)[a-zA-Z%]*`;
const call = String.raw`\b[A-Za-z_$][\w$]*!?(?=\()`;
const words = (list: string) => String.raw`(?<![\w$.-])(?:${list.trim().replace(/\s+/g, "|")})(?![\w$-])`;

const literals = "true false null undefined nil None True False NULL self this super NaN Infinity";

/** Languages with brackets, quotes and one kind of comment. */
const family = (keywords: string, comment = slashComment, extra: Rule[] = []): Rule[] => [
  ["comment", comment],
  ...extra,
  ["string", quoted],
  ["keyword", words(keywords)],
  ["constant", `${words(literals)}|${number}`],
  ["function", call],
  ["punctuation", String.raw`[{}()[\];,]`],
];

const script = family(
  `abstract as async await break case catch class const continue debugger declare default delete do else enum export
   extends finally for from function get if implements import in infer instanceof interface keyof let namespace new of
   private protected public readonly return satisfies set static switch throw try type typeof var void while with yield`,
  slashComment,
  [
    ["string", "`(?:\\\\[\\s\\S]|[^`\\\\])*`"],
    ["string", String.raw`(?<=(?:^|[=(,:;!&|?{}[\n])[ \t]*)\/(?![*/ ])(?:\\.|\[[^\]\n]*\]|[^/\\\n])+\/[a-z]*`],
    ["keyword", String.raw`(?<=(?<![\w)\]])<\/?)[A-Za-z][\w.:-]*`],
    ["constant", String.raw`(?<=\s)[A-Za-z][\w-]*(?==["{])`],
  ],
);

const markup: Rule[] = [
  ["comment", String.raw`<!--[\s\S]*?(?:-->|$)|<![^>]*>`],
  ["keyword", String.raw`(?<=<\/?)[A-Za-z][\w.:-]*`],
  ["string", String.raw`(?<==)(?:"[^"]*"|'[^']*')`],
  ["constant", String.raw`(?<=\s)[@:\w][\w.:-]*(?==["'{])`],
  ["punctuation", String.raw`<\/?|\/?>`],
];

const styles: Rule[] = [
  ["comment", String.raw`\/\*[\s\S]*?(?:\*\/|$)`],
  ["string", quoted],
  ["keyword", String.raw`@[\w-]+|!important`],
  ["function", String.raw`[\w-]+(?=\()`],
  ["constant", String.raw`(?<=[\s{;])-{0,2}[a-zA-Z][\w-]*(?=\s*:[^{}]*[;}])`],
  ["string", String.raw`#[\da-fA-F]{3,8}\b(?=[^{}]*[;}])|(?<![\w-])-?\d*\.?\d+[a-z%]*`],
  ["punctuation", String.raw`[{}();,]`],
];

const json: Rule[] = [
  ["comment", slashComment],
  ["constant", String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`],
  ["string", String.raw`"(?:\\.|[^"\\\n])*"`],
  ["keyword", String.raw`\b(?:true|false|null)\b|-?\b\d[\d.]*(?:e[+-]?\d+)?\b`],
  ["punctuation", String.raw`[{}[\],:]`],
];

const yaml: Rule[] = [
  ["comment", String.raw`(?<=^|\s)#[^\n]*`],
  ["constant", String.raw`(?<=^[ \t]*(?:- +)*)(?:"[^"\n]*"|'[^'\n]*'|[\w./-]+(?: [\w./-]+)*)(?=:(?:\s|$))`],
  ["string", quoted],
  ["keyword", String.raw`(?<=[:\-,[] +)(?:true|false|null|yes|no|-?\d[\d.]*)(?=\s*(?:$|[,\]#]))`],
  ["punctuation", String.raw`^[ \t]*-(?= )|[[\]{},]`],
];

const shell: Rule[] = [
  ["comment", String.raw`(?<=^|\s)#[^\n]*`],
  ["string", String.raw`"(?:\\[\s\S]|[^"\\])*"|'[^']*'`],
  [
    "keyword",
    String.raw`(?<=^|[;|&]\s*|\s)(?:if|then|else|elif|fi|for|in|do|done|while|case|esac|function|export|return)(?=\s|;|$)`,
  ],
  ["constant", String.raw`\$(?:\{[^}\n]*\}|[\w@#?*!-]+)|(?<=\s)--?[A-Za-z][\w-]*`],
  ["function", String.raw`(?<=^[ \t]*(?:\$ )?|[|&;(]\s*)[A-Za-z][\w./-]*(?=\s|$)`],
];

const sql: Rule[] = [
  ["comment", String.raw`--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`],
  ["string", String.raw`'(?:''|[^'])*'`],
  [
    "keyword",
    words(
      `select from where and or not in is as on by group order having limit offset join left right inner outer full
       cross union all distinct insert into values update set delete create table view index drop alter add column
       primary key foreign references unique default constraint case when then else end with returning asc desc between
       like ilike exists begin commit rollback`,
    ),
  ],
  ["constant", String.raw`\b(?:null|true|false)\b|${number}`],
  ["function", call],
  ["punctuation", String.raw`[();,]`],
];

const markdown: Rule[] = [
  ["string", String.raw`^(?:\`\`\`|~~~)[\s\S]*?(?:^(?:\`\`\`|~~~)[ \t]*$|$(?![\s\S]))|\`[^\`\n]+\``],
  ["keyword", String.raw`^#{1,6} [^\n]*`],
  ["comment", String.raw`^>[^\n]*|^(?:[-*_] ?){3,}$`],
  ["function", String.raw`^[ \t]*(?:[-*+]|\d+[.)])(?= )(?: \[[ xX]\])?`],
  ["constant", String.raw`!?\[[^\]\n]*\]\([^)\n]*\)|https?:\/\/[^\s)]+`],
  ["punctuation", String.raw`\*{1,3}|~~|(?<!\w)_{1,2}|_{1,2}(?!\w)|\|`],
];

const grammars: Record<string, Rule[]> = {
  script,
  json,
  html: markup,
  css: styles,
  shell,
  sql,
  yaml,
  markdown,
  python: family(
    `and as assert async await break class continue def del elif else except finally for from global if import in is
     lambda match case nonlocal not or pass raise return try while with yield`,
    hashComment,
    [
      ["string", String.raw`[rbfu]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))|\b[rbfu]{1,2}(?:${quoted})`],
      ["function", String.raw`@[\w.]+`],
    ],
  ),
  go: family(
    `break case chan const continue default defer else fallthrough for func go goto if import interface map package range
     return select struct switch type var string int int64 bool byte error float64`,
    slashComment,
    [["string", "`[^`]*`"]],
  ),
  rust: family(
    `as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref
     return static struct trait type unsafe use where while str String bool usize i32 i64 u8 u32 u64 f64`,
  ),
  java: family(
    `abstract boolean break byte case catch char class const continue default do double else enum extends final finally
     float for if implements import instanceof int interface long native new package private protected public record return
     short static switch synchronized throw throws transient try var void volatile while`,
  ),
  csharp: family(
    `abstract as async await base bool break byte case catch char class const continue decimal default delegate do double
     else enum event explicit extern finally fixed float for foreach get if implicit in int interface internal is lock
     long namespace new object operator out override params private protected public readonly record ref return sealed set
     short static string struct switch throw try typeof uint using var virtual void while yield`,
  ),
  c: family(
    `auto bool break case char class const constexpr continue default delete do double else enum extern float for if
     include inline int long namespace new operator private protected public return short signed sizeof static struct
     switch template typedef typename union unsigned using virtual void volatile while`,
    slashComment,
    [["keyword", String.raw`^[ \t]*#\w+`]],
  ),
  kotlin: family(
    `as break by catch class companion constructor continue data do else enum finally for fun if import in init interface
     internal is lateinit object open override package private protected public return sealed suspend throw try typealias
     val var when where while`,
  ),
  swift: family(
    `as async await break case catch class continue default defer do else enum extension fileprivate final for func guard
     if import in init inout internal is let mutating open override private protocol public repeat return some static
     struct subscript switch throw throws try typealias var where while`,
  ),
  php: family(
    `abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty
     extends final finally fn for foreach function global if implements include instanceof interface isset match namespace
     new or print private protected public readonly require return static switch throw trait try unset use var while yield`,
    `${slashComment}|${hashComment}`,
    [["constant", String.raw`\$\w+`]],
  ),
  ruby: family(
    `alias and begin break case class def do else elsif end ensure for if in module next not or raise redo require rescue
     retry return then undef unless until when while yield attr_accessor attr_reader puts`,
    hashComment,
    [["constant", String.raw`(?<![\w:]):[a-zA-Z_]\w*|@{1,2}\w+`]],
  ),
};

const aliases: Record<string, string> = {
  js: "script",
  jsx: "script",
  ts: "script",
  tsx: "script",
  javascript: "script",
  typescript: "script",
  xml: "html",
  svg: "html",
  vue: "html",
  scss: "css",
  less: "css",
  jsonc: "json",
  yml: "yaml",
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  md: "markdown",
  mdx: "markdown",
  py: "python",
  rs: "rust",
  cs: "csharp",
  h: "c",
  cpp: "c",
  kt: "kotlin",
  rb: "ruby",
};

const compiled = new Map<string, { pattern: RegExp; kinds: CodeKind[] }>();

function grammarOf(language: string) {
  const name = aliases[language.toLowerCase()] ?? language.toLowerCase();
  const rules = Object.hasOwn(grammars, name) ? grammars[name] : undefined;
  if (!rules) return undefined;
  let grammar = compiled.get(name);
  if (!grammar) {
    const pattern = new RegExp(rules.map(([, source]) => `(${source})`).join("|"), name === "sql" ? "gim" : "gm");
    grammar = { pattern, kinds: rules.map(([kind]) => kind) };
    compiled.set(name, grammar);
  }
  return grammar;
}

/**
 * Splits code into colored pieces, one list for each line. It reads code by its look and not by its grammar, so rare
 * constructions can be colored wrong. Languages it has no rules for stay plain.
 */
export function tokenizeCode(code: string, language = "text"): CodeToken[][] {
  const text = code.replace(/\r\n?/g, "\n");
  const lines: CodeToken[][] = [[]];
  const add = (piece: string, kind?: CodeKind) =>
    piece.split("\n").forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, kind });
    });
  const grammar = grammarOf(language);
  let at = 0;
  for (const match of grammar ? text.matchAll(grammar.pattern) : []) {
    add(text.slice(at, match.index));
    add(match[0], grammar?.kinds[match.slice(1).findIndex((group) => group !== undefined)]);
    at = match.index + match[0].length;
  }
  add(text.slice(at));
  return lines;
}

/** The pieces of one line in their colors. */
export function CodeText({ tokens }: { tokens: CodeToken[] }) {
  return tokens.map(({ text, kind, className }, index) =>
    kind || className ? (
      <span key={index} className={cn(kind && codeColors[kind], className)}>
        {text}
      </span>
    ) : (
      text
    ),
  );
}
