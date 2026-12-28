import type * as React from "react";

const controls = "a, button, input, textarea, label, [tabindex], [contenteditable=true], [role=option]";

/**
 * For `onMouseDown` on the frame of a field: a click on a label, an icon or an empty place inside it focuses the input.
 */
export function focusField(event: React.MouseEvent<HTMLElement>) {
  const { currentTarget: frame, target } = event;
  if (event.defaultPrevented || !(target instanceof Element) || !frame.contains(target)) return;
  const control = target.closest(controls);
  if (control && control !== frame && frame.contains(control)) return;
  const field = frame.querySelector<HTMLElement>(
    "input:not([type=hidden], [aria-hidden=true], :disabled), textarea:not(:disabled)",
  );
  if (!field) return;
  event.preventDefault();
  field.focus();
}
