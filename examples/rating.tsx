import { Rating, RatingScore } from "@/components/elegance/rating";

export default function RatingDemo() {
  return (
    <div className="grid gap-1">
      <p id="walk-rating" className="font-semibold">
        How was the harbor walk?
      </p>
      <Rating
        aria-labelledby="walk-rating"
        defaultValue={4}
        words={["Poor", "Fair", "Good", "Very good", "Excellent"]}
      />
    </div>
  );
}

export function HalfStars() {
  return <Rating aria-label="Rate the lemon tart" defaultValue={3.5} halves />;
}

export function Average() {
  return (
    <div className="grid gap-3">
      <RatingScore value={4.3}>218 reviews</RatingScore>
      <RatingScore value={4.8} compact>
        52 stays
      </RatingScore>
    </div>
  );
}
