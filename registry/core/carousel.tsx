"use client";

import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText, useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

type Place = { first: number; last: number; count: number };

type CarouselState = Place & {
  framed: boolean;
  scroller: React.RefObject<HTMLDivElement | null>;
  place: (next: Place) => void;
  goTo: (index: number) => void;
  /** Moves by as many slides as are in view, forward with 1 and back with -1. */
  move: (direction: 1 | -1) => void;
};

const words = {
  /** What screen readers call the whole and each part. */
  kind: "carousel",
  slide: "slide",
  slides: "Slides",
  previous: "Previous",
  next: "Next",
  place: "{number} of {count}",
  places: "{first} to {last} of {count}",
};

const CarouselContext = React.createContext<CarouselState | null>(null);
const SlideContext = React.createContext({ index: 0, count: 0 });

/** The slides in view and the ways to move, for controls of your own inside a `Carousel`. */
export function useCarousel() {
  const state = React.use(CarouselContext);
  if (!state) throw new Error("useCarousel needs a Carousel around it.");
  return state;
}

export type CarouselProps = React.ComponentProps<"section"> & {
  /** Names the slides together for screen readers. */
  "aria-label": string;
  /** Draws one outline around the slides, the controls and the small pictures. */
  framed?: boolean;
  /** Reports the first slide in view. */
  onIndexChange?: (index: number) => void;
};

/** Slides that move by swipe, buttons and arrow keys. Nothing moves until someone asks for it. */
export function Carousel({ framed = false, onIndexChange, className, ...props }: CarouselProps) {
  const text = useTexts(words);
  const [at, setAt] = React.useState<Place>({ first: 0, last: 0, count: 0 });
  const scroller = React.useRef<HTMLDivElement>(null);
  /** Where a running movement will end, so quick presses add up. */
  const goal = React.useRef<number | null>(null);
  const settled = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const report = React.useRef(onIndexChange);
  React.useEffect(() => {
    report.current = onIndexChange;
  });
  React.useEffect(() => {
    if (at.count) report.current?.(at.first);
  }, [at.first, at.count]);

  const goTo = (index: number) => {
    const box = scroller.current;
    const last = Math.max(0, at.count - (at.last - at.first + 1));
    const slide = box?.children[Math.min(Math.max(0, index), last)];
    if (!box || !slide) return;
    goal.current = Math.min(Math.max(0, index), last);
    clearTimeout(settled.current);
    settled.current = setTimeout(() => (goal.current = null), 700);
    const style = getComputedStyle(box);
    const inset = parseFloat(style.scrollPaddingLeft) || 0;
    const [outer, inner] = [box.getBoundingClientRect(), slide.getBoundingClientRect()];
    const left = style.direction === "rtl" ? inner.right - outer.right + inset : inner.left - outer.left - inset;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollBy({ left, behavior: still ? "auto" : "smooth" });
  };

  const state: CarouselState = {
    ...at,
    framed,
    scroller,
    place: setAt,
    goTo,
    move: (direction) => goTo((goal.current ?? at.first) + direction * (at.last - at.first + 1)),
  };
  return (
    <CarouselContext value={state}>
      <section
        aria-roledescription={text.kind}
        className={cn(
          "@container relative flex w-full min-w-0 flex-col",
          framed ? "frame rounded-xl border border-border bg-card" : "gap-4",
          className,
        )}
        {...props}
      />
    </CarouselContext>
  );
}

/**
 * Holds the `CarouselItem`s. `--per-view` is how many fit side by side, such as `@lg:[--per-view:3]` or `1.2` to let
 * the next one show, and `--slide-gap` is the space between them.
 */
export function CarouselContent({ className, children, onKeyDown, ...props }: React.ComponentProps<"div">) {
  const text = useTexts(words);
  const { scroller, place, goTo, first, last, count: known, framed } = useCarousel();
  const slides = React.Children.toArray(children);
  const count = slides.length;

  React.useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const shown = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? shown.add(entry.target) : shown.delete(entry.target)));
        const places = [...shown].map((slide) => Array.prototype.indexOf.call(box.children, slide));
        if (places.length) place({ first: Math.min(...places), last: Math.max(...places), count });
      },
      { root: box, threshold: 0.6 },
    );
    [...box.children].forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [count, scroller, place]);

  return (
    <div
      ref={scroller}
      role="group"
      aria-label={text.slides}
      tabIndex={known > last - first + 1 ? 0 : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.target !== event.currentTarget) return;
        const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
        const next = {
          ArrowRight: first + forward,
          ArrowLeft: first - forward,
          Home: 0,
          End: count - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        goTo(next);
      }}
      className={cn(
        "grid snap-x snap-mandatory grid-flow-col gap-(--slide-gap) overflow-x-auto overscroll-x-contain [scrollbar-width:none] [--per-view:1] [&::-webkit-scrollbar]:hidden",
        "auto-cols-[calc((100%-(var(--per-view)-1)*var(--slide-gap))/var(--per-view))]",
        framed
          ? "focus-edge rounded-t-[calc(var(--radius)+3px)] [--slide-gap:0px] last:rounded-b-[calc(var(--radius)+3px)]"
          : "focus-ring -m-1 scroll-p-1 rounded-xl p-1 [--slide-gap:1rem]",
        className,
      )}
      {...props}
    >
      {slides.map((slide, index) => (
        <SlideContext key={index} value={{ index, count }}>
          {slide}
        </SlideContext>
      ))}
    </div>
  );
}

