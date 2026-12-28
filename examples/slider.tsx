import { Slider } from "@/components/elegance/slider";

export default function SliderDemo() {
  return (
    <Slider
      className="w-80"
      label="Watering"
      defaultValue={35}
      step={5}
      format={{ style: "unit", unit: "minute", unitDisplay: "long" }}
    />
  );
}

export function Range() {
  return (
    <Slider
      className="w-80"
      label="Age group"
      handles={["Youngest", "Oldest"]}
      defaultValue={[7, 11]}
      min={4}
      max={16}
      minStepsBetweenValues={1}
      marks={[4, 7, 10, 13, 16].map((value) => ({ value, label: value }))}
    />
  );
}

export function ValueOnHandle() {
  return (
    <Slider
      className="w-80"
      handles={["Oven temperature"]}
      defaultValue={180}
      min={50}
      max={250}
      step={10}
      valueOnHandle
      format={{ style: "unit", unit: "celsius" }}
      marks={[
        { value: 50, label: "Low" },
        { value: 250, label: "High" },
      ]}
    />
  );
}

const bands = [
  { name: "Bass", value: 4 },
  { name: "Mid", value: -2 },
  { name: "Treble", value: 1 },
];

export function Vertical() {
  return (
    <div className="flex gap-8">
      {bands.map((band) => (
        <Slider
          key={band.name}
          orientation="vertical"
          label={band.name}
          defaultValue={band.value}
          min={-6}
          max={6}
          format={{ signDisplay: "exceptZero" }}
        />
      ))}
    </div>
  );
}
