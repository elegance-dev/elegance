import * as React from "react";
import { ArrowClockwise } from "@phosphor-icons/react";
import { ActionBarButton } from "@/components/elegance/action-bar";
import { Alert } from "@/components/elegance/alert";
import { Attachment } from "@/components/elegance/attachment";
import { Avatar } from "@/components/elegance/avatar";
import { CopyButton } from "@/components/elegance/copy-button";
import { IconButton } from "@/components/elegance/icon-button";
import { Message, MessageFiles, MessageNote, MessageText, MessageWaiting } from "@/components/elegance/message";

/** Stands in for a service that sends an answer in small pieces. */
function useWriting(text: string) {
  const [length, setLength] = React.useState(text.length);
  React.useEffect(() => {
    if (length >= text.length) return;
    const timer = setTimeout(() => setLength(length + 9), length === 0 ? 900 : 35);
    return () => clearTimeout(timer);
  }, [length, text]);
  return {
    text: text.slice(0, length),
    status: length === 0 ? ("waiting" as const) : length < text.length ? ("writing" as const) : ("done" as const),
    start: () => setLength(0),
  };
}

const tour = `An hour is enough for **three rooms** if you skip the shop at first.

1. **Room 4, the harbor paintings.** Start with *Low Tide* on the left wall. The painter added the red boat eleven years later.
2. **Room 7, clocks.** The oldest one still runs. It strikes on the hour, so be there at 11 AM.
3. **Room 12, glass.** Low cases that children can see into.

The elevator is beside room 4. Room 7 has two steps, and a guard will open the side door if you ask. The [floor plan](#plan) shows the rest.`;

export default function MessageDemo() {
  const answer = useWriting(tour);
  return (
    <div className="grid w-full max-w-160 gap-6">
      <Message from="person">
        <MessageText text="We have an hour and a six-year-old. What should we see first?" />
      </Message>
      <Message
        name="Museum guide"
        time={new Date(2027, 0, 14, 10, 12)}
        status={answer.status}
        footer={
          answer.status === "done" && (
            <div className="-ms-2.25 flex gap-0.5">
              <CopyButton value={tour} label="Copy answer" size="sm" variant="quiet" />
              <IconButton label="Regenerate" size="sm" variant="quiet" onClick={answer.start}>
                <ArrowClockwise className="size-4.5" />
              </IconButton>
            </div>
          )
        }
      >
        {answer.status === "waiting" ? (
          <MessageWaiting>Looking at the rooms</MessageWaiting>
        ) : (
          <MessageText text={answer.text} />
        )}
      </Message>
    </div>
  );
}

const parts = `The belt has slipped off the drum. You can put it back without tools.

| Step | What to do | Time |
| :--- | :--- | ---: |
| 1 | Unplug the dryer and open the back panel | 2 min |
| 2 | Lay the belt around the drum, ribs inside | 5 min |
| 3 | Loop it under the small wheel and over the motor | 5 min |

> Never run the dryer with the panel open.

If the belt has cracks, order part \`DR-2041\`.`;

export function WithFiles() {
  return (
    <div className="grid w-full max-w-160 gap-6">
      <Message from="person">
        <MessageFiles>
          <Attachment name="Dryer, back.jpg" size={2_100_000} preview="/demo/studio.svg" />
          <Attachment name="Manual D40.pdf" size={4_800_000} />
        </MessageFiles>
        <MessageText text="The drum has stopped turning, but the motor still hums." />
      </Message>
      <Message name="Repair manual">
        <MessageText text={parts} />
      </Message>
    </div>
  );
}

export function States() {
  const [sent, setSent] = React.useState(false);
  return (
    <div className="grid w-full max-w-160 gap-7">
      <Message name="Tax office" status="waiting">
        <MessageWaiting
          slowAfter={0}
          slowText="Many people are asking right now. You can leave this page, the answer will be here."
        >
          Reading the rules for 2027
        </MessageWaiting>
      </Message>
      <Message
        name="Tax office"
        status="stopped"
        footer={
          <MessageNote action={{ label: "Continue", onClick: () => undefined }}>You stopped this answer.</MessageNote>
        }
      >
        <MessageText text="You can deduct the train ticket when the course is required for your work. For a course you chose yourself," />
      </Message>
      <Message name="Tax office" status="failed">
        <Alert tone="destructive" title="The answer was cut off" actions={<ActionBarButton>Try again</ActionBarButton>}>
          The connection to the service was lost. Your question is kept.
        </Alert>
      </Message>
      <Message name="Tax office" status="failed">
        <Alert
          title="That was the last of 20 questions today"
          actions={<ActionBarButton>Write to an officer</ActionBarButton>}
        >
          You can ask again from midnight.
        </Alert>
      </Message>
      <Message
        from="person"
        footer={
          !sent && (
            <MessageNote tone="destructive" action={{ label: "Send again", onClick: () => setSent(true) }}>
              Not sent. You are offline.
            </MessageNote>
          )
        }
      >
        <MessageText text="Does that also count for the books?" />
      </Message>
    </div>
  );
}

export function BetweenPeople() {
  return (
    <div className="grid w-full max-w-130 gap-4">
      <Message
        from="person"
        side="start"
        name="Inés Carrasco"
        time={new Date(2027, 0, 14, 17, 2)}
        media={<Avatar name="Inés Carrasco" src="/demo/person-1.svg" size="sm" decorative />}
      >
        <MessageText text="Your essay is good. Look at the past tense in the second paragraph once more, then send it back to me." />
      </Message>
      <Message from="person" footer={<MessageNote>Read at 5:10 PM</MessageNote>}>
        <MessageText text="Thank you. Is “había sido” right in the last line?" />
      </Message>
    </div>
  );
}
