"use client";

import * as React from "react";
import { Toast } from "@base-ui/react/toast";
import { CloseCell, ToneIcon, type Tone } from "@/components/elegance/alert";
import { Spinner } from "@/components/elegance/spinner";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: Tone;
  /** One thing to do about it, such as "Undo". The toast closes after the press. */
  action?: { label: string; onClick: () => void };
  /** In milliseconds. 0 keeps it open. The default is 6 seconds, and 10 with an action, a warning or a problem. */
  duration?: number;
  /** A toast that is still open with the same id changes in place. */
  id?: string;
  onClose?: () => void;
};

type Message = string | ToastOptions;

export type ToastPromiseMessages<Value> = {
  /** Shown with a spinner until the promise settles. */
  loading: Message;
  success: Message | ((value: Value) => Message);
  error: Message | ((reason: unknown) => Message);
};

const manager = Toast.createToastManager();
let count = 0;

function show(message: Message, defaults?: { tone?: Tone; id?: string; loading?: boolean }) {
  const options = typeof message === "string" ? { title: message } : message;
  const { title, description, action, duration, onClose, tone = defaults?.tone ?? "neutral" }: ToastOptions = options;
  const id = defaults?.id ?? (options as ToastOptions).id ?? `toast-${++count}`;
  const slow = action || tone === "warning" || tone === "destructive";
  return manager.add({
    id,
    title,
    description,
    onClose,
    type: defaults?.loading ? "loading" : tone,
    timeout: duration ?? (slow ? 10000 : 6000),
    actionProps: action && {
      children: action.label,
      onClick: () => {
        action.onClick();
        manager.close(id);
      },
    },
  });
}

/**
 * Shows a short result in the corner. Call it from anywhere, with a `Toaster` placed once in the app.
 * It returns an id for `toast.close`.
 */
export const toast = Object.assign((message: Message) => show(message), {
  /** Shows a running task that turns into its result in place. Returns the promise it was given. */
  promise<Value>(promise: Promise<Value>, { loading, success, error }: ToastPromiseMessages<Value>) {
    const id = show(loading, { loading: true });
    promise.then(
      (value) => show(typeof success === "function" ? success(value) : success, { id, tone: "success" }),
      (reason) => show(typeof error === "function" ? error(reason) : error, { id, tone: "destructive" }),
    );
    return promise;
  },
  /** Closes one toast, or all of them without an id. */
  close: (id?: string) => manager.close(id),
});

const toasters: (() => void)[] = [];

/** Only the first `Toaster` on a page shows toasts, so none appears twice. */
function useFirst() {
  const [first, setFirst] = React.useState(false);
  React.useEffect(() => {
    const check = () => setFirst(toasters[0] === check);
    toasters.push(check);
    check();
    return () => {
      toasters.splice(toasters.indexOf(check), 1);
      toasters[0]?.();
    };
  }, []);
  return first;
}

export type ToasterProps = {
  /** How many show at once. Older ones wait out of sight and come back when there is room. */
  limit?: number;
  /** Names the list for screen readers. */
  label?: string;
  closeLabel?: string;
  /** Moves the list, for example `top-4 bottom-auto`. */
  className?: string;
};

/**
 * Place it once, near the root. F6 moves the keyboard to the toasts and back. The list stays above elements with the
 * attribute `data-lower-bar`, such as a navigation at the lower edge of the window.
 */
