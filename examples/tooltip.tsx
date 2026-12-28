import { Button } from "@/components/elegance/button";
import { Tooltip } from "@/components/elegance/tooltip";

export default function TooltipDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Tooltip content="Everyone on the team gets an email">
        <Button variant="secondary">Notify team</Button>
      </Tooltip>
      <Tooltip content="Last backup" detail="Today at 9:40 AM" side="right">
        <Button variant="secondary">Back up now</Button>
      </Tooltip>
    </div>
  );
}