export function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { index, count } = React.use(SlideContext);
  const text = useTexts(words);
  return (
    <div
      role="group"
      aria-roledescription={text.slide}
      aria-label={fill(text.place, { number: index + 1, count })}
      className={cn("min-w-0 snap-start", className)}
      {...props}
    />
  );
}

const cell =
  "focus-seam relative grid cursor-pointer place-items-center transition-[background-color] duration-140 select-none hover:bg-accent active:bg-accent-press data-disabled:cursor-not-allowed data-disabled:bg-transparent data-disabled:text-muted-foreground/50";

export type CarouselControlsProps = React.ComponentProps<"div"> & {
  previousLabel?: string;
  nextLabel?: string;
  /** Writes the position, counted from 1. */
  formatPosition?: (first: number, last: number, count: number) => string;
};

/**
 * Two buttons with the position between them. In a framed carousel it is the lower edge of the frame, and its children
 * are the caption at the start. It is hidden while all slides are in view.
 */
export function CarouselControls({
  previousLabel,
  nextLabel,
  formatPosition,
  className,
  children,
  ...props
}: CarouselControlsProps) {
  const text = useTexts(words, { previous: previousLabel, next: nextLabel });
  const { first, last, count, framed, move } = useCarousel();
  const fits = count > 0 && first === 0 && last === count - 1;
  const writePosition = () =>
    formatPosition?.(first + 1, last + 1, count) ??
    fill(first === last ? text.place : text.places, { number: first + 1, first: first + 1, last: last + 1, count });
  const position = (
    <span
      role="status"
      dir="auto"
      className={cn(
        "grid place-items-center px-3 whitespace-nowrap tabular-nums",
        framed ? "text-muted-foreground" : "min-w-18 border-x border-divider text-sm",
      )}
    >
      {count > 0 && writePosition()}
    </span>
  );
  const button = (direction: 1 | -1) => {
    const [label, Icon] = direction === 1 ? ([text.next, CaretRight] as const) : ([text.previous, CaretLeft] as const);
    return (
      <Tooltip content={label}>
        <BaseButton
          aria-label={label}
          disabled={direction === 1 ? last >= count - 1 : first === 0}
          focusableWhenDisabled
          onClick={() => move(direction)}
          className={cn(
            cell,
            framed
              ? "w-12 border-s border-border last:group-last/bar:rounded-ee-[calc(var(--radius)+3px)] last:group-last/bar:after:rounded-ee-xl"
              : "w-10 first:rounded-s-[calc(var(--radius)-1px)] first:after:rounded-s-lg last:rounded-e-[calc(var(--radius)-1px)] last:after:rounded-e-lg",
          )}
        >
          <Icon weight="bold" className="size-4 rtl:rotate-180" />
        </BaseButton>
      </Tooltip>
    );
  };

  return (
    <div
      className={cn(
        "group/bar flex shrink-0",
        framed
          ? "h-12 border-border not-first:border-t"
          : cn("h-10 w-fit rounded-lg border border-input bg-card", fits && "invisible"),
        className,
      )}
      {...props}
    >
      {framed ? (
        <>
          <div className="flex min-w-0 flex-1 items-center ps-5">
            <div className="min-w-0 truncate font-medium">{children}</div>
          </div>
          {!fits && (
            <>
              {position}
              {button(-1)}
              {button(1)}
            </>
          )}
        </>
      ) : (
        <>
          {button(-1)}
          {position}
          {button(1)}
        </>
      )}
    </div>
  );
}

export type CarouselThumbsProps = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  /** One for each slide, in the same order. */
  pictures: { src: string; alt: string }[];
};

/** A row of small pictures that go to their slide. */
export function CarouselThumbs({ className, ...props }: CarouselThumbsProps) {
  const { first, framed, goTo } = useCarousel();
  return (
    <PictureStrip
      current={first}
      onSelect={goTo}
      className={cn(framed && "border-border not-first:border-t last:rounded-b-[calc(var(--radius)+3px)]", className)}
      {...props}
    />
  );
}

export type PictureStripProps = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  pictures: { src: string; alt: string }[];
  current: number;
  onSelect: (index: number) => void;
};

/** Joined small pictures with one of them chosen. The chosen one is always scrolled into view. */
export function PictureStrip({ pictures, current, onSelect, className, ...props }: PictureStripProps) {
  const name = useText("Choose a picture");
  const row = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const [box, thumb] = [row.current, row.current?.children[current]];
    if (!box || !thumb) return;
    const [outer, inner] = [box.getBoundingClientRect(), thumb.getBoundingClientRect()];
    if (inner.left < outer.left) box.scrollBy({ left: inner.left - outer.left });
    else if (inner.right > outer.right) box.scrollBy({ left: inner.right - outer.right });
  }, [current]);

  return (
    <div
      ref={row}
      role="group"
      aria-label={name}
      className={cn("flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}
      {...props}
    >
      {pictures.map((picture, index) => (
        <button
          key={index}
          type="button"
          aria-label={picture.alt}
          aria-current={index === current || undefined}
          onClick={() => onSelect(index)}
          className={cn(
            "relative h-18 min-w-18 flex-1 cursor-pointer border-border not-first:border-s",
            "after:absolute after:inset-0 after:transition-colors after:duration-140 hover:after:bg-foreground/10 aria-[current]:after:border-2 aria-[current]:after:border-primary",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-transparent focus-visible:after:border-3 focus-visible:after:border-ring focus-visible:after:outline-2 focus-visible:after:-outline-offset-5 focus-visible:after:outline-card",
          )}
        >
          <img src={picture.src} alt="" loading="lazy" className="size-full object-cover" />
        </button>
      ))}
    </div>
  );
}
