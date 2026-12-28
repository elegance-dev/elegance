"use client";

import * as React from "react";
import {
  ArrowClockwise,
  DownloadSimple,
  File as FileIcon,
  FileArchive,
  FileAudio,
  FileCode,
  FileCsv,
  FileDoc,
  FileImage,
  FilePdf,
  FilePpt,
  FileText,
  FileVideo,
  FileXls,
  WarningCircle,
  X,
  type Icon,
} from "@phosphor-icons/react";
import { formatBytes } from "@/components/elegance/file-upload";
import { IconButton } from "@/components/elegance/icon-button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  type ItemGroupProps,
} from "@/components/elegance/item";
import { Progress } from "@/components/elegance/progress";
import { Tooltip } from "@/components/elegance/tooltip";
import { useTexts } from "@/components/elegance/translation";
import { Truncate } from "@/components/elegance/truncate";
import { cn } from "@/lib/utils";

const icons: [Icon, string][] = [
  [FilePdf, "pdf"],
  [FileDoc, "doc docx odt rtf pages"],
  [FileXls, "xls xlsx ods numbers"],
  [FileCsv, "csv tsv"],
  [FilePpt, "ppt pptx odp key"],
  [FileArchive, "zip rar 7z tar gz"],
  [FileImage, "png jpg jpeg gif webp avif heic svg tif tiff"],
  [FileAudio, "mp3 wav m4a ogg flac aac"],
  [FileVideo, "mp4 mov webm avi mkv"],
  [FileCode, "html css js ts tsx json xml yml yaml sql py"],
  [FileText, "txt md log"],
];
const families: Record<string, Icon> = { image: FileImage, audio: FileAudio, video: FileVideo, text: FileText };

/**
 * The icon and the short name of a file type, from the ending of the name or else from its MIME type. A name without
 * an ending is called `unknown`.
 */
export function fileKind(name: string, type = "", unknown = "File"): { icon: Icon; label: string } {
  const ending = /\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toLowerCase();
  const icon = icons.find(([, endings]) => ending && endings.split(" ").includes(ending))?.[0];
  return { icon: icon ?? families[type.split("/")[0]] ?? FileIcon, label: ending?.toUpperCase() ?? unknown };
}

const LayoutContext = React.createContext<"rows" | "tiles" | null>(null);

export type AttachmentGroupProps = ItemGroupProps & {
  /** `rows` are joined in one outline. `tiles` stand beside each other and suit pictures. */
  layout?: "rows" | "tiles";
};

export function AttachmentGroup({ layout = "rows", className, ...props }: AttachmentGroupProps) {
  return (
    <LayoutContext value={layout}>
      {layout === "rows" ? (
        <ItemGroup className={className} {...props} />
      ) : (
        <div
          role="list"
          className={cn("grid w-full min-w-0 grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3", className)}
          {...props}
        />
      )}
    </LayoutContext>
  );
}

const words = {
  file: "File",
  uploading: "Uploading",
  part: "{done} of {total}",
  failed: "The upload stopped",
  retry: "Retry {name}",
  remove: "Remove {name}",
  stop: "Stop {name}",
  download: "Download {name}",
};

export type AttachmentProps = Omit<React.ComponentProps<"div">, "children"> & {
  name: string;
  /** In bytes. */
  size?: number;
  /** MIME type. It helps when the name has no ending. */
  type?: string;
  /** Address of a small picture of the file. */
  preview?: string;
  status?: "ready" | "uploading" | "failed";
  /** From 0 to 1. Leave it out until the first report. */
  progress?: number;
  /** Says why it failed. */
  error?: React.ReactNode;
  /** Takes the place of the type and size. */
  detail?: React.ReactNode;
  /** Makes the whole attachment a link to the file. */
  href?: string;
  /** Makes the whole attachment a button, such as for a preview in the page. */
  onOpen?: () => void;
  /** Address to save the file from. */
  downloadHref?: string;
  onRetry?: () => void;
  onRemove?: () => void;
  /** More buttons at the end of a row, such as a menu. */
  actions?: React.ReactNode;
  labels?: Partial<typeof words>;
  locale?: string;
};

