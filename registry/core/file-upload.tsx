"use client";

import * as React from "react";
import { Progress } from "@base-ui/react/progress";
import {
  ArrowClockwise,
  CheckCircle,
  File as FileIcon,
  Trash,
  UploadSimple,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { IconButton } from "@/components/elegance/icon-button";
import { newId } from "@/components/elegance/new-id";
import { Spinner } from "@/components/elegance/spinner";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type UploadFile = {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  /** Missing for files that were already there when the page loaded. */
  file?: File;
  /** `ready` files wait for the form. `refused` files break a limit and are never sent. */
  status: "ready" | "uploading" | "done" | "failed" | "refused";
  /** From 0 to 1. Missing until the first progress report. */
  progress?: number;
  error?: string;
};

export type FileUploadProps = Omit<React.ComponentProps<"div">, "defaultValue"> & {
  value?: UploadFile[];
  defaultValue?: UploadFile[];
  onValueChange?: (files: UploadFile[]) => void;
  /** Sends one file. Throw an error with a short message when it fails. Without it, files stay `ready`. */
  upload?: (file: File, options: { signal: AbortSignal; onProgress: (part: number) => void }) => Promise<void>;
  /** Extensions and types as in the `accept` attribute, such as `.pdf,image/*`. */
  accept?: string;
  /** In bytes, for each file. */
  maxSize?: number;
  maxFiles?: number;
  /** Replaces the sentence about the limits. */
  hint?: React.ReactNode;
  /** The word for what is added, in singular and plural. */
  noun?: [one: string, many: string];
  disabled?: boolean;
  /** Replaces the texts. */
  labels?: Partial<typeof words>;
  locale?: string;
};

const words = {
  drop: "Drop {noun} here or",
  dropOne: "Drop a {noun} here or",
  choose: "choose them",
  chooseOne: "choose one",
  release: "Drop to add",
  added: "{count} {noun} added",
  removed: "{name} removed",
  uploaded: "{name} uploaded",
  failed: "{name} failed. {reason}",
  stopped: "The upload stopped.",
  wrongType: "This type of file is not accepted.",
  tooLarge: "Larger than {size}.",
  tooMany: "More than {count} {noun}.",
  uploading: "Uploading {name}",
  progress: "{done} of {size}",
  retry: "Retry {name}",
  stop: "Stop {name}",
  remove: "Remove {name}",
  images: "images",
  videos: "videos",
  audio: "audio",
  upTo: "up to {size}",
  upToEach: "up to {size} each",
  atMost: "{count} at most",
};

const fileNoun: [one: string, many: string] = ["file", "files"];

export function FileUpload({
  value,
  defaultValue = [],
  onValueChange,
  upload,
  accept,
  maxSize,
  maxFiles = Infinity,
  hint: ownHint,
  noun: ownNoun,
  disabled = false,
  labels,
  locale = "en-US",
  className,
  ...props
}: FileUploadProps) {
  const text = useTexts(words, labels);
  const noun = useTexts(fileNoun, ownNoun);
  const hint = ownHint === undefined ? describeLimits(text, locale, accept, maxSize, maxFiles) : ownHint;
  const [own, setOwn] = React.useState(defaultValue);
  const files = value ?? own;
  const latest = React.useRef(files);
  const running = React.useRef(new Map<string, AbortController>());
  const picker = React.useRef<HTMLInputElement>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const hintId = React.useId();
  const [over, setOver] = React.useState(false);
  const [news, setNews] = React.useState("");

  React.useEffect(() => {
    latest.current = files;
    // A file that was taken out from outside is not sent any further.
    running.current.forEach((job, id) => {
      if (!files.some((item) => item.id === id)) job.abort();
    });
  }, [files]);
  React.useEffect(() => {
    const jobs = running.current;
    return () => jobs.forEach((job) => job.abort());
  }, []);

  const save = (next: UploadFile[]) => {
    latest.current = next;
    setOwn(next);
    onValueChange?.(next);
  };
  const patch = (id: string, change: Partial<UploadFile>) =>
    save(latest.current.map((item) => (item.id === id ? { ...item, ...change } : item)));

  /** The focused button can disappear when a file is added or removed. */
  const keepFocus = () =>
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;
      root.current?.querySelector<HTMLElement>("[data-pick], [data-remove]")?.focus();
    });

  const send = async (item: UploadFile) => {
    if (!upload || !item.file) return;
    const job = new AbortController();
    running.current.set(item.id, job);
    patch(item.id, { status: "uploading", progress: undefined, error: undefined });
    try {
      await upload(item.file, {
        signal: job.signal,
        onProgress: (part) => !job.signal.aborted && patch(item.id, { progress: Math.min(1, part) }),
      });
      if (job.signal.aborted) return;
      patch(item.id, { status: "done", progress: 1 });
      setNews(fill(text.uploaded, { name: item.name }));
    } catch (error) {
      if (job.signal.aborted) return;
      const reason = error instanceof Error && error.message ? error.message : text.stopped;
      patch(item.id, { status: "failed", error: reason });
      setNews(fill(text.failed, { name: item.name, reason }));
    } finally {
      running.current.delete(item.id);
    }
  };

  const accepted = files.filter((item) => item.status !== "refused").length;
  const full = accepted >= maxFiles;

  const add = (list: Iterable<File>) => {
    let room = maxFiles - accepted;
    const added = [...list].map((file): UploadFile => {
      const error = !matches(file, accept)
        ? text.wrongType
        : maxSize && file.size > maxSize
          ? fill(text.tooLarge, { size: formatBytes(maxSize, locale) })
          : room <= 0
            ? fill(text.tooMany, { count: maxFiles, noun: maxFiles === 1 ? noun[0] : noun[1] })
            : undefined;
      if (!error) room -= 1;
      return { id: newId(), name: file.name, size: file.size, file, status: error ? "refused" : "ready", error };
    });
    if (!added.length) return;
    save([...latest.current, ...added]);
    setNews(fill(text.added, { count: added.length, noun: added.length === 1 ? noun[0] : noun[1] }));
    added.filter((item) => item.status === "ready").forEach(send);
    keepFocus();
  };

  const pick = (event: React.ChangeEvent<HTMLInputElement>) => {
    add(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
  };

  const remove = (item: UploadFile) => {
    running.current.get(item.id)?.abort();
    save(latest.current.filter((other) => other.id !== item.id));
    setNews(fill(text.removed, { name: item.name }));
    keepFocus();
  };

  return (
    <div
      ref={root}
      role="group"
      aria-disabled={disabled || undefined}
      className={cn(
        "min-w-0 overflow-clip rounded-lg border border-input bg-card aria-disabled:opacity-45 aria-invalid:border-destructive",
        className,
      )}
      onDragOver={(event) => {
        if (disabled || full || !event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        if (!over) return;
        event.preventDefault();
        setOver(false);
        add(event.dataTransfer.files);
      }}
      {...props}
    >
      {!full && (
        <div
          data-over={over || undefined}
          className="grid justify-items-center gap-1 px-4 py-5 text-center transition-colors duration-140 data-over:bg-accent"
        >
          <UploadSimple aria-hidden className="mb-1 size-5 text-muted-foreground" />
          <p>
            {over ? (
              text.release
            ) : (
              <>
                {maxFiles === 1 ? fill(text.dropOne, { noun: noun[0] }) : fill(text.drop, { noun: noun[1] })}{" "}
                <button
                  type="button"
                  data-pick
                  disabled={disabled}
                  aria-describedby={hint ? hintId : undefined}
                  onClick={() => picker.current?.click()}
                  className="focus-ring cursor-pointer rounded-sm font-semibold text-link link-line hover:text-foreground disabled:cursor-not-allowed"
                >
                  {maxFiles === 1 ? text.chooseOne : text.choose}
                </button>
              </>
            )}
          </p>
          {hint && (
            <p id={hintId} className="text-sm text-balance text-muted-foreground">
              {hint}
            </p>
          )}
          <input ref={picker} type="file" hidden accept={accept} multiple={maxFiles > 1} onChange={pick} />
        </div>
      )}
      {files.length > 0 && (
        <ul className={cn("divide-y divide-divider", !full && "border-t border-divider")}>
          {files.map((item) => (
            <FileRow
              key={item.id}
              item={item}
              text={text}
              locale={locale}
              disabled={disabled}
              onRetry={() => void send(item)}
              onRemove={() => remove(item)}
            />
          ))}
        </ul>
      )}
      <span role="status" className="sr-only">
        {news}
      </span>
    </div>
  );
}

type FileRowProps = {
  item: UploadFile;
  text: typeof words;
  locale: string;
  disabled: boolean;
  onRetry: () => void;
  onRemove: () => void;
};

function FileRow({ item, text, locale, disabled, onRetry, onRemove }: FileRowProps) {
  const { name, size, status, progress, error } = item;
  const whole = formatBytes(size, locale);
  const uploading = status === "uploading";
  const counted = uploading && progress !== undefined;
  const dot = name.lastIndexOf(".") > 0 ? name.lastIndexOf(".") : name.length;
  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-2.5 py-2 ps-4 pe-1.5">
      {uploading && !counted ? (
        <Spinner className="size-4.5 text-muted-foreground" />
      ) : (
        <FileIcon aria-hidden className="size-5 text-muted-foreground" />
      )}
      <div className="min-w-0">
        <p className="flex font-medium">
          <span className="truncate">{name.slice(0, dot)}</span>
          <span className="shrink-0">{name.slice(dot)}</span>
        </p>
        {counted && (
          <Progress.Root value={progress * 100} aria-label={fill(text.uploading, { name })} className="my-1.5">
            <Progress.Track className="h-1 overflow-hidden rounded-full bg-divider">
              <Progress.Indicator className="rounded-full bg-primary transition-[width] duration-180 ease-out motion-reduce:transition-none" />
            </Progress.Track>
          </Progress.Root>
        )}
        <p className="flex items-center gap-1.5 text-sm text-pretty text-muted-foreground tabular-nums">
          {status === "done" && <CheckCircle weight="fill" aria-hidden className="size-4 shrink-0 text-success" />}
          {error ? (
            <span className="flex gap-1.5 text-destructive">
              <WarningCircle aria-hidden className="mt-0.5 size-4 shrink-0" /> {error}
            </span>
          ) : counted ? (
            fill(text.progress, { done: formatBytes(size * progress, locale), size: whole })
          ) : uploading ? (
            fill(text.uploading, { name: whole })
          ) : (
            whole
          )}
        </p>
      </div>
      <div className="flex">
        {status === "failed" && (
          <IconButton size="sm" label={fill(text.retry, { name })} disabled={disabled} onClick={onRetry}>
            <ArrowClockwise className="size-4.5" />
          </IconButton>
        )}
        <IconButton
          size="sm"
          data-remove
          label={fill(uploading ? text.stop : text.remove, { name })}
          disabled={disabled}
          onClick={onRemove}
        >
          {uploading ? <X weight="bold" className="size-4" /> : <Trash className="size-4.5" />}
        </IconButton>
      </div>
    </li>
  );
}

