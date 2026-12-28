import { Image } from "@/components/elegance/image";

export default function ImageDemo() {
  return (
    <Image
      className="max-w-120"
      src="/demo/harbor.svg"
      alt="Fishing boats in a small harbor at dusk"
      ratio={3 / 2}
      caption="The old harbor, where the winter fair opens on January 16."
      credit="Photo by Mei Tanaka"
    />
  );
}

export function Unavailable() {
  return (
    <Image className="max-w-80" src="data:," alt="Plan of the second floor" ratio={3 / 2} caption="Second floor" />
  );
}

export function ProductPicture() {
  return (
    <Image
      className="max-w-52"
      src="/demo/vase.svg"
      alt="Clay vase with a narrow neck"
      ratio={1}
      placeholder="var(--accent-press)"
    />
  );
}
