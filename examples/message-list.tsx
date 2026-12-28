import * as React from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/elegance/input-group";
import { Message, MessageText, MessageWaiting, type MessageStatus } from "@/components/elegance/message";
import { MessageDay, MessageList } from "@/components/elegance/message-list";

type Entry = { id: number; date: Date; from: "person" | "assistant"; text: string; status?: MessageStatus };

const today = new Date(2027, 0, 14);
const at = (day: number, hour: number, minute: number) => new Date(2027, 0, day, hour, minute);

const start: Entry[] = [
  { id: 3, date: at(13, 16, 40), from: "person", text: "Do I need to skip breakfast before the blood test?" },
  {
    id: 4,
    date: at(13, 16, 40),
    from: "assistant",
    text: "Yes. Do not eat anything for **eight hours** before the test. Water is fine, and take your usual medication.\n\nYour test is on Thursday at 8:20 AM with Nurse Lind, on the first floor.",
  },
  { id: 5, date: at(14, 9, 5), from: "person", text: "I had a coffee at six. Is that a problem?" },
  {
    id: 6,
    date: at(14, 9, 5),
    from: "assistant",
    text: "Black coffee can affect two of the results. We can do the others today and the rest another time.\n\n- **Today, 8:20 AM:** iron, vitamin D and blood count\n- **Friday, 8 AM:** blood sugar and cholesterol\n\nShould I book Friday for you?",
  },
];

const earlier: Entry[] = [
  { id: 1, date: at(11, 11, 15), from: "person", text: "Can I move my appointment from Tuesday to Thursday?" },
  {
    id: 2,
    date: at(11, 11, 15),
    from: "assistant",
    text: "Done. You are now booked for Thursday, January 14 at 8:20 AM. The old time is open again.",
  },
];

const reply = `You are booked for Friday at 8 AM. Here is what to know:

1. Do not eat anything after midnight. Water is fine.
2. Come to the first floor. You do not need to wait at the desk.
3. The test takes five minutes.

The results will be ready on **Monday after 2 PM**. You will get a message, and Dr. Mbeki will call if something needs a closer look.

If you cannot come, let us know here by Thursday at 6 PM so someone else can have the time.`;

export default function MessageListDemo() {
  const [entries, setEntries] = React.useState(start);
  const [draft, setDraft] = React.useState("");
  const last = entries.at(-1);

  // Stands in for a service that sends the answer in small pieces.
  React.useEffect(() => {
    if (!last || (last.status !== "waiting" && last.status !== "writing")) return;
    const wait = last.status === "waiting" ? 1000 : 40;
    const timer = setTimeout(() => {
      const text = reply.slice(0, last.text.length + 6);
      setEntries((now) => [...now.slice(0, -1), { ...last, text, status: text === reply ? "done" : "writing" }]);
    }, wait);
    return () => clearTimeout(timer);
  }, [last]);

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    const id = (last?.id ?? 0) + 1;
    setEntries([
      ...entries.map((entry) => ({ ...entry, status: undefined })),
      { id, date: at(14, 9, 6), from: "person", text: draft },
      { id: id + 1, date: at(14, 9, 6), from: "assistant", text: "", status: "waiting" },
    ]);
    setDraft("");
  };

  const loadEarlier = async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    setEntries((now) => [...earlier, ...now]);
  };

  return (
    <Card className="h-130 w-full max-w-140">
      <CardHeader className="border-b border-divider">
        <CardTitle>Front desk</CardTitle>
        <CardDescription>Answers right away, day and night</CardDescription>
      </CardHeader>
      <MessageList onLoadEarlier={entries[0].id > 1 ? loadEarlier : undefined}>
        {entries.map((entry, index) => (
          <React.Fragment key={entry.id}>
            {entry.date.getDate() !== entries[index - 1]?.date.getDate() && (
              <MessageDay date={entry.date} today={today} />
            )}
            <Message
              from={entry.from}
              name={entry.from === "person" ? "You" : "Front desk"}
              time={entry.date}
              status={entry.status}
            >
              {entry.status === "waiting" ? (
                <MessageWaiting>Looking for a time</MessageWaiting>
              ) : (
                <MessageText text={entry.text} />
              )}
            </Message>
          </React.Fragment>
        ))}
      </MessageList>
      <form onSubmit={send} className="border-t border-border p-3">
        <InputGroup>
          <InputGroupInput
            aria-label="Your message"
            placeholder="Write a message"
            value={draft}
            onValueChange={setDraft}
          />
          <InputGroupButton type="submit">Send</InputGroupButton>
        </InputGroup>
      </form>
    </Card>
  );
}

export function SinceLastVisit() {
  return (
    <Card className="h-90 w-full max-w-120">
      <MessageList aria-label="Neighbors of number 12" contentClassName="gap-4">
        <MessageDay date={at(12, 9, 0)} today={today} />
        <Message from="person" side="start" name="Ravi Nair" time={at(12, 18, 30)}>
          <MessageText text="The heating technician is coming on Thursday between 8 and 10. Someone has to unlock the basement." />
        </Message>
        <Message from="person">
          <MessageText text="I leave at 9. I can do the first hour." />
        </Message>
        <MessageDay className="text-link">New</MessageDay>
        <Message from="person" side="start" name="Hana Mori" time={at(14, 7, 48)}>
          <MessageText text="I am at home until noon. Give me the key when you leave." />
        </Message>
        <Message from="person" side="start" name="Ravi Nair" time={at(14, 7, 55)}>
          <MessageText text="Thank you both." />
        </Message>
      </MessageList>
    </Card>
  );
}
