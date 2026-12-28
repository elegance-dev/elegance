import { Card, CardContent } from "@/components/elegance/card";
import { Link } from "@/components/elegance/link";

export default function LinkDemo() {
  return (
    <p className="max-w-110 text-pretty">
      The reading room is open to everyone. Bring a <Link href="#card">library card</Link> to borrow books, or look
      through the{" "}
      <Link href="https://example.org/archive" external>
        photo archive
      </Link>{" "}
      from home. The full rules are in the{" "}
      <Link href="/demo/book.svg" download detail="PDF, 340 KB">
        visitor guide
      </Link>
      .
    </p>
  );
}

const files = [
  { name: "Entry form", detail: "PDF, 120 KB" },
  { name: "Course map", detail: "PDF, 2.4 MB" },
  { name: "Results 2026", detail: "CSV, 48 KB" },
];

export function Standalone() {
  return (
    <div className="grid w-full max-w-90 justify-items-start gap-2">
      <Card className="w-full">
        <CardContent className="grid justify-items-start">
          {files.map((file) => (
            <Link key={file.name} href="/demo/hills.svg" variant="standalone" download detail={file.detail}>
              {file.name}
            </Link>
          ))}
        </CardContent>
      </Card>
      <Link href="https://example.org/trail-run" variant="standalone" external>
        Trail conditions and closures
      </Link>
    </div>
  );
}