const units = ["byte", "kilobyte", "megabyte", "gigabyte"];

/** 1,000 bytes make a kilobyte, as in most file managers. */
export function formatBytes(bytes: number, locale = "en-US") {
  const power = bytes < 1 ? 0 : Math.min(units.length - 1, Math.floor(Math.log10(bytes) / 3));
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[power],
    unitDisplay: power ? "short" : "long",
    maximumFractionDigits: power > 1 ? 1 : 0,
  }).format(bytes / 1000 ** power);
}

const families: Record<string, "images" | "videos" | "audio"> = {
  "image/*": "images",
  "video/*": "videos",
  "audio/*": "audio",
};

const parts = (accept: string) => accept.split(",").map((part) => part.trim().toLowerCase());

function matches(file: File, accept?: string) {
  if (!accept) return true;
  return parts(accept).some((part) =>
    part.startsWith(".")
      ? file.name.toLowerCase().endsWith(part)
      : part.endsWith("/*")
        ? file.type.startsWith(part.slice(0, -1))
        : file.type === part,
  );
}

function describeLimits(text: typeof words, locale: string, accept?: string, maxSize?: number, maxFiles = Infinity) {
  const types = accept
    ? new Intl.ListFormat(locale, { type: "disjunction" }).format(
        parts(accept).map((part) =>
          families[part] ? text[families[part]] : part.replace(/^\.|^.*\//, "").toUpperCase(),
        ),
      )
    : "";
  const size = maxSize ? fill(maxFiles > 1 ? text.upToEach : text.upTo, { size: formatBytes(maxSize, locale) }) : "";
  const count = maxFiles > 1 && maxFiles < Infinity ? fill(text.atMost, { count: maxFiles }) : "";
  const line = [types, size, count].filter(Boolean).join(", ");
  return line && `${line[0].toUpperCase()}${line.slice(1)}`;
}
