import { Lock } from "@phosphor-icons/react";
import { Badge } from "@/components/elegance/badge";

export default function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Badge>Draft</Badge>
      <Badge tone="primary" variant="tint">
        New
      </Badge>
      <Badge tone="success" variant="tint">
        Paid
      </Badge>
      <Badge tone="warning" variant="tint">
        Due soon
      </Badge>
      <Badge tone="destructive" variant="tint">
        Failed
      </Badge>
      <Badge variant="solid">12</Badge>
      <Badge>
        <Lock /> Private
      </Badge>
    </div>
  );
}

export function Status() {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <Badge tone="success" variant="plain" dot>
        Delivered
      </Badge>
      <Badge tone="warning" variant="plain" dot>
        To pack
      </Badge>
      <Badge tone="destructive" variant="plain" dot>
        Payment failed
      </Badge>
      <Badge variant="plain" dot>
        Archived
      </Badge>
    </div>
  );
}
