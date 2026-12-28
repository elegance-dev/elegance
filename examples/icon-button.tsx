import { Bell, BookmarkSimple, DotsThree, Flag, MagnifyingGlass, Plus, ShareNetwork } from "@phosphor-icons/react";
import { IconButton } from "@/components/elegance/icon-button";

export default function IconButtonDemo() {
  return (
    <div className="flex items-center gap-2">
      <IconButton label="Search">
        <MagnifyingGlass className="size-4.5" />
      </IconButton>
      <IconButton label="Notifications">
        <Bell className="size-4.5" />
      </IconButton>
      <IconButton label="More actions" variant="secondary">
        <DotsThree weight="bold" className="size-4.5" />
      </IconButton>
      <IconButton label="New project" variant="primary">
        <Plus weight="bold" className="size-4" />
      </IconButton>
    </div>
  );
}

export function BelowAText() {
  return (
    <div className="max-w-90">
      <p>The lower path is open again. Bring boots, because the last mile is still wet.</p>
      <div className="-ms-2.25 mt-1 flex gap-0.5">
        <IconButton label="Save" variant="quiet" size="sm">
          <BookmarkSimple className="size-4.5" />
        </IconButton>
        <IconButton label="Share" variant="quiet" size="sm">
          <ShareNetwork className="size-4.5" />
        </IconButton>
        <IconButton label="Report" variant="quiet" size="sm">
          <Flag className="size-4.5" />
        </IconButton>
      </div>
    </div>
  );
}
