import { Message, MessageText } from "@/components/elegance/message";
import { Questionnaire } from "@/components/elegance/questionnaire";

const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function QuestionnaireDemo() {
  return (
    <div className="w-full max-w-140">
      <Message name="Kitchen helper">
        <MessageText text="I can plan the dinner on Saturday. Three short questions first." />
        <Questionnaire
          onSubmit={wait}
          questions={[
            {
              id: "guests",
              title: "How many people will eat?",
              options: [
                { value: "2", label: "Two" },
                { value: "4", label: "Four" },
                { value: "8", label: "Eight", note: "Two dishes, so that nobody waits for the oven" },
              ],
              other: "Another number",
            },
            {
              id: "leave-out",
              title: "What should not be in the food?",
              note: "Choose all that apply.",
              multiple: true,
              optional: true,
              options: [
                { value: "nuts", label: "Nuts" },
                { value: "milk", label: "Milk and cheese" },
                { value: "wheat", label: "Wheat" },
                { value: "meat", label: "Meat" },
              ],
              other: "Something else",
            },
            {
              id: "kitchen",
              title: "Is there anything I should know about your kitchen?",
              placeholder: "One hot plate is broken, the oven is small",
              optional: true,
            },
          ]}
        />
      </Message>
    </div>
  );
}

export function Answered() {
  return (
    <Questionnaire
      defaultSent
      canChange={false}
      onSubmit={wait}
      className="w-full max-w-120"
      defaultAnswers={{
        level: { values: ["b1"], text: "" },
        time: { values: ["morning", "evening"], text: "" },
        goal: { values: [], text: "" },
      }}
      questions={[
        { id: "level", title: "Your Italian today", options: [{ value: "b1", label: "I can tell a story" }] },
        {
          id: "time",
          title: "When you can learn",
          multiple: true,
          options: [
            { value: "morning", label: "Before work" },
            { value: "evening", label: "In the evening" },
          ],
        },
        { id: "goal", title: "What you want to use it for" },
      ]}
    />
  );
}