export function Toaster({ limit = 3, label: ownLabel, closeLabel, className }: ToasterProps) {
  const label = useText("Notifications", ownLabel);
  const first = useFirst();
  if (!first) return null;
  return (
    <Toast.Provider toastManager={manager} limit={limit}>
      <Toast.Portal>
        <ToastViewport label={label} className={className}>
          <ToastList closeLabel={closeLabel} />
        </ToastViewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

const gap = 16;

/** How far a list at the lower edge of the window has to move up to stay clear of the bars there, in pixels. */
function useRise(list: React.RefObject<HTMLElement | null>, active: boolean) {
  const [rise, setRise] = React.useState(0);
  React.useLayoutEffect(() => {
    const node = list.current;
    if (!active || !node) return;
    const measure = () => {
      const { left, right, height } = node.getBoundingClientRect();
      // A new list grows from nothing, so it counts with the height of one line at least.
      const needed = Math.max(height, 48);
      const rest = document.documentElement.clientHeight - parseFloat(getComputedStyle(node).bottom);
      const bars = [...document.querySelectorAll("[data-lower-bar]")]
        .map((bar) => bar.getBoundingClientRect())
        .filter((bar) => bar.height > 0 && bar.left < right && bar.right > left)
        .sort((a, b) => b.bottom - a.bottom);
      let edge = rest;
      for (const bar of bars) if (bar.top < edge && bar.bottom > edge - needed) edge = bar.top - gap;
      setRise(edge > needed ? rest - edge : 0);
    };
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    const sizes = new ResizeObserver(later);
    sizes.observe(node);
    const changes = new MutationObserver(later);
    changes.observe(document.body, { childList: true, subtree: true, attributeFilter: ["data-lower-bar"] });
    window.addEventListener("resize", later);
    window.addEventListener("scroll", later, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      changes.disconnect();
      window.removeEventListener("resize", later);
      window.removeEventListener("scroll", later, { capture: true });
    };
  }, [list, active]);
  return rise;
}

type ToastViewportProps = { label: string; className?: string; children: React.ReactNode };

function ToastViewport({ label, className, children }: ToastViewportProps) {
  const { toasts } = Toast.useToastManager();
  const list = React.useRef<HTMLDivElement>(null);
  const rise = useRise(list, toasts.length > 0);
  return (
    <Toast.Viewport
      ref={list}
      aria-label={label}
      style={{ marginBottom: rise }}
      className={cn(
        "focus-ring fixed end-4 bottom-4 z-60 w-92 max-w-[calc(100vw-2rem)] overflow-clip not-empty:panel",
        className,
      )}
    >
      {children}
    </Toast.Viewport>
  );
}

function ToastList({ closeLabel }: { closeLabel?: string }) {
  const { toasts } = Toast.useToastManager();
  const shown = toasts.filter((item) => !item.limited && item.transitionStatus !== "ending");
  return toasts.map((item) => (
    <Toast.Root
      key={item.id}
      toast={item}
      swipeDirection={["left", "right"]}
      className={cn(
        "focus-edge relative h-(--toast-height) overflow-clip rounded-t-(--cell-t,0px) rounded-b-(--cell-b,0px) [transform:translateX(var(--toast-swipe-movement-x))]",
        "after:absolute after:inset-x-0 after:top-0 after:h-(--dot) after:bg-divider first:after:hidden",
        "transition-[height,opacity] duration-180 ease-out motion-reduce:transition-none",
        "data-ending-style:h-0 data-ending-style:opacity-0 data-limited:h-0 data-limited:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
        item === shown[0] && "[--cell-t:calc(var(--radius)-1px)]",
        item === shown.at(-1) && "[--cell-b:calc(var(--radius)-1px)]",
      )}
    >
      <Toast.Content className="grid grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="flex gap-2.5 px-4 py-3.25">
          {item.type === "loading" ? (
            <Spinner className="mt-0.5 size-4.5 text-muted-foreground" />
          ) : (
            item.type !== "neutral" && <ToneIcon tone={item.type as Tone} className="mt-0.5" />
          )}
          <div className="min-w-0 flex-1 wrap-anywhere">
            <Toast.Title render={<p />} className="font-semibold text-pretty" />
            <Toast.Description className="text-sm text-pretty text-muted-foreground" />
          </div>
        </div>
        <Toast.Action
          className={cn(
            "focus-edge relative cursor-pointer border-divider px-4 font-semibold transition-[background-color] duration-140 hover:bg-accent active:bg-accent-press",
            item.description ? "col-span-full row-start-2 min-h-10 rounded-b-(--cell-b,0px) border-t" : "border-s",
          )}
        />
        <Toast.Close
          render={<CloseCell label={closeLabel} />}
          className={cn("col-start-3 row-start-1", item.description && item.actionProps && "[--cell-b:0px]")}
        />
      </Toast.Content>
    </Toast.Root>
  ));
}
