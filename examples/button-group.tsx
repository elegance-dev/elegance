import { CaretDown, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { ButtonGroup } from "@/components/elegance/button-group";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/elegance/menu";

export default function ButtonGroupDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ButtonGroup aria-label="Message">
        <Button variant="secondary">Reply</Button>
        <Button variant="secondary">Forward</Button>
        <Menu>
          <MenuTrigger
            render={
              <Button variant="secondary" size="icon" aria-label="More message actions">
                <CaretDown weight="bold" className="size-3.5" />
              </Button>
            }
          />
          <MenuContent align="end">
            <MenuItem>Mark as unread</MenuItem>
            <MenuItem>Snooze until tomorrow</MenuItem>
            <MenuItem variant="destructive">Delete</MenuItem>
          </MenuContent>
        </Menu>
      </ButtonGroup>
      <ButtonGroup aria-label="Week">
        <Button variant="secondary" size="icon" aria-label="Previous week">
          <CaretLeft weight="bold" className="size-3.5" />
        </Button>
        <Button variant="secondary">Today</Button>
        <Button variant="secondary" size="icon" aria-label="Next week">
          <CaretRight weight="bold" className="size-3.5" />
        </Button>
      </ButtonGroup>
    </div>
  );
}