/** One file. It stands alone as a framed row, or takes the layout of the `AttachmentGroup` around it. */
export function Attachment({
  name,
  size,
  type,
  preview,
  status = "ready",
  progress,
  error,
  detail,
  href,
  onOpen,
  downloadHref,
  onRetry,
  onRemove,
  actions,
  labels,
  locale = "en-US",
  className,
  ...props
}: AttachmentProps) {
  const layout = React.use(LayoutContext);
  const text = useTexts(words, labels);
  const say = (key: keyof typeof words) => text[key].replace("{name}", name);
  const { icon: Kind, label: kind } = fileKind(name, type, text.file);
  const uploading = status === "uploading";
  const failed = status === "failed";
  const bytes = size === undefined ? "" : formatBytes(size, locale);
  const counted = uploading && progress !== undefined;

  const ending = /\.[a-z0-9]{1,5}$/i.exec(name)?.[0].length ?? 0;
  const link = href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" />
  ) : onOpen ? (
    <button type="button" onClick={onOpen} />
  ) : undefined;
  const opens = link && status === "ready" ? link : undefined;
  const title = (
    <Truncate keepEnd={ending} focusable={!opens}>
      {name}
    </Truncate>
  );

  const note = failed ? (
    <span className="flex gap-1.5 text-destructive">
      <WarningCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 text-pretty">{error ?? text.failed}</span>
    </span>
  ) : counted && size !== undefined ? (
    text.part.replace("{done}", formatBytes(size * progress, locale)).replace("{total}", bytes)
  ) : uploading ? (
    text.uploading
  ) : (
    (detail ?? [kind, bytes].filter(Boolean).join(", "))
  );
  const line = uploading && (
    <Progress variant="edge" value={counted ? progress : null} max={1} aria-label={`${text.uploading} ${name}`} />
  );
  /** The focused button leaves with its file, so the keyboard goes to the file that takes its place. */
  const remove = (event: React.MouseEvent<HTMLElement>) => {
    const item = event.currentTarget.closest("[role=listitem]");
    const group = item?.parentElement;
    const index = item && group ? [...group.children].indexOf(item) : 0;
    onRemove?.();
    requestAnimationFrame(() => {
      if (!group || document.activeElement !== document.body) return;
      group.children[Math.min(index, group.children.length - 1)]?.querySelector<HTMLElement>("a, button")?.focus();
    });
  };
  const controls = [
    failed && onRetry && { key: "retry", label: say("retry"), icon: <ArrowClockwise />, onClick: () => onRetry() },
    status === "ready" &&
      downloadHref && { key: "download", label: say("download"), icon: <DownloadSimple />, href: downloadHref },
    onRemove && {
      key: "remove",
      label: say(uploading ? "stop" : "remove"),
      icon: <X weight="bold" />,
      onClick: remove,
    },
  ].filter((control) => !!control);

  if (layout === "tiles") {
    return (
      <div
        role="listitem"
        className={cn(
          "group/tile relative isolate flex min-w-0 flex-col frame rounded-xl border border-border bg-card",
          className,
        )}
        {...props}
      >
        <div className="relative grid aspect-4/3 place-items-center overflow-clip rounded-t-[calc(var(--radius)+3px)] bg-muted text-muted-foreground">
          {preview ? (
            <img
              src={preview}
              alt=""
              loading="lazy"
              className={cn("absolute size-full object-cover", !opens && status !== "ready" && "opacity-55")}
            />
          ) : (
            <Kind className="size-8" />
          )}
          {opens && (
            <span className="absolute inset-0 transition-colors duration-140 group-has-[[data-item-link]:hover]/tile:bg-foreground/8" />
          )}
        </div>
        {line || <div className="border-t border-border" />}
        <div className={cn("min-w-0 px-3", uploading ? "pt-[calc(0.5rem-2px)] pb-2.5" : "pt-2 pb-2.5")}>
          <ItemTitle
            render={opens}
            className={cn("text-sm", opens && "after:rounded-xl after:content-[''] after:-inset-(--dot)")}
          >
            {title}
          </ItemTitle>
          <div className="text-[0.8125rem] text-muted-foreground tabular-nums">{note}</div>
        </div>
        {controls.length > 0 && (
          <div className="absolute end-0 top-0 z-1 flex rounded-se-[calc(var(--radius)+3px)] rounded-es-lg border-s border-b border-border bg-card">
            {controls.map(({ key, ...control }) => (
              <Tooltip key={key} content={control.label}>
                <TileControl {...control} />
              </Tooltip>
            ))}
          </div>
        )}
      </div>
    );
  }

  const row = (
    <Item>
      <ItemMedia className="h-auto! w-10 justify-center self-center!">
        {preview ? <img src={preview} alt="" loading="lazy" className="size-10!" /> : <Kind className="size-6.5!" />}
      </ItemMedia>
      <ItemContent>
        <ItemTitle render={opens}>{title}</ItemTitle>
        <ItemDescription className="tabular-nums">{note}</ItemDescription>
      </ItemContent>
      {(controls.length > 0 || actions) && (
        <ItemActions className="-me-2 gap-0.5">
          {controls.map(({ key, label, icon, href: address, onClick }) => (
            <IconButton
              key={key}
              label={label}
              size="sm"
              onClick={onClick}
              className="[&_svg]:size-4"
              {...(address && { nativeButton: false, render: <a href={address} download={name} /> })}
            >
              {icon}
            </IconButton>
          ))}
          {actions}
        </ItemActions>
      )}
      {line && (
        <span className="pointer-events-none absolute -inset-(--dot) flex items-end overflow-clip rounded-t-[calc(var(--item-t)+1px)] rounded-b-[calc(var(--item-b)+1px)]">
          {line}
        </span>
      )}
    </Item>
  );
  return layout ? (
    row
  ) : (
    <ItemGroup role="group" aria-label={name} className={className} {...props}>
      {row}
    </ItemGroup>
  );
}

type TileControlProps = Omit<React.ComponentProps<"button">, "onClick"> & {
  label: string;
  icon: React.ReactNode;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
};

/** Sits in the corner of a tile and shares its outline. */
function TileControl({ label, icon, href, onClick, className, ref, ...props }: TileControlProps) {
  const shared = {
    "aria-label": label,
    className: cn(
      "focus-seam relative grid size-8 cursor-pointer place-items-center border-border transition-[background-color] duration-140 not-first:border-s after:absolute hover:bg-accent active:bg-accent-press [&>svg]:size-4",
      "first:rounded-es-[calc(var(--radius)-1px)] first:after:rounded-es-lg last:rounded-se-[calc(var(--radius)+3px)] last:after:rounded-se-xl",
      className,
    ),
  };
  return href ? (
    <a
      {...(props as React.ComponentProps<"a">)}
      {...shared}
      ref={ref as React.Ref<HTMLAnchorElement>}
      href={href}
      download
    >
      {icon}
    </a>
  ) : (
    <button type="button" {...props} {...shared} ref={ref} onClick={onClick}>
      {icon}
    </button>
  );
}
