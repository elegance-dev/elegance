import { ExpandableText } from "@/components/elegance/expandable-text";

export default function ExpandableTextDemo() {
  return (
    <section className="w-full max-w-120">
      <h2 className="text-lg font-semibold">About the farm stay</h2>
      <ExpandableText className="mt-1.5">
        The old grain store sleeps four and looks out over the orchard. Mornings start with the sheep being let out, and
        guests are welcome to come along. There is a wood stove, a full kitchen and a long table under the walnut tree.
        The nearest village is twenty minutes on foot, with a bakery that opens at six and a small shop. Bring boots:
        the lane is muddy from November to March.
      </ExpandableText>
    </section>
  );
}
