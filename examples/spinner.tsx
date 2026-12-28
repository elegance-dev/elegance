import { Spinner } from "@/components/elegance/spinner";

export default function SpinnerDemo() {
  return (
    <p className="flex items-center gap-2.5 text-muted-foreground">
      <Spinner /> Loading orders
    </p>
  );
}
