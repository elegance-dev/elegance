import * as React from "react";

/** Days are `Date` objects at the start of a day in the person's own time zone. `to` is null while only the first day is chosen. */
export type DateRange = { from: Date; to: Date | null };

/** Months count from 0. Values past the end of a month or a year roll over. */
export function makeDay(year: number, month: number, day: number) {
  // The constructor reads years below 100 as 19xx. Where the clocks change at midnight, the day starts at 1:00.
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export const startOfDay = (date: Date) => makeDay(date.getFullYear(), date.getMonth(), date.getDate());
export const startOfMonth = (date: Date) => makeDay(date.getFullYear(), date.getMonth(), 1);
export const daysInMonth = (year: number, month: number) => makeDay(year, month + 1, 0).getDate();

export const addDays = (date: Date, count: number) =>
  makeDay(date.getFullYear(), date.getMonth(), date.getDate() + count);

/** Keeps the day of the month, or takes the last one when the month is shorter. */
export function addMonths(date: Date, count: number) {
  const month = date.getMonth() + count;
  return makeDay(date.getFullYear(), month, Math.min(date.getDate(), daysInMonth(date.getFullYear(), month)));
}

/** Whole days since 1 January 1970, for comparing and counting. A day of 23 or 25 hours counts as one. */
export function dayNumber(date: Date) {
  const utc = new Date(0);
  utc.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  return utc.getTime() / 86_400_000;
}

/** The same for the day it is in another time zone. */
export function dayNumberIn(date: Date, timeZone?: string) {
  if (!timeZone) return dayNumber(date);
  const parts = dateFormat("en-US", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(
    date,
  );
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return dayNumber(makeDay(read("year"), read("month") - 1, read("day")));
}

export const dayFromNumber = (count: number) => makeDay(1970, 0, 1 + count);

export const isSameDay = (a?: Date | null, b?: Date | null) => Boolean(a && b && dayNumber(a) === dayNumber(b));

export const startOfWeek = (date: Date, weekStart: number) => addDays(date, -((date.getDay() - weekStart + 7) % 7));

/** The form `2027-01-15`, for forms and servers. */
export const toIsoDay = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const sundayFirst =
  "AG AS AU BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW";

/** The first day of the week: 0 is Sunday, 1 is Monday. */
export function weekStartOf(locale: string) {
  const info = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number } };
  if (info.getWeekInfo) return info.getWeekInfo().firstDay % 7;
  return sundayFirst.includes(info.maximize().region ?? "001") ? 0 : 1;
}

const formats = new Map<string, Intl.DateTimeFormat>();

/** Formatters are kept because creating one is slow. They use the Gregorian calendar in every locale, like the grids. */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options);
  const format = formats.get(key) ?? new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options });
  formats.set(key, format);
  return format;
}

export const formatDate = (date: Date, locale: string, options: Intl.DateTimeFormatOptions) =>
  dateFormat(locale, options).format(date);

/** Turns the digits of other scripts into 0 to 9. */
export function latinDigits(text: string, locale: string) {
  const digits = [...new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210)].reverse();
  return [...text].map((sign) => (digits.includes(sign) ? digits.indexOf(sign) : sign)).join("");
}

export type DatePart = "year" | "month" | "day";

/** The order in which the locale writes the parts of a date. */
export const dateOrder = (locale: string) =>
  dateFormat(locale, { year: "numeric", month: "numeric", day: "numeric" })
    .formatToParts(makeDay(2027, 0, 15))
    .map((part) => part.type)
    .filter((type): type is DatePart => type === "year" || type === "month" || type === "day");

/** Every spelling of the months or weekdays, the longest first. Some languages change a month's name beside a day. */
function namesOf(type: "month" | "weekday", locale: string) {
  const forms: Intl.DateTimeFormatOptions[] =
    type === "month"
      ? [{ month: "long" }, { month: "long", day: "numeric" }, { month: "short" }, { month: "short", day: "numeric" }]
      : [{ weekday: "long" }, { weekday: "short" }];
  return Array.from({ length: type === "month" ? 12 : 7 }, (_, index) =>
    forms.map((form) => {
      const day = type === "month" ? makeDay(2027, index, 1) : makeDay(2027, 0, index + 1);
      const name =
        dateFormat(locale, form)
          .formatToParts(day)
          .find((part) => part.type === type)?.value ?? "";
      return { index, name: name.toLocaleLowerCase(locale).replace(/\.$/, "") };
    }),
  )
    .flat()
    .filter(({ name }) => /\p{L}/u.test(name))
    .sort((a, b) => b.name.length - a.name.length);
}

const fillers = /^(\p{L}\p{M}*|st|nd|rd|th|er|del?|den|of|the)$/u;

/**
 * Reads a day the way people type it: 1/15/2027, 15.1., 2027-01-15, Jan 15 or 15 January 2027.
 * Without a year it takes the one nearest to `today`. Returns null for anything that is not a real day.
 */
