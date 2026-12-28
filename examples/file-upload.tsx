import { FieldLegend, FieldSet } from "@/components/elegance/field";
import { FileUpload, type UploadFile } from "@/components/elegance/file-upload";

const already: UploadFile[] = [
  { id: "1", name: "Site plan, north side.pdf", size: 2_400_000, status: "done" },
  {
    id: "2",
    name: "Drainage report by the water board, second revision.pdf",
    size: 8_100_000,
    file: new File([], "Drainage report by the water board, second revision.pdf"),
    status: "failed",
    error: "The connection dropped.",
  },
];

/** Stands in for a request that reports its progress. */
function send(_file: File, { signal, onProgress }: { signal: AbortSignal; onProgress: (part: number) => void }) {
  return new Promise<void>((resolve) => {
    let sent = 0;
    const timer = setInterval(() => {
      sent += 0.08;
      onProgress(sent);
      if (sent < 1 && !signal.aborted) return;
      clearInterval(timer);
      resolve();
    }, 180);
  });
}

export default function FileUploadDemo() {
  return (
    <FieldSet className="w-full max-w-110 gap-2.5">
      <FieldLegend>Documents for your building permit</FieldLegend>
      <FileUpload
        aria-label="Documents"
        accept=".pdf,.jpg,.png"
        maxSize={10_000_000}
        maxFiles={5}
        defaultValue={already}
        upload={send}
      />
    </FieldSet>
  );
}

export function OnePhoto() {
  return (
    <FileUpload
      aria-label="Photo of the garden"
      accept="image/*"
      maxSize={5_000_000}
      maxFiles={1}
      noun={["photo", "photos"]}
      className="w-full max-w-90"
    />
  );
}
