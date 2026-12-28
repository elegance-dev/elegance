"use client";

import * as React from "react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Card, CardAction, CardHeader } from "@/components/elegance/card";
import { Checkbox } from "@/components/elegance/checkbox";
import { DescriptionItem, DescriptionList } from "@/components/elegance/description-list";
import { focusField } from "@/components/elegance/focus-field";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/elegance/item";
import { Kbd } from "@/components/elegance/kbd";
import { ActionError, PendingButton } from "@/components/elegance/pending-action";
import { Radio, RadioGroup } from "@/components/elegance/radio-group";
import { Textarea } from "@/components/elegance/textarea";
import { useTexts } from "@/components/elegance/translation";

export type Question = {
  id: string;
  title: string;
  note?: string;
  /** Without options the question asks for a text. */
  options?: { value: string; label: string; note?: string }[];
  /** More than one option may be chosen. */
  multiple?: boolean;
  /** Adds a last row for an answer in the person's own words. This is its label, such as "Something else". */
  other?: string;
  placeholder?: string;
  /** Adds a button that leaves the question out. */
  optional?: boolean;
};

export type QuestionAnswer = {
  /** The chosen options. */
  values: string[];
  /** What was typed. */
  text: string;
};

export type QuestionAnswers = Record<string, QuestionAnswer>;

const words = {
  count: "{number} of {total}",
  back: "Back",
  skip: "Skip",
  next: "Next",
  send: "Send answers",
  sent: "Your answers",
  change: "Change answers",
  skipped: "Skipped",
  failed: "The answers were not sent. Try again.",
};

export type QuestionnaireProps = Omit<React.ComponentProps<"section">, "onSubmit" | "children"> & {
  questions: Question[];
  defaultAnswers?: QuestionAnswers;
  /** Shows the answers in place of the questions. */
  defaultSent?: boolean;
  /** A promise shows that they are being sent. When it is rejected, the answers stay for another try. */
  onSubmit: (answers: QuestionAnswers) => unknown;
  /** Lets people come back to the questions after they have sent them. */
  canChange?: boolean;
  labels?: Partial<typeof words>;
};

const none: QuestionAnswer = { values: [], text: "" };
/** Stands for the row with the person's own words. */
const own = "\u0000other";