export function parseDay(text: string, locale = "en-US", today = new Date()): Date | null {
  let typed = latinDigits(text, locale).toLocaleLowerCase(locale);
  const words = () => typed.match(/[\p{L}\p{M}]+/gu) ?? [];
  const months = namesOf("month", locale);
  const started = words().find((word) => word.length > 2 && months.some(({ name }) => name.startsWith(word)));
  // Scripts without spaces, and languages that attach a preposition, need a search inside the words.
  const named = months.find(({ name }) => (started ? name.startsWith(started) : typed.includes(name)));
  const weekday = namesOf("weekday", locale).find(({ name }) => typed.includes(name));
  if (named) typed = typed.replace(started ?? named.name, " ");
  if (weekday) typed = typed.replace(weekday.name, " ");
  if (words().some((word) => !fillers.test(word))) return null;
  const month = named?.index;

  let numbers: string[] = typed.match(/\d+/g) ?? [];
  let order = dateOrder(locale).filter((type) => type !== "month" || month === undefined);
  if (month === undefined && numbers.length === 1 && /^(\d{6}|\d{8})$/.test(numbers[0])) {
    let at = 0;
    numbers = order.map((type) => typed.trim().slice(at, (at += type === "year" ? numbers[0].length - 4 : 2)));
  }
  const long = numbers.findIndex((part) => part.length > 2);
  if (numbers.length < order.length) order = order.filter((type) => type !== "year");
  else if (long === 0) order = (["year", "month", "day"] as const).filter((type) => order.includes(type));
  else if (long > 0 && order[0] === "year")
    order = (["day", "month", "year"] as const).filter((type) => order.includes(type));
  if (numbers.length !== order.length) return null;

  const read = (type: DatePart) => (order.includes(type) ? numbers[order.indexOf(type)] : undefined);
  const day = Number(read("day"));
  const monthIndex = month ?? Number(read("month")) - 1;
  if (monthIndex < 0 || monthIndex > 11 || day < 1) return null;

  const written = read("year");
  const thisYear = today.getFullYear();
  let year = Number(written);
  if (written === undefined) {
    const distance = (value: number) => Math.abs(dayNumber(makeDay(value, monthIndex, day)) - dayNumber(today));
    year = [thisYear, thisYear + 1, thisYear - 1].reduce((best, value) =>
      distance(value) < distance(best) ? value : best,
    );
  } else if (written.length < 3) {
    year += Math.floor(thisYear / 100) * 100;
    if (year > thisYear + 20) year -= 100;
  }
  return year < 1 || year > 9999 || day > daysInMonth(year, monthIndex) ? null : makeDay(year, monthIndex, day);
}

/** Times of day are text such as `09:30`, from `00:00` to `24:00`. */
export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export const fromMinutes = (minutes: number) =>
  [Math.floor(minutes / 60), minutes % 60].map((part) => String(part).padStart(2, "0")).join(":");

/** Whether the locale writes times with AM and PM. */
export const usesHour12 = (locale: string) => dateFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 ?? false;

export const formatTime = (time: string, locale: string, hour12 = usesHour12(locale)) =>
  formatDate(new Date(Date.UTC(2027, 0, 1, 0, toMinutes(time))), locale, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: hour12 ? "h12" : "h23",
    timeZone: "UTC",
  });

/** The words for the first and second half of the day, such as AM and PM. */
export const dayPeriods = (locale: string) =>
  [9, 15].map(
    (hour) =>
      dateFormat(locale, { hour: "numeric", hourCycle: "h12", timeZone: "UTC" })
        .formatToParts(new Date(Date.UTC(2027, 0, 1, hour)))
        .find((part) => part.type === "dayPeriod")?.value ?? (hour < 12 ? "AM" : "PM"),
  );

/** Reads 9, 930, 9:30, 9.30 pm, 21h30 or 2130. Returns null for anything that is not a time. */
export function parseTime(text: string, locale = "en-US"): string | null {
  const plain = (word: string) => word.replace(/[\s.]/g, "").toLocaleLowerCase(locale);
  const typed = plain(latinDigits(text, locale).replace(/(\d)\.(\d)/, "$1:$2")).replace(/uhr$/, "");
  const match = typed.match(/^(\D*)(\d{1,2})(?:[:h時]?(\d{2}))?[h分時]?(\D*)$/);
  if (!match) return null;
  const [, start, first, second = "0", end] = match;
  const half = start || end;
  const [am, pm] = dayPeriods(locale).map((word, index) => [plain(word), index ? "pm" : "am"]);
  const starts = (names: string[]) => half !== "" && names.some((name) => name.startsWith(half));
  if (half && !starts(am) && !starts(pm)) return null;
  const hours = Number(first);
  const minutes = Number(second);
  if (hours > (half ? 12 : 23) || minutes > 59 || (half && hours === 0)) return null;
  return fromMinutes((half ? (hours % 12) + (starts(pm) ? 12 : 0) : hours) * 60 + minutes);
}

/** A length of time in words, such as "1 hr 30 min". */
export function formatMinutes(minutes: number, locale: string, unitDisplay: "short" | "long" | "narrow" = "short") {
  const write = (value: number, unit: string) =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay }).format(value);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && write(hours, "hour"), (rest > 0 || hours === 0) && write(rest, "minute")]
    .filter(Boolean)
    .join(" ");
}

/**
 * The current time, renewed each time the clock completes another `every` milliseconds. A fixed `now` replaces it.
 * Undefined on the server and in the first render after it, so that both draw the same.
 */
export function useNow(now?: Date, every = 60_000) {
  const fixed = now?.getTime();
  const isFixed = fixed !== undefined;
  const subscribe = React.useCallback(
    (notify: () => void) => {
      let timer: ReturnType<typeof setTimeout>;
      const wait = () => {
        timer = setTimeout(
          () => {
            notify();
            wait();
          },
          every - (Date.now() % every),
        );
      };
      if (!isFixed) wait();
      return () => clearTimeout(timer);
    },
    [every, isFixed],
  );
  const count = React.useSyncExternalStore(
    subscribe,
    () => (isFixed ? 0 : Math.floor(Date.now() / every)),
    () => undefined,
  );
  return React.useMemo(() => {
    if (fixed !== undefined) return new Date(fixed);
    return count === undefined ? undefined : new Date(count * every);
  }, [fixed, count, every]);
}

/** Today, by the same rules as `useNow`. */
export function useToday(today?: Date) {
  const now = useNow(today);
  return now && startOfDay(now);
}
