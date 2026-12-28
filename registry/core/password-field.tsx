"use client";

import * as React from "react";
import { Check, Eye, EyeSlash } from "@phosphor-icons/react";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/elegance/input-group";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText, useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

const ruleWords = {
  length: "{count} characters",
  moreOne: "{count} more character",
  more: "{count} more characters",
  capital: "an uppercase letter",
  small: "a lowercase letter",
  number: "a number",
};

/** Returns what the password still needs, such as "a number", or nothing once it is met. */
export type PasswordRule = (password: string, words?: typeof ruleWords) => string | undefined;

/** Twelve characters with a capital letter, a small letter and a number. */
export const passwordRules: PasswordRule[] = [
  (password, words = ruleWords) => {
    const left = 12 - [...password].length;
    if (left <= 0) return undefined;
    return fill(!password ? words.length : left === 1 ? words.moreOne : words.more, { count: left });
  },
  (password, words = ruleWords) => (/\p{Lu}/u.test(password) ? undefined : words.capital),
  (password, words = ruleWords) => (/\p{Ll}/u.test(password) ? undefined : words.small),
  (password, words = ruleWords) => (/\d/.test(password) ? undefined : words.number),
];

export type PasswordFieldProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "type" | "value" | "defaultValue" | "onValueChange"
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shows a line below the input that fills up as the rules are met and names what is missing. */
  rules?: PasswordRule[];
  /** Shown below the input while caps lock is on. */
  capsLockLabel?: string;
  /** Replaces the texts. The rules bring their own words. */
  labels?: Partial<typeof words>;
  /** Joins the names of the missing rules as this language does. */
  locale?: string;
};

const words = {
  show: "Show password",
  hide: "Hide password",
  use: "Use {missing}.",
  add: "Add {missing}.",
  met: "All requirements met.",
};

/** Use `autoComplete="new-password"` where a password is chosen, so that browsers offer to make one. */
export function PasswordField({
  value,
  defaultValue = "",
  onValueChange,
  rules,
  capsLockLabel: ownCapsLockLabel,
  labels,
  locale = "en-US",
  autoComplete = "current-password",
  "aria-describedby": describedBy,
  className,
  ...props
}: PasswordFieldProps) {
  const text = useTexts(words, labels);
  const capsLockLabel = useText("Caps lock is on", ownCapsLockLabel);
  const [shown, setShown] = React.useState(false);
  const [typed, setTyped] = React.useState(defaultValue);
  const [caps, setCaps] = React.useState(false);
  const readCaps = (event: React.KeyboardEvent) => setCaps(event.getModifierState("CapsLock"));
  const root = React.useRef<HTMLDivElement>(null);
  const lineId = React.useId();
  const password = value ?? typed;

  React.useEffect(() => {
    const form = root.current?.closest("form");
    const hide = () => setShown(false);
    form?.addEventListener("submit", hide);
    return () => form?.removeEventListener("submit", hide);
  }, []);

  return (
    <div
      ref={root}
      onKeyDown={readCaps}
      onKeyUp={readCaps}
      onBlur={() => setCaps(false)}
      className={cn("grid min-w-0 gap-1.5", className)}
    >
      <InputGroup>
        <InputGroupInput
          type={shown ? "text" : "password"}
          value={password}
          onValueChange={(next) => {
            setTyped(next);
            onValueChange?.(next);
          }}
          autoComplete={shown ? "off" : autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={cn(describedBy, rules && lineId) || undefined}
          {...props}
        />
        <Tooltip content={shown ? text.hide : text.show}>
          <InputGroupButton
            aria-label={text.show}
            aria-pressed={shown}
            disabled={props.disabled}
            onClick={() => setShown(!shown)}
            className="w-10 gap-0 px-0 text-muted-foreground hover:text-foreground"
          >
            {shown ? <EyeSlash /> : <Eye />}
          </InputGroupButton>
        </Tooltip>
      </InputGroup>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {caps && capsLockLabel}
      </p>
      {rules && <PasswordStrength id={lineId} {...{ password, rules, text, locale }} />}
    </div>
  );
}

type PasswordStrengthProps = {
  id: string;
  password: string;
  rules: PasswordRule[];
  text: typeof words;
  locale: string;
};

function PasswordStrength({ id, password, rules, text, locale }: PasswordStrengthProps) {
  const ruleTexts = useTexts(ruleWords);
  const missing = rules.map((rule) => rule(password, ruleTexts)).filter((entry) => entry !== undefined);
  const met = rules.length - missing.length;
  const done = missing.length === 0;
  const list = new Intl.ListFormat(locale, { type: "conjunction" }).format(missing);
  const line = done ? text.met : fill(password ? text.add : text.use, { missing: list });
  return (
    <div className="grid gap-1.5">
      <div aria-hidden className="mt-0.5 flex h-1 gap-0.5">
        {rules.map((_, index) => (
          <span
            key={index}
            className={cn(
              "flex-1 transition-colors duration-140 first:rounded-s-full last:rounded-e-full motion-reduce:transition-none",
              index < met ? "bg-primary" : "bg-divider",
            )}
          />
        ))}
      </div>
      <p id={id} className="flex items-center gap-1.5 text-sm text-pretty text-muted-foreground">
        {done && <Check weight="bold" className="size-3.5 shrink-0 text-success" />}
        {line}
      </p>
      <span role="status" className="sr-only">
        {done && line}
      </span>
    </div>
  );
}
