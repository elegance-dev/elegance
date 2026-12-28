"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CaretRight, DotsThree } from "@phosphor-icons/react";
import { IconButton } from "@/components/elegance/icon-button";
import { Menu, MenuContent, MenuLinkItem, MenuTrigger } from "@/components/elegance/menu";
import { fullAddress, StructuredData, wordsOf } from "@/components/elegance/structured-data";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

/** Every level draws itself for the place it is in: a link in the path, the current page, or a row in the menu. */
const PlaceContext = React.createContext<"path" | "current" | "menu">("path");

export type BreadcrumbProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** `BreadcrumbItem` elements, from the top level to the current page. */
  children: React.ReactNode;
  /** With more levels than this, the ones in the middle move into a menu. */
  maxItems?: number;
  /** Names the button that opens the menu. */
  moreLabel?: string;
  /** The full address of this page. With it, search engines receive the path too. */
  url?: string;
};

type Place = { href?: string; to?: string; render?: React.ReactNode; children?: React.ReactNode };

const propsOf = (node: React.ReactNode) => (React.isValidElement<Place>(node) ? node.props : {});

/** The levels in the words of schema.org. A router link has its address in `render`. */
const describe = (levels: React.ReactNode[], url: string) => ({
  "@type": "BreadcrumbList",
  itemListElement: levels.map((level, index) => {
    const { href, render, children } = propsOf(level);
    const link = propsOf(render);
    return {
      "@type": "ListItem",
      position: index + 1,
      name: wordsOf(children ?? link.children),
      item: index === levels.length - 1 ? url : fullAddress(href ?? link.href ?? link.to, url),
    };
  }),
});

/** In a narrow container only the current page and the level above it stay, and the menu holds the rest. */
export function Breadcrumb({
  children,
  maxItems = 4,
  moreLabel: ownMoreLabel,
  url,
  className,
  ...props
}: BreadcrumbProps) {
  const name = useText("Breadcrumb");
  const moreLabel = useText("More levels", ownMoreLabel);
  const levels = React.Children.toArray(children);
  const list = React.useRef<HTMLOListElement>(null);
  const [folded, setFolded] = React.useState<number[]>([]);
  const last = levels.length - 1;
  const crowded = levels.length > maxItems;
  const inMiddle = (index: number) => crowded && index > 0 && index < levels.length - Math.max(1, maxItems - 2);

  // The menu lists the levels that the current width leaves out.
  const findFolded = (open: boolean) => {
    if (!open || !list.current) return;
    const shown = [...list.current.querySelectorAll<HTMLElement>("[data-level]")]
      .filter((node) => node.offsetWidth > 0)
      .map((node) => Number(node.dataset.level));
    setFolded(levels.map((_, index) => index).filter((index) => !shown.includes(index)));
  };

  return (
    <nav aria-label={name} className={cn("@container w-full min-w-0", className)} {...props}>
      <ol ref={list} className="-mx-1 flex items-center gap-1">
        {levels.map((level, index) => (
          <React.Fragment key={index}>
            {index === 1 && levels.length > 2 && (
              <li className={cn("flex shrink-0 items-center gap-1", !crowded && "@md:hidden")}>
                <Menu onOpenChange={findFolded}>
                  <MenuTrigger
                    render={
                      <IconButton label={moreLabel} size="sm" className="text-muted-foreground">
                        <DotsThree weight="bold" className="size-4.5" />
                      </IconButton>
                    }
                  />
                  <MenuContent>
                    <PlaceContext value="menu">{folded.map((entry) => levels[entry])}</PlaceContext>
                  </MenuContent>
                </Menu>
                <Divider />
              </li>
            )}
            <li
              data-level={index}
              className={cn(
                "flex min-w-0 items-center gap-1",
                index === last ? "shrink" : "shrink-3",
                index < last - 1 && "@max-md:hidden",
                inMiddle(index) && "hidden",
              )}
            >
              <PlaceContext value={index === last ? "current" : "path"}>{level}</PlaceContext>
              {index < last && <Divider />}
            </li>
          </React.Fragment>
        ))}
      </ol>
      {url && <StructuredData data={describe(levels, url)} />}
    </nav>
  );
}

function Divider() {
  return <CaretRight weight="bold" className="size-3 shrink-0 text-mark rtl:rotate-180" />;
}

export type BreadcrumbItemProps = useRender.ComponentProps<"a">;

/** One level. Give it an `href`, or a router link through `render`. The last one is the current page and is not a link. */
export function BreadcrumbItem({ render, className, ...props }: BreadcrumbItemProps) {
  const place = React.use(PlaceContext);
  const link = useRender({
    defaultTagName: "a",
    render,
    enabled: place === "path",
    props: mergeProps<"a">(
      {
        className: cn(
          "focus-ring min-w-0 truncate rounded-sm px-1 py-1.5 text-muted-foreground hover:text-foreground focus-visible:outline-offset-0",
          className,
        ),
      },
      props,
    ),
  });
  if (place === "menu") return <MenuLinkItem closeOnClick render={render} className={className} {...props} />;
  if (place === "current")
    return (
      <span aria-current="page" className={cn("min-w-0 truncate px-1 py-1.5 font-semibold", className)}>
        {props.children}
      </span>
    );
  return link;
}
