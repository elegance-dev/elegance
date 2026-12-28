import { Avatar } from "@/components/elegance/avatar";

export default function AvatarDemo() {
  return (
    <div className="flex items-center gap-4">
      <Avatar name="Ada Moreno" size="xs" />
      <Avatar name="Jon Bell" size="sm" />
      <Avatar name="Priya Nair" />
      <Avatar name="Tomas Lind" size="lg" />
      <Avatar name="Mei Tanaka" size="xl" />
    </div>
  );
}

export function WithName() {
  return (
    <div className="flex items-center gap-3">
      <Avatar name="Ada Moreno" size="lg" decorative />
      <div>
        <p className="font-semibold">Ada Moreno</p>
        <p className="text-sm text-muted-foreground">Head of operations</p>
      </div>
    </div>
  );
}
