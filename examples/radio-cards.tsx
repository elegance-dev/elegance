import { FieldLegend, FieldSet } from "@/components/elegance/field";
import { RadioCard, RadioCards } from "@/components/elegance/radio-cards";

export default function RadioCardsDemo() {
  return (
    <FieldSet className="w-full max-w-110 gap-3">
      <FieldLegend>Delivery</FieldLegend>
      <RadioCards defaultValue="home">
        <RadioCard
          value="home"
          title="To your door"
          note="Thursday, January 14, between 9 AM and 1 PM"
          detail="$6.50"
        />
        <RadioCard value="locker" title="Package locker" note="Ready from Friday, open day and night" detail="$3.00" />
        <RadioCard value="shop" title="Pick up in store" note="Ready in two hours" detail="Free" />
      </RadioCards>
    </FieldSet>
  );
}

const memberships = [
  { value: "single", title: "Single", note: "One person, all classes", price: "$38" },
  { value: "duo", title: "Duo", note: "Two people at one address", price: "$64" },
  { value: "family", title: "Family", note: "Two adults and their children", price: "$89" },
];

export function SideBySide() {
  return (
    <FieldSet className="w-full max-w-160 gap-3">
      <FieldLegend>Membership</FieldLegend>
      <RadioCards side defaultValue="duo">
        {memberships.map(({ value, title, note, price }) => (
          <RadioCard
            key={value}
            value={value}
            title={title}
            note={note}
            detail={
              <>
                <span className="font-semibold @xl:text-2xl @xl:tracking-tight">{price}</span>{" "}
                <span className="text-sm text-muted-foreground">a month</span>
              </>
            }
          />
        ))}
      </RadioCards>
    </FieldSet>
  );
}

export function Several() {
  return (
    <FieldSet className="w-full max-w-110 gap-3">
      <FieldLegend>Add to your stay</FieldLegend>
      <RadioCards multiple defaultValue={["breakfast", "parking"]}>
        <RadioCard value="breakfast" title="Breakfast" note="Served until 10:30 AM" detail="$14 a day" />
        <RadioCard value="parking" title="Parking" note="Covered, with charging" detail="$9 a day" />
        <RadioCard value="sauna" title="Sauna" note="Closed until March" detail="$12" disabled />
      </RadioCards>
    </FieldSet>
  );
}
