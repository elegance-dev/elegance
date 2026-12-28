"use client";

import * as React from "react";
import { Form as BaseForm } from "@base-ui/react/form";
import { Check, WarningCircle } from "@phosphor-icons/react";
import { Button, type ButtonProps } from "@/components/elegance/button";
import { useText, useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type FormResult = {
  /** Messages by field name. They show in each field's `FieldError` and in the summary. */
  errors?: Record<string, string | string[]>;
  /** A problem that belongs to no single field. */
  message?: string;
};

type FormState = FormResult & {
  status: "idle" | "pending" | "done";
  /** Counts submits and answers, so that the summary knows when to look again. */
  round: number;
};

const FormContext = React.createContext<FormState & { form: React.RefObject<HTMLFormElement | null> }>({
  status: "idle",
  round: 0,
  form: { current: null },
});

export type FormProps<Values> = Omit<BaseForm.Props, "className" | "errors" | "onFormSubmit"> & {
  className?: string;
  /** Called with the values by field name once every field is valid. Return problems, or nothing when all went well. */
  onFormSubmit: (values: Values) => FormResult | void | Promise<FormResult | void>;
  /** Shown in the summary when `onFormSubmit` throws. */
  failedMessage?: string;
};

export function Form<Values extends object = Record<string, unknown>>({
  onFormSubmit,
  failedMessage: ownFailedMessage,
  className,
  ...props
}: FormProps<Values>) {
  const failedMessage = useText("This was not sent. Check your connection and try again.", ownFailedMessage);
  const form = React.useRef<HTMLFormElement>(null);
  const [state, setState] = React.useState<FormState>({ status: "idle", round: 0 });

  React.useEffect(() => {
    if (state.status !== "done") return;
    const timer = setTimeout(() => setState((now) => ({ ...now, status: "idle" })), 2000);
    return () => clearTimeout(timer);
  }, [state.status]);

  /** Lets the controls with a check of their own show what is wrong. The first one is asked last and keeps the focus. */
  const holdBack = () => {
    const controls = [...form.current!.querySelectorAll<HTMLInputElement>("[data-own-check]:invalid")].reverse();
    controls.forEach((control) => control.checkValidity());
    return controls.length > 0;
  };

  const submit = async (fields: Values) => {
    if (state.status === "pending" || holdBack()) return;
    // Named inputs outside a `Field` count as well.
    const values = { ...Object.fromEntries(new FormData(form.current!)), ...fields };
    setState((now) => ({ status: "pending", round: now.round }));
    let result: FormResult | void;
    try {
      result = await onFormSubmit(values);
    } catch {
      result = { message: failedMessage };
    }
    const failed = Boolean(result?.message || Object.keys(result?.errors ?? {}).length);
    setState((now) => ({ ...result, status: failed ? "idle" : "done", round: now.round + 1 }));
  };

  return (
    <FormContext value={{ ...state, form }}>
      <BaseForm
        ref={form}
        errors={state.errors}
        onSubmitCapture={() => {
          holdBack();
          setState((now) => ({ ...now, round: now.round + 1 }));
        }}
        onFormSubmit={(values) => void submit(values as Values)}
        className={cn("grid min-w-0 gap-5", className)}
        {...props}
      />
    </FormContext>
  );
}

/** For parts of a form of your own: whether it is being sent, and the problem that belongs to no single field. */
export function useFormState() {
  const { status, message } = React.use(FormContext);
  return { status, message };
}

/** The submit button. It shows when the form is sending and when it is done. */
export function FormSubmit(props: Omit<ButtonProps, "type" | "status">) {
  const { status } = React.use(FormContext);
  return <Button type="submit" status={status} {...props} />;
}

type Problem = { id: string; name: string; text: string };

const isInvalid = (id: string) => document.getElementById(id)?.getAttribute("aria-invalid") === "true";

/** The words of a label without the "Optional" or the note that can follow them. */
const firstText = (label: Element) => document.createTreeWalker(label, NodeFilter.SHOW_TEXT).nextNode()?.textContent;

/** Finds the invalid fields in the page, with the label and the message each one shows. */
function readProblems(form: HTMLFormElement | null, unnamed: string): Problem[] {
  const problems = new Map<Element, Problem>();
  for (const control of form?.querySelectorAll<HTMLElement>('[aria-invalid="true"][id]') ?? []) {
    // Parts of one control outside a `Field`, such as day, month and year, share the fieldset around them.
    const own = !control.closest("[data-invalid]");
    let field = (own && control.closest<HTMLElement>("fieldset")) || control;
    while (field.parentElement?.closest<HTMLElement>("[data-invalid]")) {
      field = field.parentElement.closest<HTMLElement>("[data-invalid]")!;
    }
    if (problems.has(field)) continue;
    const labelId = (own ? field : control).getAttribute("aria-labelledby")?.split(" ")[0];
    const label = (labelId && document.getElementById(labelId)) || field.querySelector("label");
    const messageId = own ? control.getAttribute("aria-describedby")?.split(" ").at(-1) : undefined;
    const message = messageId ? document.getElementById(messageId) : field.querySelector("div[id][data-invalid]");
    problems.set(field, {
      id: control.id,
      name: (label && firstText(label)) ?? control.getAttribute("aria-label") ?? unnamed,
      text: message?.textContent ?? "",
    });
  }
  return [...problems.values()];
}

export type FormSummaryProps = {
  className?: string;
  /** Turn it off in short forms, where every field is in sight. Only a problem of the whole form shows then. */
  fields?: boolean;
  /** Replaces the texts. */
  labels?: Partial<typeof words>;
};

const words = {
  one: "Check 1 field",
  many: "Check {count} fields",
  corrected: "Corrected",
  allCorrected: "All corrected",
  unnamed: "This field",
};

/** Lists every error with a link to its field. Place it first in the form. It takes focus after a failed submit. */
export function FormSummary({ className, fields = true, labels }: FormSummaryProps) {
  const text = useTexts(words, labels);
  const { round, message, form } = React.use(FormContext);
  const titleId = React.useId();
  const box = React.useRef<HTMLDivElement>(null);
  const [problems, setProblems] = React.useState<Problem[]>([]);
  const [corrected, setCorrected] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (round === 0 || !fields) return;
    // The fields render their messages in the frame after a submit.
    const frame = requestAnimationFrame(() => {
      setProblems(readProblems(form.current, text.unnamed));
      setCorrected([]);
    });
    return () => cancelAnimationFrame(frame);
  }, [round, form, fields, text.unnamed]);

  React.useEffect(() => {
    if (problems.length || message) box.current?.focus();
    if (!problems.length || !form.current) return;
    const watch = new MutationObserver(() =>
      setCorrected(problems.filter((problem) => !isInvalid(problem.id)).map((problem) => problem.id)),
    );
    watch.observe(form.current, { subtree: true, attributes: true, attributeFilter: ["aria-invalid"] });
    return () => watch.disconnect();
  }, [problems, message, form]);

  if (!problems.length && !message) return null;
  const left = problems.length - corrected.length;
  return (
    <div
      ref={box}
      role="group"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cn(
        "grid scroll-mt-6 grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 rounded-lg border bg-card px-4 py-3 outline-none",
        left || message ? "border-destructive" : "border-input",
        className,
      )}
    >
      {left || message ? (
        <WarningCircle aria-hidden className="mt-0.5 size-4.5 text-destructive" />
      ) : (
        <Check aria-hidden weight="bold" className="mt-0.5 size-4.5 text-success" />
      )}
      <div className="grid min-w-0 gap-1.5">
        <p id={titleId} className="font-semibold text-pretty">
          {message ?? (left === 0 ? text.allCorrected : left === 1 ? text.one : fill(text.many, { count: left }))}
        </p>
        {problems.length > 0 && (
          <ul className="grid gap-1">
            {problems.map((problem) => {
              const done = corrected.includes(problem.id);
              return (
                <li key={problem.id} className="text-pretty">
                  <a
                    href={`#${problem.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      const control = document.getElementById(problem.id);
                      control?.scrollIntoView({ block: "center" });
                      control?.focus({ preventScroll: true });
                    }}
                    className="focus-ring me-2 rounded-sm font-medium text-link link-line hover:text-foreground"
                  >
                    {problem.name}
                  </a>
                  <span className="text-muted-foreground">{done ? text.corrected : problem.text}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