/** One question at a time, with choices that also answer to the number keys. */
export function Questionnaire({
  questions,
  defaultAnswers = {},
  defaultSent = false,
  onSubmit,
  canChange = true,
  labels,
  ...props
}: QuestionnaireProps) {
  const text = useTexts(words, labels);
  const id = React.useId();
  const body = React.useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = React.useState(defaultAnswers);
  const [index, setIndex] = React.useState(0);
  const [ownRow, setOwnRow] = React.useState<Record<string, boolean>>({});
  const [status, setStatus] = React.useState<"asking" | "pending" | "failed" | "sent">(defaultSent ? "sent" : "asking");

  const question = questions[index];
  const { options = [], multiple, other } = question;
  const answer = answers[question.id] ?? none;
  const usesOwn = ownRow[question.id] ?? answer.text !== "";
  const last = index === questions.length - 1;
  const complete =
    options.length > 0
      ? (answer.values.length > 0 && (!usesOwn || answer.text.trim() !== "")) || (usesOwn && answer.text.trim() !== "")
      : answer.text.trim() !== "";

  /** After a step the button that was pressed may be gone, so the keyboard goes to the new question. */
  const focusFirst = () =>
    requestAnimationFrame(() => {
      const box = body.current;
      const target =
        box?.querySelector<HTMLElement>("textarea, [data-checked]:is([role=radio], [role=checkbox])") ??
        box?.querySelector<HTMLElement>("[role=radio], [role=checkbox], button");
      target?.focus({ preventScroll: true });
    });
  const go = (to: number) => {
    setIndex(to);
    setStatus("asking");
    focusFirst();
  };

  const change = (next: Partial<QuestionAnswer>) =>
    setAnswers((now) => ({ ...now, [question.id]: { ...none, ...now[question.id], ...next } }));

  const choose = (value: string) => {
    const on = value === own ? !usesOwn : !answer.values.includes(value);
    if (value === own) {
      setOwnRow((now) => ({ ...now, [question.id]: multiple ? on : true }));
      if (!multiple) change({ values: [] });
      else if (!on) change({ text: "" });
      return;
    }
    if (multiple)
      return change({ values: on ? [...answer.values, value] : answer.values.filter((entry) => entry !== value) });
    setOwnRow((now) => ({ ...now, [question.id]: false }));
    change({ values: [value], text: "" });
  };

  const submit = async (final: QuestionAnswers) => {
    setStatus("pending");
    try {
      await onSubmit(final);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };
  const next = () => (last ? void submit(answers) : go(index + 1));
  const skip = () => {
    const rest = { ...answers, [question.id]: none };
    setAnswers(rest);
    setOwnRow((now) => ({ ...now, [question.id]: false }));
    if (last) void submit(rest);
    else go(index + 1);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    const typing = target.matches("input:not([type=radio], [type=checkbox]), textarea");
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey || status === "pending") return;
    if (
      event.key === "Enter" &&
      !target.matches("textarea") &&
      (typing || target.matches("[role=radio], [role=checkbox]"))
    ) {
      event.preventDefault();
      if (complete) next();
    }
    const row = [...options.map((option) => option.value), ...(other ? [own] : [])][Number(event.key) - 1];
    if (typing || !row) return;
    event.preventDefault();
    choose(row);
    const mark = body.current?.querySelectorAll<HTMLElement>("[role=radio], [role=checkbox]")[Number(event.key) - 1];
    if (row === own) body.current?.querySelector<HTMLElement>("input[type=text]")?.focus();
    else mark?.focus();
  };

  if (status === "sent") {
    const write = ({ id: key, options: choices = [] }: Question) => {
      const { values, text: typed } = answers[key] ?? none;
      const chosen = values.map((value) => choices.find((option) => option.value === value)?.label ?? value);
      return [...chosen, typed].filter(Boolean).join(", ");
    };
    return (
      <Card aria-label={text.sent} {...props}>
        <DescriptionList className="[--label:45%]">
          {questions.map((entry) => (
            <DescriptionItem key={entry.id} label={entry.title}>
              {write(entry) || <span className="text-muted-foreground">{text.skipped}</span>}
            </DescriptionItem>
          ))}
        </DescriptionList>
        {canChange && (
          <ActionBar>
            <ActionBarButton variant="quiet" onClick={() => go(0)}>
              {text.change}
            </ActionBarButton>
          </ActionBar>
        )}
      </Card>
    );
  }

  const mark = (value: string, checked: boolean, label?: string) =>
    multiple ? (
      <Checkbox checked={checked} onCheckedChange={() => choose(value)} aria-label={label} />
    ) : (
      <Radio value={value} aria-label={label} />
    );
  const rows = (
    <ItemGroup variant="divided" role="none" className="border-t">
      {options.map(({ value, label, note }, row) => (
        <Item key={value} render={<label />} selected={answer.values.includes(value)}>
          <ItemMedia>{mark(value, answer.values.includes(value))}</ItemMedia>
          <ItemContent>
            <ItemTitle className="font-medium">{label}</ItemTitle>
            {note && <ItemDescription>{note}</ItemDescription>}
          </ItemContent>
          <NumberKey number={row + 1} />
        </Item>
      ))}
      {other && (
        <Item
          selected={usesOwn}
          onMouseDown={focusField}
          className="py-0 after:pointer-events-none after:-inset-(--dot) has-[[type=text]:focus-visible]:z-2 has-[[type=text]:focus-visible]:after:border-2 has-[[type=text]:focus-visible]:after:border-ring has-[[type=text]:focus-visible]:after:content-['']"
        >
          <ItemMedia className="flex h-auto! self-center!">{mark(own, usesOwn, other)}</ItemMedia>
          <input
            type="text"
            aria-label={other}
            placeholder={other}
            value={answer.text}
            onFocus={() => !usesOwn && choose(own)}
            onChange={(event) => change({ text: event.currentTarget.value })}
            className="h-12 min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:text-muted-foreground"
          />
          <NumberKey number={options.length + 1} />
        </Item>
      )}
    </ItemGroup>
  );

  return (
    <Card aria-labelledby={id} onKeyDown={onKeyDown} {...props}>
      <CardHeader className="pb-4">
        <h3 id={id} className="text-base font-semibold text-pretty">
          {question.title}
        </h3>
        {question.note && <p className="col-start-1 text-sm text-pretty text-muted-foreground">{question.note}</p>}
        {questions.length > 1 && (
          <CardAction className="text-sm/6 text-muted-foreground tabular-nums">
            <span role="status">
              {text.count.replace("{number}", String(index + 1)).replace("{total}", String(questions.length))}
            </span>
          </CardAction>
        )}
      </CardHeader>
      <div ref={body} key={question.id}>
        {options.length === 0 ? (
          <div className="px-5 pb-4">
            <Textarea
              aria-labelledby={id}
              placeholder={question.placeholder}
              value={answer.text}
              onChange={(event) => change({ text: event.currentTarget.value })}
              className="max-h-60"
            />
          </div>
        ) : multiple ? (
          <div role="group" aria-labelledby={id}>
            {rows}
          </div>
        ) : (
          <RadioGroup
            aria-labelledby={id}
            className="block"
            value={usesOwn ? own : (answer.values[0] ?? "")}
            onValueChange={(value) => choose(value)}
          >
            {rows}
          </RadioGroup>
        )}
      </div>
      {status === "failed" && <ActionError className="border-t border-divider px-5 py-3">{text.failed}</ActionError>}
      <ActionBar>
        {index > 0 && (
          <ActionBarButton variant="quiet" disabled={status === "pending"} onClick={() => go(index - 1)}>
            {text.back}
          </ActionBarButton>
        )}
        {question.optional && (
          <ActionBarButton variant="quiet" disabled={status === "pending"} onClick={skip}>
            {text.skip}
          </ActionBarButton>
        )}
        <PendingButton pending={status === "pending"} disabled={!complete} onClick={next}>
          {last ? text.send : text.next}
        </PendingButton>
      </ActionBar>
    </Card>
  );
}

function NumberKey({ number }: { number: number }) {
  if (number > 9) return null;
  return (
    <Kbd aria-hidden className="ms-auto pointer-coarse:hidden">
      {number}
    </Kbd>
  );
}
